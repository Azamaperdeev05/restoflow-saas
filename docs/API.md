# RESTOFLOW — API Құжаттамасы

## Мазмұны

- [Кіріспе](#кіріспе)
- [Аутентификация](#аутентификация)
- [Restaurants API](#restaurants-api)
- [Products API](#products-api)
- [Categories API](#categories-api)
- [Orders API](#orders-api)
- [Dashboard API](#dashboard-api)
- [Realtime Events](#realtime-events)
- [Error Handling](#error-handling)

---

## Кіріспе

RESTOFLOW Supabase-ді backend ретінде қолданады. Барлық API шақырулары `@supabase/supabase-js` клиенті арқылы жасалады.

### Supabase клиентін инициализациялау

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

---

## Аутентификация

### Google OAuth

```typescript
// Кіру
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${window.location.origin}/admin`,
    queryParams: {
      prompt: 'select_account' // Әрқашан аккаунт таңдау
    }
  }
});

// Шығу
await supabase.auth.signOut();
```

### Email/Password

```typescript
// Кіру
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
});
```

### Auth State тексеру

```typescript
// Ағымдағы сессия
const { data: { session } } = await supabase.auth.getSession();

// Auth өзгерістерін тыңдау
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN') {
    // Пайдаланушы кірді
  } else if (event === 'SIGNED_OUT') {
    // Пайдаланушы шықты
  }
});
```

---

## Restaurants API

### Типтер

```typescript
interface Restaurant {
  id: string;
  owner_id: string;
  name: string;
  slug: string;        // URL үшін уникалды идентификатор
  service_fee: number; // Сервис ақысы (0-25%)
  created_at: string;
}
```

### Операциялар

#### Мейрамхана алу (иесі бойынша)

```typescript
const { data, error } = await supabase
  .from('restaurants')
  .select('*')
  .eq('owner_id', userId)
  .single();
```

#### Мейрамхана алу (slug бойынша)

```typescript
const { data, error } = await supabase
  .from('restaurants')
  .select('*')
  .eq('slug', 'my-restaurant')
  .single();
```

#### Мейрамхана құру

```typescript
const { data, error } = await supabase
  .from('restaurants')
  .insert({
    owner_id: userId,
    name: 'Nomad Lounge'
    // slug автоматты генерацияланады (database trigger)
  })
  .select('id, slug')
  .single();
```

#### Мейрамхана жаңарту

```typescript
const { error } = await supabase
  .from('restaurants')
  .update({
    name: 'Жаңа атау',
    service_fee: 15
  })
  .eq('id', restaurantId);
```

---

## Products API

### Типтер

```typescript
interface Product {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;           // Тенгеде (integer)
  image_url: string | null;
  is_available: boolean;
  sort_order: number;
  created_at: string;
}

// Select-те category-мен бірге
interface ProductWithCategory extends Product {
  categories: {
    name: string;
  } | null;
}
```

### Операциялар

#### Барлық тағамдар (мәзір үшін)

```typescript
const { data, error } = await supabase
  .from('products')
  .select('*, categories(name)')
  .eq('restaurant_id', restaurantId)
  .eq('is_available', true)
  .order('sort_order');
```

#### Санат бойынша тағамдар

```typescript
const { data, error } = await supabase
  .from('products')
  .select('*')
  .eq('restaurant_id', restaurantId)
  .eq('category_id', categoryId)
  .eq('is_available', true);
```

#### Тағам қосу

```typescript
const { data, error } = await supabase
  .from('products')
  .insert({
    restaurant_id: restaurantId,
    category_id: categoryId,
    name: 'Чизбургер',
    description: 'Ірімшік қосылған бургер',
    price: 2500,
    image_url: 'https://i.ibb.co/...',
    is_available: true
  })
  .select()
  .single();
```

#### Тағам жаңарту

```typescript
const { error } = await supabase
  .from('products')
  .update({
    name: 'Дабл Чизбургер',
    price: 3200
  })
  .eq('id', productId);
```

#### Тағам жою (soft delete)

```typescript
const { error } = await supabase
  .from('products')
  .update({ is_available: false })
  .eq('id', productId);
```

#### Тағам жою (hard delete)

```typescript
const { error } = await supabase
  .from('products')
  .delete()
  .eq('id', productId);
```

---

## Categories API

### Типтер

```typescript
interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
  created_at: string;
}
```

### Операциялар

#### Санаттар тізімі

```typescript
const { data, error } = await supabase
  .from('categories')
  .select('*')
  .eq('restaurant_id', restaurantId)
  .order('sort_order');
```

#### Санат қосу

```typescript
const { data, error } = await supabase
  .from('categories')
  .insert({
    restaurant_id: restaurantId,
    name: 'Бургерлер'
  })
  .select()
  .single();
```

#### Санат жаңарту

```typescript
const { error } = await supabase
  .from('categories')
  .update({ name: 'Жаңа атау' })
  .eq('id', categoryId);
```

#### Санат жою

```typescript
// Ескерту: санатқа байланысты тағамдар да жойылады (CASCADE)
const { error } = await supabase
  .from('categories')
  .delete()
  .eq('id', categoryId);
```

---

## Orders API

### Типтер

```typescript
type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

