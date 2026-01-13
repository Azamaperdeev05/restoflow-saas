import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Clock,
  QrCode,
  RefreshCw
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { useDashboard } from '../../hooks/useDashboard';
import { MultiTableQRGenerator } from '../ui/MenuQRCode';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

// Animated number component
const AnimatedNumber: React.FC<{ value: number; formatFn?: (n: number) => string }> = ({ 
  value, 
  formatFn = (n) => n.toLocaleString('ru-RU') 
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const prevValue = prevValueRef.current;
    const diff = value - prevValue;
    
    if (diff === 0) return;
    
    const duration = 400;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      const currentValue = Math.round(prevValue + diff * easeOut);
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(value);
        prevValueRef.current = value;
      }
    };
    
    requestAnimationFrame(animate);
  }, [value]);

  return <span className="tabular-nums">{formatFn(displayValue)}</span>;
};

// Skeleton for initial load
const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6 sm:space-y-8 animate-pulse">
    <div>
      <div className="h-8 bg-gray-200 rounded w-48 mb-2" />
      <div className="h-4 bg-gray-100 rounded w-64" />
    </div>
    
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="bg-white p-4 sm:p-5 rounded-xl border border-gray-100">
          <div className="h-3 bg-gray-100 rounded w-20 mb-3" />
          <div className="h-7 bg-gray-200 rounded w-24 mb-2" />
          <div className="h-2 bg-gray-100 rounded w-16" />
        </div>
      ))}
    </div>

    <div className="grid gap-4 lg:grid-cols-7">
      <div className="lg:col-span-4 bg-white rounded-xl border p-6">
        <div className="h-5 bg-gray-100 rounded w-32 mb-6" />
        <div className="h-[280px] bg-gray-50 rounded" />
      </div>
      <div className="lg:col-span-3 bg-white rounded-xl border p-6">
        <div className="h-5 bg-gray-100 rounded w-40 mb-6" />
        <div className="h-[280px] bg-gray-50 rounded" />
      </div>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { stats, loading, isRefreshing } = useDashboard();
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

  // Show skeleton only on initial load
  if (loading) {
    return <DashboardSkeleton />;
  }

  const averageCheck = stats.totalGuests > 0 
    ? Math.round(stats.totalRevenue / stats.totalGuests) 
    : 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Бақылау тақтасы</h2>
          <p className="text-gray-500 text-sm sm:text-base mt-1">Мейрамхананың бүгінгі жұмыс шолуы.</p>
        </div>
        
        {/* Subtle refresh indicator */}
        {isRefreshing && (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <RefreshCw size={14} className="animate-spin" />
            <span className="hidden sm:inline">Жаңартылуда...</span>
          </div>
        )}
      </div>

      {/* Stats Cards - 2 col on mobile, 4 col on desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatsCard 
          title="Бүгінгі табыс" 
          value={stats.totalRevenue}
          formatFn={formatRevenueDisplay}
          icon={DollarSign} 
          description="бүгін"
        />
        <StatsCard 
          title="Белсенді тапсырыстар" 
          value={stats.activeOrders}
          icon={Clock} 
          description="күтуде/дайындалуда"
          highlight={stats.activeOrders > 0}
        />
        <StatsCard 
          title="Бүгінгі қонақтар" 
          value={stats.totalGuests}
          icon={Users} 
          description="тапсырыс саны"
        />
        <StatsCard 
          title="Орташа чек" 
          value={averageCheck}
          formatFn={formatRevenueDisplay}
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

// Stats Card with animated value
const StatsCard = ({ 
  title, 
  value, 
  icon: Icon, 
  description,
  formatFn = (n: number) => String(n),
  highlight = false
}: { 
  title: string; 
  value: number; 
  icon: React.ElementType; 
  description: string;
  formatFn?: (n: number) => string;
  highlight?: boolean;
}) => (
  <div className={`bg-white p-4 sm:p-5 rounded-xl border shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200 ${
    highlight ? 'border-primary/30 ring-2 ring-primary/10' : 'border-gray-100'
  }`}>
    <div className="flex justify-between items-start mb-2">
      <p className="text-xs sm:text-sm font-medium text-gray-500 line-clamp-1">{title}</p>
      <Icon size={16} className={`flex-shrink-0 ml-2 ${highlight ? 'text-primary' : 'text-gray-400'}`} />
    </div>
    <div>
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
        <AnimatedNumber value={value} formatFn={formatFn} />
      </h3>
      <p className="text-[10px] sm:text-xs text-gray-400 mt-1">{description}</p>
    </div>
  </div>
);