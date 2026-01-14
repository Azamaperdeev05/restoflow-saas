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
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* New Order Alert Banner */}
      {newOrderAlert && (
        <div className="bg-green-500 text-white px-4 py-3 rounded-xl flex items-center gap-3 animate-pulse shadow-lg">
          <Bell size={20} />
          <span className="font-medium">Жаңа тапсырыс түсті!</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-2 sm:gap-3">
            Тапсырыстар
            <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
              <Wifi size={12} className="animate-pulse" />
              Live
            </span>
          </h2>
          <p className="text-gray-500 text-sm sm:text-base mt-1">Тапсырыстарды нақты уақытта басқарыңыз.</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-sm text-gray-500">{orders.length} тапсырыс</span>
          <Button variant="outline" className="text-gray-600 ml-auto sm:ml-0 h-10 min-w-[44px]">
            Экспорт
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden" data-tour="orders-list">
        {/* Filters - Scrollable on mobile */}
        <div className="p-3 sm:p-4 border-b border-gray-100 space-y-3 sm:space-y-0 sm:flex sm:justify-between sm:items-center bg-gray-50/50">
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
            {(['all', 'pending', 'preparing', 'ready', 'served'] as const).map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap min-h-[40px] ${
                  filter === status 
                    ? 'bg-white text-primary shadow-sm ring-1 ring-gray-200' 
                    : 'text-gray-500 hover:bg-gray-100 active:bg-gray-100'
                }`}
              >
                {statusLabels[status]}
              </button>
            ))}
          </div>
           
          <div className="flex gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text"
                placeholder="ID немесе Үстел..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[44px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Mobile Cards View - Show on small screens */}
        <div className="lg:hidden divide-y divide-gray-100">
          {filteredOrders.map((order) => (
            <div key={order.id} className="p-4 space-y-3">
              {/* Header row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-900 font-bold text-sm border border-gray-200">
                    {order.tableNumber}
                  </span>
                  <div>
                    <p className="font-mono text-xs text-gray-400">#{order.id.slice(0, 6)}</p>
                    <p className="text-sm font-semibold text-gray-900">{formatPrice(order.total)}</p>
                  </div>
                </div>
                <Badge variant={getStatusBadgeVariant(order.status)} className="capitalize">
                  {statusLabels[order.status]}
                </Badge>
              </div>
              
              {/* Items */}
              <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                {order.items.slice(0, 3).map((item, i) => (
                  <div key={i} className="flex justify-between py-0.5">
                    <span><span className="font-medium">{item.quantity}x</span> {item.menuItem.name}</span>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <span className="text-xs text-gray-400">+тағы {order.items.length - 3}</span>
                )}
              </div>
              
              {/* Footer */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center text-xs text-gray-400">
                  <Clock size={12} className="mr-1" />
                  {getRelativeTimeKZ(order.createdAt)}
                </div>
                <div className="flex gap-2">
                  {order.status === 'pending' && (
                    <Button size="sm" className="h-10 px-4" onClick={() => handleStatusChange(order.id, 'preparing')}>
                      Бастау
                    </Button>
                  )}
                  {order.status === 'preparing' && (
                    <Button size="sm" variant="outline" className="h-10 px-4" onClick={() => handleStatusChange(order.id, 'ready')}>
                      Дайын
                    </Button>
                  )}
                  {order.status === 'ready' && (
                    <Button size="sm" variant="outline" className="h-10 px-4 text-green-600 border-green-200" onClick={() => handleStatusChange(order.id, 'served')}>
                      Берілді
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {filteredOrders.length === 0 && (
            <div className="px-4 py-12 text-center text-gray-400">
              Тапсырыстар табылған жоқ.
            </div>
          )}
        </div>

        {/* Desktop Table View - Show on large screens */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-3.5 font-semibold">ID</th>
                <th className="px-6 py-3.5 font-semibold">Үстел</th>
                <th className="px-6 py-3.5 font-semibold">Тағамдар</th>
                <th className="px-6 py-3.5 font-semibold">Құны</th>
                <th className="px-6 py-3.5 font-semibold">Күйі</th>
                <th className="px-6 py-3.5 font-semibold">Уақыты</th>
                <th className="px-6 py-3.5 text-right font-semibold">Әрекеттер</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-gray-400">#{order.id.slice(0, 6)}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gray-100 text-gray-900 font-semibold text-sm border border-gray-200">
                      {order.tableNumber}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-0.5">
                      {order.items.slice(0, 2).map((item, i) => (
                        <div key={i} className="text-sm text-gray-700">
                          <span className="font-medium">{item.quantity}x</span> {item.menuItem.name}
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <span className="text-xs text-gray-400">+тағы {order.items.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{formatPrice(order.total)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={getStatusBadgeVariant(order.status)} className="capitalize min-w-[90px] justify-center">
                      {statusLabels[order.status]}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-xs">
                    <div className="flex flex-col text-gray-500">
                      <div className="flex items-center">
                        <Clock size={12} className="mr-1.5" />
                        {formatKZTime(order.createdAt)}
                      </div>
                      <span className="mt-0.5 opacity-70">
                        {getRelativeTimeKZ(order.createdAt)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      {order.status === 'pending' && (
                        <Button size="sm" className="h-9" onClick={() => handleStatusChange(order.id, 'preparing')}>
                          Бастау
                        </Button>
                      )}
                      {order.status === 'preparing' && (
                        <Button size="sm" variant="outline" className="h-9" onClick={() => handleStatusChange(order.id, 'ready')}>
                          Дайын
                        </Button>
                      )}
                      {order.status === 'ready' && (
                        <Button size="sm" variant="outline" className="h-9 text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200" onClick={() => handleStatusChange(order.id, 'served')}>
                          Берілді
                        </Button>
                      )}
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