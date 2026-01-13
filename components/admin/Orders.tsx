import React, { useState, useEffect, useRef } from 'react';
import { Order, OrderStatus } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { useToast } from '../ui/Toast';
import { Clock, Search, MoreHorizontal, Filter, Bell, Wifi } from 'lucide-react';
import { useOrders } from '../../hooks/useOrders';
import { getRelativeTimeKZ, formatKZTime } from '../../lib/timezone';

export const Orders: React.FC = () => {
  // Use hook with isAdmin=true to fetch all orders
  const { orders, updateStatus, loading } = useOrders(true);
  const toast = useToast();
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const prevOrderCount = useRef(orders.length);

  // New order notification
  useEffect(() => {
    if (orders.length > prevOrderCount.current && prevOrderCount.current > 0) {
      // New order arrived
      setNewOrderAlert(true);
      // Play notification sound
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.volume = 0.5;
        audio.play().catch(() => {}); // Ignore autoplay restrictions
      } catch {}
      
      setTimeout(() => setNewOrderAlert(false), 3000);
    }
    prevOrderCount.current = orders.length;
  }, [orders.length]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    try {
        await updateStatus(orderId, newStatus);
        const statusLabels: Record<string, string> = {
          preparing: 'Дайындау басталды',
          ready: 'Тапсырыс дайын',
          served: 'Тапсырыс берілді'
        };
        toast.success(statusLabels[newStatus] || 'Күй өзгертілді');
    } catch (e) {
        console.error(e);
        toast.error('Күйді өзгерту мүмкін болмады.');
    } finally {
        setUpdatingOrderId(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    const statusMatch = filter === 'all' || o.status === filter;
    const searchMatch = o.id.toString().toLowerCase().includes(searchTerm.toLowerCase()) || 
                        o.tableNumber.includes(searchTerm);
    return statusMatch && searchMatch;
  });

  const getStatusBadgeVariant = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'preparing': return 'default';
      case 'served': return 'success';
      case 'ready': return 'secondary';
      default: return 'outline';
    }
  };

  const statusLabels: Record<string, string> = {
    all: 'Барлығы',
    pending: 'Күтуде',
    preparing: 'Дайындалуда',
    ready: 'Дайын',
    served: 'Берілді',
    cancelled: 'Бас тартылды'
  };

  const formatPrice = (price: number) => price.toLocaleString('ru-RU') + ' ₸';

  if (loading && orders.length === 0) {
      return <div>Тапсырыстар жүктелуде...</div>;
  }

  return (
    <div className="space-y-6">
      {/* New Order Alert Banner */}
      {newOrderAlert && (
        <div className="bg-green-500 text-white px-4 py-3 rounded-xl flex items-center gap-3 animate-pulse shadow-lg">
          <Bell size={20} />
          <span className="font-medium">Жаңа тапсырыс түсті!</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-3">
              Тапсырыстар
              <span className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                <Wifi size={12} className="animate-pulse" />
                Live
              </span>
            </h2>
            <p className="text-gray-500">Тапсырыстарды нақты уақыт режимінде басқарыңыз.</p>
        </div>
        <div className="flex space-x-2 items-center">
            <span className="text-sm text-gray-500 mr-2">{orders.length} тапсырыс</span>
            <Button variant="outline" className="text-gray-600">
                Экспорт
            </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row justify-between gap-4 bg-gray-50/50">
           <div className="flex flex-1 gap-2 overflow-x-auto pb-2 md:pb-0">
                {(['all', 'pending', 'preparing', 'ready', 'served'] as const).map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                            filter === status 
                            ? 'bg-white text-primary shadow-sm ring-1 ring-gray-200' 
                            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                    >
                        {statusLabels[status]}
                    </button>
                ))}
           </div>
           
           <div className="flex gap-2 w-full md:w-auto">
               <div className="relative flex-1 md:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                   <input 
                       type="text"
                       placeholder="Тапсырыс ID немесе Үстел..."
                       className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                   />
               </div>
               <Button variant="outline" size="icon" className="shrink-0 bg-white">
                   <Filter size={16} className="text-gray-500" />
               </Button>
           </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-3">Тапсырыс ID</th>
                        <th className="px-6 py-3">Үстел</th>
                        <th className="px-6 py-3">Тағамдар</th>
                        <th className="px-6 py-3">Құны</th>
                        <th className="px-6 py-3">Күйі</th>
                        <th className="px-6 py-3">Уақыты</th>
                        <th className="px-6 py-3 text-right">Әрекеттер</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50 transition-colors group">
                            <td className="px-6 py-4 font-medium text-gray-900 font-mono text-xs">{order.id.slice(0, 8)}...</td>
                            <td className="px-6 py-4 text-gray-600">
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-700 font-bold text-xs">
                                    {order.tableNumber}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                                <div className="flex flex-col gap-1">
                                    {order.items.slice(0, 2).map((item, i) => (
                                        <div key={i} className="text-xs">
                                            <span className="font-bold text-gray-900">{item.quantity}x</span> {item.menuItem.name}
                                        </div>
                                    ))}
                                    {order.items.length > 2 && (
                                        <span className="text-xs text-gray-400">+тағы {order.items.length - 2}...</span>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-900">{formatPrice(order.total)}</td>
                            <td className="px-6 py-4">
                                <Badge variant={getStatusBadgeVariant(order.status)} className="capitalize">
                                    {statusLabels[order.status]}
                                </Badge>
                            </td>
                            <td className="px-6 py-4 text-gray-500 text-xs">
                                <div className="flex flex-col">
                                    <div className="flex items-center">
                                        <Clock size={12} className="mr-1.5" />
                                        {formatKZTime(order.createdAt)}
                                    </div>
                                    <span className="text-gray-400 mt-0.5">
                                        {getRelativeTimeKZ(order.createdAt)}
                                    </span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-2">
                                    {order.status === 'pending' && (
                                        <Button size="sm" onClick={() => handleStatusChange(order.id, 'preparing')}>
                                            Бастау
                                        </Button>
                                    )}
                                    {order.status === 'preparing' && (
                                        <Button size="sm" variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => handleStatusChange(order.id, 'ready')}>
                                            Дайын
                                        </Button>
                                    )}
                                    {order.status === 'ready' && (
                                        <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => handleStatusChange(order.id, 'served')}>
                                            Берілді
                                        </Button>
                                    )}
                                    <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                                        <MoreHorizontal size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                        <tr>
                            <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                                Тапсырыстар табылған жоқ.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};