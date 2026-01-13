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
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Бақылау тақтасы</h2>
        <p className="text-muted-foreground">Мейрамхананың бүгінгі жұмыс шолуы.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-semibold mb-6">Сағаттық сатылым</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.salesByHour}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={formatKZT} 
                    width={60}
                />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{ stroke: '#f97316', strokeWidth: 1 }}
                    formatter={(value: number) => [`${value.toLocaleString()} ₸`, "Табыс"]}
                />
                <Area type="monotone" dataKey="sales" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-3 bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-semibold mb-6">Санат бойынша сатылым</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categoryBreakdown} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} formatter={(value: number) => [`${value} дана`, "Сатылды"]} />
                <Bar dataKey="value" fill="#0f172a" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* QR Code Section */}
      {restaurantSlug && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-2 mb-4">
            <QrCode className="text-primary" size={20} />
            <h3 className="font-semibold">QR код генераторы</h3>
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
  <div className="bg-white p-6 rounded-xl border shadow-sm flex flex-col justify-between">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="text-2xl font-bold mt-2">{value}</h3>
      </div>
      <div className="p-2 bg-secondary rounded-lg text-primary">
        <Icon size={20} />
      </div>
    </div>
    <div className="mt-4 flex items-center text-xs">
        <span className="text-muted-foreground">{description}</span>
    </div>
  </div>
);