interface OrderItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  restaurant_id: string;
  table_number: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  created_at: string;
}
```

### Операциялар

#### Тапсырыстар тізімі

```typescript
const { data, error } = await supabase
  .from('orders')
  .select('*')
  .eq('restaurant_id', restaurantId)
  .order('created_at', { ascending: false });
```

#### Бүгінгі тапсырыстар

```typescript
const today = new Date().toISOString().split('T')[0];

const { data, error } = await supabase
  .from('orders')
  .select('*')
  .eq('restaurant_id', restaurantId)
  .gte('created_at', `${today}T00:00:00`)
  .order('created_at', { ascending: false });
```

#### Статус бойынша тапсырыстар

```typescript
const { data, error } = await supabase
  .from('orders')
  .select('*')
  .eq('restaurant_id', restaurantId)
  .in('status', ['pending', 'preparing']);
```

#### Тапсырыс құру (клиенттен)

```typescript
const { data, error } = await supabase
  .from('orders')
  .insert({
    restaurant_id: restaurantId,
    table_number: '5',
    items: [
      { product_id: 'uuid-1', name: 'Бургер', quantity: 2, price: 2500 },
      { product_id: 'uuid-2', name: 'Кола', quantity: 2, price: 500 }
    ],
    total: 6000,
    status: 'pending'
  })
  .select()
  .single();
```

#### Статус жаңарту

```typescript
const { error } = await supabase
  .from('orders')
  .update({ status: 'preparing' })
  .eq('id', orderId);
```

---

## Dashboard API

Dashboard статистикасы бірнеше сұраулардан тұрады:

### Бүгінгі табыс

```typescript
const today = new Date().toISOString().split('T')[0];

const { data } = await supabase
  .from('orders')
  .select('total')
  .eq('restaurant_id', restaurantId)
  .gte('created_at', `${today}T00:00:00`)
  .in('status', ['pending', 'preparing', 'ready', 'delivered']);

const totalRevenue = data?.reduce((sum, order) => sum + order.total, 0) || 0;
```

### Белсенді тапсырыстар

```typescript
const { count } = await supabase
  .from('orders')
  .select('*', { count: 'exact', head: true })
  .eq('restaurant_id', restaurantId)
  .in('status', ['pending', 'preparing']);
```

### Санат бойынша сатылым

```typescript
// SQL функциясы қолданылуы мүмкін немесе client-side aggregation
const { data: orders } = await supabase
  .from('orders')
  .select('items')
  .eq('restaurant_id', restaurantId)
  .gte('created_at', `${today}T00:00:00`);

// Items-ті aggregate ету
const categoryBreakdown = aggregateByCategory(orders);
```

---

## Realtime Events

### Тапсырыстарды тыңдау

```typescript
const channel = supabase
  .channel('orders-realtime')
  .on(
    'postgres_changes',
    {
      event: '*', // INSERT, UPDATE, DELETE
      schema: 'public',
      table: 'orders',
      filter: `restaurant_id=eq.${restaurantId}`
    },
    (payload) => {
      if (payload.eventType === 'INSERT') {
        // Жаңа тапсырыс келді
        console.log('New order:', payload.new);
      } else if (payload.eventType === 'UPDATE') {
        // Тапсырыс жаңартылды
        console.log('Order updated:', payload.new);
      }
    }
  )
  .subscribe();

// Тыңдауды тоқтату
supabase.removeChannel(channel);
```

---

## Error Handling

### Стандартты қателер

```typescript
interface SupabaseError {
  message: string;
  details: string | null;
  hint: string | null;
  code: string;
}

// Қолдану
const { data, error } = await supabase.from('products').select('*');

if (error) {
  console.error('Error:', error.message);
  
  if (error.code === 'PGRST116') {
    // Not found
  } else if (error.code === '42501') {
    // RLS policy violation
  }
  
  return;
}

// data-мен жұмыс
```

### Типтік қателер

| Код | Мағынасы |
|-----|----------|
| `PGRST116` | Row not found |
| `42501` | RLS policy violation |
| `23505` | Unique constraint violation |
| `23503` | Foreign key violation |
| `22P02` | Invalid input syntax |

---

## Сурет жүктеу (ImgBB)

```typescript
// lib/storage.ts
const IMGBB_API_KEY = 'your-api-key';

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
    { method: 'POST', body: formData }
  );

  const data = await response.json();
  
  if (!data.success) {
    throw new Error('Сурет жүктеу сәтсіз аяқталды');
  }

  return data.data.url;
}
```

---

## Rate Limits

Supabase Free tier шектеулері:

| Ресурс | Лимит |
|--------|-------|
| API requests | 500,000/month |
| Database size | 500 MB |
| File storage | 1 GB |
| Realtime connections | 200 concurrent |

---

## Қауіпсіздік (RLS)

Барлық кестелерде Row Level Security (RLS) қосулы. Негізгі принцип:

- **Restaurants**: Тек иелері өзгерте алады
- **Products/Categories**: Мейрамхана иесі ғана
- **Orders**: 
  - Құру: Кез келген (анонимді клиенттер)
  - Оқу/Жаңарту: Мейрамхана иесі ғана

Толық RLS политикаларын [database.sql](./database.sql) файлынан қараңыз.
