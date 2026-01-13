# RESTOFLOW — Архитектура құжаттамасы

## Мазмұны

- [Жалпы шолу](#жалпы-шолу)
- [Жүйе архитектурасы](#жүйе-архитектурасы)
- [Frontend архитектурасы](#frontend-архитектурасы)
- [Backend архитектурасы](#backend-архитектурасы)
- [Деректер ағыны](#деректер-ағыны)
- [Өнімділік оптимизациясы](#өнімділік-оптимизациясы)
- [Қауіпсіздік](#қауіпсіздік)
- [Масштабтау](#масштабтау)

---

## Жалпы шолу

RESTOFLOW — мейрамханаларға арналған бұлтқа негізделген SaaS платформасы. Жүйе екі негізгі интерфейстен тұрады:

### Интерфейстер

```
┌─────────────────────────────────────────────────────────────────┐
│                        RESTOFLOW SaaS                          │
├─────────────────────────────┬───────────────────────────────────┤
│     ADMIN ПАНЕЛІ            │       ҚОҒАМДЫҚ МӘЗІР            │
│  (/admin)                   │  (/menu/{slug}?table=N)          │
├─────────────────────────────┼───────────────────────────────────┤
│ • Dashboard                 │ • QR код арқылы кіру             │
│ • Тапсырыстар (realtime)    │ • Мәзірді қарау                  │
│ • Мәзір басқару             │ • Себетке қосу                   │
│ • Санаттар                  │ • Тапсырыс беру                  │
│ • QR код генератор          │                                  │
│ • Баптаулар                 │                                  │
├─────────────────────────────┼───────────────────────────────────┤
│ Аутентификация керек        │ Аутентификация керек ЕМЕС        │
│ (Google OAuth / Email)      │ (Анонимді қол жеткізу)           │
└─────────────────────────────┴───────────────────────────────────┘
```

### Технологиялық стек диаграммасы

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT SIDE                             │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   React 19  │  │ TypeScript  │  │   Tailwind CSS 4       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Vite 6    │  │  Recharts   │  │   Lucide Icons         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         SUPABASE                                │
├───────────────────┬─────────────────┬───────────────────────────┤
│   PostgreSQL      │   Auth          │   Realtime               │
│   (Дерекқор)      │   (Google OAuth)│   (Live Updates)         │
├───────────────────┴─────────────────┴───────────────────────────┤
│                    Row Level Security (RLS)                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────┐  ┌─────────────────────────────┐  │
│  │   ImgBB (Image CDN)     │  │   Vercel (Hosting)          │  │
│  └─────────────────────────┘  └─────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Жүйе архитектурасы

### Модульдік құрылым

```
restoflow-saas/
│
├── 📁 components/           # UI компоненттері
│   ├── admin/              # Admin панелі (Dashboard, Orders, etc.)
│   ├── public/             # Қоғамдық мәзір (MenuPage, CartDrawer)
│   ├── layout/             # Layout компоненттері
│   └── ui/                 # Қайта қолданылатын примитивтер
│
├── 📁 hooks/                # Custom React Hooks
│   ├── useOnboarding.tsx   # Onboarding state management
│   ├── useDashboard.ts     # Dashboard статистикасы
│   ├── useMenu.ts          # Мәзір CRUD
│   ├── useOrders.ts        # Тапсырыстар + Realtime
│   └── useRestaurant.ts    # Мейрамхана деректері
│
├── 📁 contexts/             # React Context
│   └── AuthContext.tsx     # Аутентификация state
│
├── 📁 lib/                  # Сыртқы қызметтер
│   ├── supabase.ts         # Supabase клиенті
│   └── storage.ts          # ImgBB сурет жүктеу
│
├── 📄 App.tsx               # Routing + State orchestration
├── 📄 types.ts              # TypeScript типтері
└── 📄 index.tsx             # Entry point
```

---

## Frontend архитектурасы

### Routing стратегиясы

RESTOFLOW browser-based routing қолданады (react-router емес, custom implementation):

```typescript
// App.tsx
type AppRoute = 'login' | 'admin' | 'menu';

function parseRoute(): { route: AppRoute; slug?: string; table?: string } {
  const path = window.location.pathname;
  
  if (path.startsWith('/menu/')) {
    const slug = path.replace('/menu/', '').split('/')[0];
    return { route: 'menu', slug };
  }
  
  if (path.startsWith('/admin')) {
    return { route: 'admin' };
  }
  
  return { route: 'login' };
}
```

### Routing схемасы

```
URL                          → Компонент                → Аутентификация
─────────────────────────────────────────────────────────────────────────
/                            → LoginPage               → Жоқ
/login                       → LoginPage               → Жоқ
/admin                       → AdminLayout + Dashboard → Керек
/admin/orders                → AdminLayout + Orders    → Керек
/admin/menu                  → AdminLayout + MenuManager → Керек
/menu/{slug}?table=N         → PublicLayout + MenuPage → Жоқ
```

### Code Splitting

Lazy loading арқылы bundle size оптимизациясы:

```typescript
// Admin компоненттері тек кіргенде жүктеледі
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const Dashboard = lazy(() => import('./components/admin/Dashboard'));
const Orders = lazy(() => import('./components/admin/Orders'));
const MenuManager = lazy(() => import('./components/admin/MenuManager'));
```

### State Management

Context API негізінде:

```
┌─────────────────────────────────────────────────────────────────┐
│                          App.tsx                                │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                   AuthContext                           │    │
│  │  • user                                                 │    │
│  │  • loading                                              │    │
│  │  • signIn() / signOut()                                │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                  │
│  ┌───────────────────────────┴───────────────────────────┐     │
│  │               OnboardingProvider                       │     │
│  │  • state (not_started | in_progress | completed)      │     │
│  │  • currentStep                                         │     │
│  │  • startTour() / skipOnboarding()                     │     │
│  └────────────────────────────────────────────────────────┘    │
│                              │                                  │
│  ┌───────────────────────────┴───────────────────────────┐     │
│  │                   Local State                          │     │
│  │  • cart (useState)                                     │     │
│  │  • routeInfo (useState)                               │     │
│  │  • currentView (useState)                             │     │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Backend архитектурасы

### Supabase қызметтері

```
┌─────────────────────────────────────────────────────────────────┐
│                         SUPABASE                                │
├───────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────┐                                           │
│  │   PostgreSQL    │────────────────────────────────────────┐  │
│  │   Database      │                                        │  │
│  ├─────────────────┤                                        │  │
│  │ • restaurants   │◄──── RLS: owner_id = auth.uid()       │  │
│  │ • categories    │◄──── RLS: restaurant ownership        │  │
│  │ • products      │◄──── RLS: restaurant ownership        │  │
│  │ • orders        │◄──── RLS: insert public, read owner   │  │
│  └─────────────────┘                                        │  │
│                                                              │  │
│  ┌─────────────────┐                                        │  │
│  │   Supabase Auth │                                        │  │
│  │                 │                                        │  │
│  │ • Google OAuth  │                                        │  │
│  │ • Email/Pass    │                                        │  │
│  │ • JWT tokens    │                                        │  │
│  └─────────────────┘                                        │  │
│                                                              │  │
│  ┌─────────────────┐                                        │  │
│  │   Realtime      │                                        │  │
│  │                 │                                        │  │
│  │ • orders table  │────► WebSocket broadcasts              │  │
│  │   changes       │                                        │  │
│  └─────────────────┘                                        │  │
│                                                              │  │
│  ┌─────────────────┐                                        │  │
│  │   Triggers      │                                        │  │
│  │                 │                                        │  │
│  │ • Auto slug     │────► restaurants.slug генерациясы      │  │
│  │   generation    │                                        │  │
│  └─────────────────┘                                        │  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Row Level Security (RLS)

```sql
-- Restaurants: тек иелері оқи/жаза алады
CREATE POLICY "Users can manage own restaurants"
ON restaurants FOR ALL
USING (auth.uid() = owner_id);

-- Products: тек мейрамхана иелері
CREATE POLICY "Restaurant owners can manage products"
ON products FOR ALL
USING (
  restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_id = auth.uid()
  )
);

-- Orders: құру — барлығына, оқу — тек иелерге
CREATE POLICY "Anyone can create orders"
ON orders FOR INSERT
WITH CHECK (true);

CREATE POLICY "Restaurant owners can read orders"
ON orders FOR SELECT
USING (
  restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_id = auth.uid()
  )
);
```

---

## Деректер ағыны

### Тапсырыс беру flow

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   КЛИЕНТ        │      │   SUPABASE      │      │   ADMIN         │
│   (Phone)       │      │   (Backend)     │      │   (Dashboard)   │
└────────┬────────┘      └────────┬────────┘      └────────┬────────┘
         │                        │                        │
         │  1. QR сканерлеу       │                        │
         │  /menu/slug?table=5    │                        │
         │───────────────────────►│                        │
         │                        │                        │
         │  2. Мәзір деректері    │                        │
         │◄───────────────────────│                        │
         │                        │                        │
         │  3. Себетке қосу       │                        │
         │  (local state)         │                        │
         │                        │                        │
         │  4. Тапсырыс жіберу    │                        │
         │  (INSERT orders)       │                        │
         │───────────────────────►│                        │
         │                        │                        │
         │                        │  5. Realtime event     │
         │                        │──────────────────────►│
         │                        │                        │
         │  6. Toast: "Қабылданды"│                        │ 7. Жаңа тапсырыс
         │◄───────────────────────│                        │    UI-да көрінеді
         │                        │                        │
```

### Dashboard статистикасы flow

```typescript
// useDashboard.ts - Parallel fetching
const fetchStats = async () => {
  const today = new Date().toISOString().split('T')[0];
  
  // Барлық сұраулар параллель орындалады
  const [ordersResult, productsResult, categoriesResult] = await Promise.all([
    supabase
      .from('orders')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', `${today}T00:00:00`),
    
    supabase
      .from('products')
      .select('id, name, category_id')
      .eq('restaurant_id', restaurantId),
    
    supabase
      .from('categories')
      .select('id, name')
      .eq('restaurant_id', restaurantId)
  ]);
  
  // Aggregate statistics
  return calculateStats(ordersResult.data, productsResult.data);
};
```

---

## Өнімділік оптимизациясы

### 1. Code Splitting

```typescript
// Lazy loading — admin панелі бөлек chunk
const Dashboard = lazy(() => import('./components/admin/Dashboard'));

// Suspense wrapper
<Suspense fallback={<LoadingSpinner />}>
  <Dashboard />
</Suspense>
```

### 2. Parallel Data Fetching

```typescript
// ❌ ДҰРЫС ЕМЕС — sequential
const categories = await supabase.from('categories').select('*');
const products = await supabase.from('products').select('*');

// ✅ ДҰРЫС — parallel
const [categories, products] = await Promise.all([
  supabase.from('categories').select('*'),
  supabase.from('products').select('*')
]);
```

### 3. Image Lazy Loading

```tsx
<img 
  src={product.image_url} 
  alt={product.name}
  loading="lazy"  // Native lazy loading
/>
```

### 4. Skeleton UI

```tsx
// Жүктелу кезінде skeleton көрсету
if (loading) {
  return (
    <div className="animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </div>
  );
}
```

### 5. Bundle Analysis

```
┌─────────────────────────────────────────────────────────────────┐
│ Chunk                          │ Size (gzip) │ Contents        │
├────────────────────────────────┼─────────────┼─────────────────┤
│ index.js                       │ ~116 KB     │ Core + Supabase │
│ Dashboard.js                   │ ~109 KB     │ Recharts        │
│ MenuQRCode.js                  │ ~11 KB      │ QR generation   │
│ Orders.js                      │ ~3 KB       │ Orders UI       │
│ LoginPage.js                   │ ~2 KB       │ Auth forms      │
└────────────────────────────────┴─────────────┴─────────────────┘
```

---

## Қауіпсіздік

### Аутентификация

```
┌─────────────────────────────────────────────────────────────────┐
│                     AUTHENTICATION FLOW                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  User clicks "Google арқылы кіру"                              │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ supabase.auth.signInWithOAuth({                         │   │
│  │   provider: 'google',                                   │   │
│  │   options: {                                            │   │
│  │     queryParams: { prompt: 'select_account' }           │   │
│  │   }                                                     │   │
│  │ })                                                      │   │
│  └─────────────────────────────────────────────────────────┘   │
│         │                                                       │
│         ▼                                                       │
│  Google OAuth consent screen                                    │
│         │                                                       │
│         ▼                                                       │
│  Redirect to /admin with JWT in URL                            │
│         │                                                       │
│         ▼                                                       │
│  Supabase stores session in localStorage                       │
│         │                                                       │
│         ▼                                                       │
│  All subsequent requests include JWT                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Қорғау қабаттары

| Қабат | Механизм |
|-------|----------|
| **Transport** | HTTPS only (Vercel) |
| **Authentication** | Supabase Auth + Google OAuth |
| **Authorization** | Row Level Security (RLS) |
| **Input validation** | TypeScript + Supabase schema |
| **XSS prevention** | React auto-escaping |
| **CSRF** | SameSite cookies |

---

## Масштабтау

### Ағымдағы лимиттер (Supabase Free)

| Ресурс | Лимит | Жеткілікті |
|--------|-------|------------|
| API requests | 500K/month | ~16K/day |
| Database | 500 MB | ~100K orders |
| Realtime | 200 concurrent | ~200 қатар жұмыс істейтін ресторан |
| Bandwidth | 5 GB/month | ~50K page views |

### Масштабтау стратегиясы

```
                           NOW                    GROWTH
                           ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  Supabase Free ─────► Supabase Pro ─────► Supabase Enterprise  │
│  (0-100 users)        (100-10K users)     (10K+ users)         │
│                                                                 │
│  Vercel Hobby ──────► Vercel Pro ───────► Vercel Enterprise    │
│                                                                 │
│  ImgBB Free ────────► Cloudflare R2 ────► Self-hosted CDN      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Болашақ оптимизациялар

1. **React.memo** — StatsCard, OrderCard компоненттері
2. **useCallback** — addToCart, updateQuantity функциялары
3. **Database indexes** — Жиі сұралатын бағандарға
4. **Edge caching** — Мәзір деректері үшін CDN
5. **Service Worker** — Offline режимі

---

## Қорытынды

RESTOFLOW архитектурасы:

- ✅ **Қарапайым** — минималды тәуелділіктер
- ✅ **Масштабталатын** — Supabase + Vercel
- ✅ **Қауіпсіз** — RLS + OAuth
- ✅ **Жылдам** — Code splitting + Parallel fetching
- ✅ **Сенімді** — TypeScript типтері
