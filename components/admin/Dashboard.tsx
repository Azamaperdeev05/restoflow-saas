import React, { useEffect, useRef, useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Clock,
  RefreshCw,
  ShoppingBag,
  Utensils
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from 'recharts';
import { useDashboard } from '../../hooks/useDashboard';

// Animated number component
const AnimatedNumber: React.FC<{ value: number; formatFn?: (n: number) => string }> = ({ 
  value, 
  formatFn = (n) => n.toLocaleString('kk-KZ') 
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

  return <span className="tabular-nums font-bold">{formatFn(displayValue)}</span>;
};

// Stats Card interface
interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  description: string;
  formatFn?: (n: number) => string;
  color: 'orange' | 'purple' | 'green' | 'blue';
}

const colorStyles = {
  orange: {
    bg: 'bg-gradient-to-br from-orange-50 to-amber-50',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    border: 'border-orange-100'
  },
  purple: {
    bg: 'bg-gradient-to-br from-purple-50 to-violet-50',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    border: 'border-purple-100'
  },
  green: {
    bg: 'bg-gradient-to-br from-green-50 to-emerald-50',
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    border: 'border-green-100'
  },
  blue: {
    bg: 'bg-gradient-to-br from-blue-50 to-cyan-50',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    border: 'border-blue-100'
  }
};

// Stats Card with colorful design
const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  description,
  formatFn = (n: number) => String(n),
  color
}) => {
  const styles = colorStyles[color];
  
  return (
    <div className={`${styles.bg} ${styles.border} p-5 sm:p-6 rounded-2xl border shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`${styles.iconBg} w-12 h-12 rounded-xl flex items-center justify-center`}>
          <Icon size={24} className={styles.iconColor} />
        </div>
      </div>
      <div>
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight mb-1">
          <AnimatedNumber value={value} formatFn={formatFn} />
        </h3>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-xs text-gray-400 mt-1">{description}</p>
      </div>
    </div>
  );
};

// Skeleton for initial load
const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6 sm:space-y-8 animate-pulse">
    <div className="flex items-center justify-between">
      <div>
        <div className="h-9 bg-gray-200 rounded-xl w-56 mb-2" />
        <div className="h-4 bg-gray-100 rounded-lg w-72" />
      </div>
    </div>
    
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="bg-gradient-to-br from-gray-50 to-gray-100 p-5 sm:p-6 rounded-2xl">
          <div className="w-12 h-12 bg-gray-200 rounded-xl mb-4" />
          <div className="h-8 bg-gray-200 rounded-lg w-24 mb-2" />
          <div className="h-4 bg-gray-100 rounded w-20" />
        </div>
      ))}
    </div>

    <div className="grid gap-6 lg:grid-cols-7">
      <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 p-6">
        <div className="h-6 bg-gray-100 rounded-lg w-40 mb-6" />
        <div className="h-[300px] bg-gray-50 rounded-xl" />
      </div>
      <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-6">
        <div className="h-6 bg-gray-100 rounded-lg w-48 mb-6" />
        <div className="h-[300px] bg-gray-50 rounded-xl" />
      </div>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { stats, loading, isRefreshing } = useDashboard();

  const formatKZT = (val: number) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M ₸`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)}K ₸`;
    return `${val} ₸`;
  };

  const formatRevenueDisplay = (val: number) => {
    return val.toLocaleString('kk-KZ') + ' ₸';
  };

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
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Бақылау тақтасы
          </h2>
          <p className="text-gray-500 text-sm sm:text-base mt-1">
            Мейрамхананың бүгінгі жұмыс шолуы
          </p>
        </div>
        
        {isRefreshing && (
          <div className="flex items-center gap-2 text-orange-500 text-sm bg-orange-50 px-3 py-1.5 rounded-full">
            <RefreshCw size={14} className="animate-spin" />
            <span className="hidden sm:inline font-medium">Жаңартылуда...</span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" data-tour="dash-stats">
        <StatsCard 
          title="Бүгінгі табыс" 
          value={stats.totalRevenue}
          formatFn={formatRevenueDisplay}
          icon={DollarSign} 
          description="бүгін түскен"
          color="orange"
        />
        <StatsCard 
          title="Белсенді тапсырыстар" 
          value={stats.activeOrders}
          icon={Clock} 
          description="күтуде / дайындалуда"
          color="purple"
        />
        <StatsCard 
          title="Бүгінгі қонақтар" 
          value={stats.totalGuests}
          icon={Users} 
          description="жалпы тапсырыс саны"
          color="green"
        />
        <StatsCard 
          title="Орташа чек" 
          value={averageCheck}
          formatFn={formatRevenueDisplay}
          icon={TrendingUp} 
          description="бүгінгі көрсеткіш"
          color="blue"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-7" data-tour="dash-charts">
        {/* Hourly Sales Chart */}
        <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-lg font-semibold text-gray-900">
              Сағаттық сатылым
            </h3>
            <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
              Бүгін
            </span>
          </div>
          <div className="h-[280px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.salesByHour}>
                <defs>
                  <linearGradient id="colorSalesNew" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: '#64748b' }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={formatKZT} 
                  width={55}
                  tick={{ fill: '#64748b' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15)', 
                    fontSize: '13px',
                    padding: '12px 16px'
                  }}
                  cursor={{ stroke: '#f97316', strokeWidth: 1, strokeDasharray: '5 5' }}
                  formatter={(value: number) => [`${value.toLocaleString()} ₸`, "Табыс"]}
                  labelStyle={{ color: '#64748b', marginBottom: '4px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#f97316" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorSalesNew)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Chart */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-lg font-semibold text-gray-900">
              Санат бойынша сатылым
            </h3>
            <Utensils size={18} className="text-gray-400" />
          </div>
          <div className="h-[280px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categoryBreakdown} layout="vertical">
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={90} 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: '#374151' }}
                />
                <Tooltip 
                  cursor={{fill: 'rgba(139, 92, 246, 0.05)'}} 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    fontSize: '13px',
                    border: 'none',
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15)',
                    padding: '12px 16px'
                  }} 
                  formatter={(value: number) => [`${value} дана`, "Сатылды"]} 
                />
                <Bar 
                  dataKey="value" 
                  fill="url(#barGradient)" 
                  radius={[0, 8, 8, 0]} 
                  barSize={24} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};