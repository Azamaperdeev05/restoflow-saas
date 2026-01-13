import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Clock,
  RefreshCw,
  QrCode
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { useDashboard } from '../../hooks/useDashboard';
import { MultiTableQRGenerator } from '../ui/MenuQRCode';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export const Dashboard: React.FC = () => {
  const { stats, loading } = useDashboard();
  const { user } = useAuth();
  const [restaurantSlug, setRestaurantSlug] = useState<string | null>(null);

  // Fetch restaurant slug
  useEffect(() => {
    if (user) {
      supabase
        .from('restaurants')
        .select('slug')
        .eq('owner_id', user.id)
        .single()
        .then(({ data }) => {
          if (data?.slug) setRestaurantSlug(data.slug);
        });
    }
  }, [user]);

  const formatKZT = (val: number) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M ₸`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)}k ₸`;
    return `${val} ₸`;
  };

  const formatRevenueDisplay = (val: number) => {
    return val.toLocaleString('ru-RU') + ' ₸';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Бақылау тақтасы</h2>
        <p className="text-gray-500 text-sm sm:text-base mt-1">Мейрамхананың бүгінгі жұмыс шолуы.</p>
      </div>

      {/* Stats Cards - 2 col on mobile, 4 col on desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatsCard 
          title="Бүгінгі табыс" 
          value={formatRevenueDisplay(stats.totalRevenue)} 
          icon={DollarSign} 
          description="бүгін"
        />
        <StatsCard 
          title="Белсенді тапсырыстар" 
          value={String(stats.activeOrders)} 
          icon={Clock} 
          description="күтуде/дайындалуда"
        />
        <StatsCard 
          title="Бүгінгі қонақтар" 
          value={String(stats.totalGuests)} 
          icon={Users} 
          description="тапсырыс саны"
        />
        <StatsCard 
          title="Орташа чек" 
          value={stats.totalGuests > 0 ? formatRevenueDisplay(Math.round(stats.totalRevenue / stats.totalGuests)) : '0 ₸'} 
          icon={TrendingUp} 
          description="бүгін"
        />
      </div>

      {/* Charts - Stack on mobile, side-by-side on desktop */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Hourly Sales Chart */}
        <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border p-4 sm:p-6">
          <h3 className="font-semibold mb-4 sm:mb-6 text-gray-900">Сағаттық сатылым</h3>
          <div className="h-[220px] sm:h-[280px] lg:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.salesByHour}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={formatKZT} 
                  width={50}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '13px' }}
                  cursor={{ stroke: '#f97316', strokeWidth: 1 }}
                  formatter={(value: number) => [`${value.toLocaleString()} ₸`, "Табыс"]}
                />
                <Area type="monotone" dataKey="sales" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Chart */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border p-4 sm:p-6">
          <h3 className="font-semibold mb-4 sm:mb-6 text-gray-900">Санат бойынша сатылым</h3>
          <div className="h-[220px] sm:h-[280px] lg:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categoryBreakdown} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', fontSize: '13px' }} formatter={(value: number) => [`${value} дана`, "Сатылды"]} />
                <Bar dataKey="value" fill="#0f172a" radius={[0, 4, 4, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* QR Code Section */}
      {restaurantSlug && (
        <div className="bg-white rounded-xl shadow-sm border p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <QrCode className="text-primary" size={20} />
            <h3 className="font-semibold text-gray-900">QR код генераторы</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Үстелдерге QR код қойыңыз. Қонақтар сканерлеп тікелей мәзірге өтеді.
          </p>
          <MultiTableQRGenerator slug={restaurantSlug} tableCount={20} />
        </div>
      )}
    </div>
  );
};

const StatsCard = ({ title, value, icon: Icon, description }: { 
  title: string; 
  value: string; 
  icon: React.ElementType; 
  description: string;
}) => (
  <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-200">
    <div className="flex justify-between items-start mb-2">
      <p className="text-xs sm:text-sm font-medium text-gray-500 line-clamp-1">{title}</p>
      <Icon size={16} className="text-gray-400 flex-shrink-0 ml-2" />
    </div>
    <div>
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">{value}</h3>
      <p className="text-[10px] sm:text-xs text-gray-400 mt-1">{description}</p>
    </div>
  </div>
);