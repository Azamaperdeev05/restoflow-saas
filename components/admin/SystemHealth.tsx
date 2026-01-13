import React from 'react';
import { useHealth } from '../../hooks/useHealth';
import { Activity, AlertTriangle, CheckCircle, Clock, XCircle, TrendingUp, TrendingDown } from 'lucide-react';

export const SystemHealth: React.FC = () => {
  const { stats, loading, isRefreshing } = useHealth();

  if (loading) {
    return (
      <div className="p-6 space-y-6 animate-pulse max-w-4xl mx-auto">
        <div className="h-12 bg-gray-200 rounded-xl w-1/3 mb-8"></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl"></div>)}
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'healthy': return 'bg-green-100 text-green-700 border-green-200';
      case 'warning': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'critical': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const StatusIcon = stats.systemStatus === 'healthy' ? CheckCircle : 
                     stats.systemStatus === 'warning' ? AlertTriangle : XCircle;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
          <p className="text-gray-500 text-sm mt-1">Operational view</p>
        </div>
        <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${getStatusColor(stats.systemStatus)}`}>
          <StatusIcon size={20} />
          <span className="font-semibold capitalize">{stats.systemStatus}</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Active Orders */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Clock size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.activeOrders}</div>
          <p className="text-sm text-gray-500 mt-1">Active Orders</p>
        </div>

        {/* Orders Last Hour */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Activity size={20} />
            </div>
            {stats.ordersTrend === 'up' && <TrendingUp size={16} className="text-green-500" />}
            {stats.ordersTrend === 'down' && <TrendingDown size={16} className="text-red-500" />}
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.ordersLastHour}</div>
          <p className="text-sm text-gray-500 mt-1">Orders (60m)</p>
        </div>

        {/* Alerts Today */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-lg ${stats.alertsToday > 0 ? 'bg-orange-50 text-orange-600' : 'bg-gray-50 text-gray-400'}`}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.alertsToday}</div>
          <p className="text-sm text-gray-500 mt-1">Alerts Today</p>
        </div>

        {/* Errors 24h */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
             <div className={`p-2 rounded-lg ${stats.errorsLast24h > 0 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400'}`}>
              <XCircle size={20} />
            </div>
            {stats.errorsTrend === 'down' ? 
              <TrendingDown size={16} className="text-green-500" /> : 
              (stats.errorsTrend === 'up' && stats.errorsLast24h > 0) && <TrendingUp size={16} className="text-red-500" />
            }
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.errorsLast24h}</div>
          <p className="text-sm text-gray-500 mt-1">Errors (24h)</p>
        </div>

      </div>

      {isRefreshing && (
        <div className="text-center">
           <span className="text-xs text-gray-400 animate-pulse">Syncing...</span>
        </div>
      )}
    </div>
  );
};
