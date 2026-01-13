# RESTOFLOW — Деплой нұсқаулығы

## Мазмұны

- [Қажетті құралдар](#қажетті-құралдар)
- [Supabase баптау](#supabase-баптау)
- [Google OAuth баптау](#google-oauth-баптау)
- [ImgBB баптау](#imgbb-баптау)
- [Vercel деплой](#vercel-деплой)
- [Custom Domain](#custom-domain)
- [Мониторинг](#мониторинг)
- [Troubleshooting](#troubleshooting)

---

## Қажетті құралдар

Деплой алдында сізге қажет:

| Сервис | Мақсаты | Тегін план |
|--------|---------|------------|
| [Supabase](https://supabase.com) | Дерекқор + Auth | ✅ Free tier |
| [Google Cloud](https://console.cloud.google.com) | OAuth | ✅ Тегін |
| [ImgBB](https://imgbb.com) | Сурет хостинг | ✅ Тегін |
| [Vercel](https://vercel.com) | Хостинг | ✅ Hobby plan |
| [GitHub](https://github.com) | Репозиторий | ✅ Тегін |

---

## Supabase баптау

### 1. Жаңа жоба құру

1. [supabase.com](https://supabase.com) сайтына кіріңіз
2. **New Project** батырмасын басыңыз
3. Толтырыңыз:
   - **Name**: `restoflow-production`
   - **Database Password**: күшті пароль жасаңыз
   - **Region**: `Frankfurt (eu-central-1)` немесе жақын

4. Жоба құрылғанша күтіңіз (~2 минут)

### 2. Дерекқор схемасын құру

1. Supabase Dashboard → **SQL Editor**
2. **New Query** батырмасын басыңыз
3. `database.sql` файлының мазмұнын қойыңыз
4. **Run** батырмасын басыңыз

```sql
-- database.sql файлындағы барлық кестелер мен RLS политикалары
-- Restaurants, Categories, Products, Orders кестелері
-- + trigger функциялары
```

### 3. API кілттерін алу

1. **Settings** → **API**
2. Көшіріңіз:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`

```
Project URL: https://abc123.supabase.co
Anon Key:    eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Google OAuth баптау

### 1. Google Cloud Console

1. [console.cloud.google.com](https://console.cloud.google.com) кіріңіз
2. Жаңа жоба құрыңыз немесе бар жобаны таңдаңыз

### 2. OAuth Consent Screen

1. **APIs & Services** → **OAuth consent screen**
2. **User Type**: `External`
3. Толтырыңыз:
   - **App name**: `RESTOFLOW`
   - **User support email**: сіздің email
   - **Developer contact**: сіздің email

### 3. OAuth Credentials құру

1. **APIs & Services** → **Credentials**
2. **Create Credentials** → **OAuth 2.0 Client IDs**
3. **Application type**: `Web application`
4. **Name**: `RESTOFLOW Web Client`

5. **Authorized redirect URIs** қосыңыз:
```
https://your-project.supabase.co/auth/v1/callback
```

6. **Client ID** және **Client Secret** көшіріңіз

### 4. Supabase-ке қосу

1. Supabase Dashboard → **Authentication** → **Providers**
2. **Google** қосыңыз
3. Client ID және Secret қойыңыз
4. **Save** батырмасын басыңыз

---

## ImgBB баптау

### 1. API кілтін алу

1. [imgbb.com](https://imgbb.com) тіркеліңіз
2. **About** → **API** бетіне өтіңіз
3. **Get API key** батырмасын басыңыз
4. API кілтін көшіріңіз

### 2. Кодқа қосу

`lib/storage.ts` файлында:

```typescript
const IMGBB_API_KEY = 'your-api-key-here';
```

> ⚠️ **Ескерту**: Production-да ENV variable қолданыңыз

---

## Vercel деплой

### 1. GitHub репозиторий

```bash
# Репозиторийді GitHub-қа push жасаңыз
git remote add origin https://github.com/username/restoflow-saas.git
git push -u origin main
```

### 2. Vercel-ге қосу

1. [vercel.com](https://vercel.com) кіріңіз (GitHub арқылы)
2. **Add New...** → **Project**
3. GitHub репозиторийін таңдаңыз
4. **Framework Preset**: `Vite`

### 3. Environment Variables

**Settings** → **Environment Variables** бетінде қосыңыз:

| Name | Value | Environment |
|------|-------|-------------|
| `VITE_SUPABASE_URL` | `https://xxx.supabase.co` | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbG...` | Production, Preview, Development |

### 4. Build баптаулары

```json
// vercel.json
{
  "rewrites": [
    { "source": "/((?!api|_next|static|favicon.ico|.*\\..*).*)", "destination": "/index.html" }
  ]
}
```

### 5. Деплой

1. **Deploy** батырмасын басыңыз
2. Build процесін күтіңіз (~1-2 минут)
3. Сілтемені алыңыз: `https://restoflow-xxx.vercel.app`

---

## Custom Domain

### 1. Vercel-де домен қосу

1. **Settings** → **Domains**
2. Өз доменіңізді енгізіңіз: `restoflow.kz`
3. DNS жазбаларын көріңіз

### 2. DNS баптау

Домен провайдеріңізде (Cloudflare, GoDaddy, т.б.):

```
Type  | Name | Value
------+------+----------------------------
A     | @    | 76.76.21.21
CNAME | www  | cname.vercel-dns.com
```

### 3. Supabase redirect URI жаңарту

1. Supabase Dashboard → **Authentication** → **URL Configuration**
2. **Site URL**: `https://restoflow.kz`
3. **Redirect URLs** қосыңыз:
   ```
   https://restoflow.kz/admin
   https://www.restoflow.kz/admin
   ```

### 4. Google OAuth redirect URI жаңарту

Google Cloud Console → **Credentials**:
```
https://your-project.supabase.co/auth/v1/callback
```

---

## Мониторинг

### Vercel Analytics

1. **Settings** → **Analytics**
2. **Enable** батырмасын басыңыз

### Supabase Logs

1. **Database** → **Logs**
2. Real-time сұрауларды көріңіз

### Recommended Monitoring Tools

| Құрал | Мақсаты | Баға |
|-------|---------|------|
| [Sentry](https://sentry.io) | Error tracking | Free tier |
| [Axiom](https://axiom.co) | Logging | Free tier |
| [Checkly](https://checkly.com) | Uptime monitoring | Free tier |

---

## Troubleshooting

### "Supabase client not initialized"

**Себебі**: Environment variables жоқ

**Шешім**:
```bash
# .env файлы бар ма тексеріңіз
cat .env

# Vercel-де ENV variables қосылған ба тексеріңіз
vercel env ls
```

### "Google OAuth redirect error"

**Себебі**: Redirect URI дұрыс емес

**Шешім**:
1. Google Cloud Console → Credentials → OAuth Client
2. **Authorized redirect URIs** тексеріңіз
3. Supabase project URL дәл сол болуы керек

### "RLS policy violation"

**Себебі**: Row Level Security дұрыс бапталмаған

**Шешім**:
```sql
-- RLS қосулы ма тексеру
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Политикаларды тексеру
SELECT * FROM pg_policies;
```

### "Image upload fails"

**Себебі**: ImgBB API key дұрыс емес

**Шешім**:
1. ImgBB Dashboard-та API key-ді тексеріңіз
2. `lib/storage.ts` файлында key-ді жаңартыңыз

### Build fails on Vercel

**Себебі**: TypeScript errors

**Шешім**:
```bash
# Локальда build тексеру
npm run build

# Қателерді түзету
# Type errors көрсетіледі
```

---

## Production Checklist

Деплой алдында тексеріңіз:

- [ ] Supabase project Production режимінде
- [ ] RLS политикалары барлық кестелерде қосулы
- [ ] Google OAuth Authorized domains-қа домен қосылған
- [ ] Environment variables Vercel-де бар
- [ ] Custom domain SSL сертификаты бар (auto)
- [ ] Error monitoring қосылған (Sentry)
- [ ] Database backup қосылған (Supabase Pro)

---

## Қосымша ресурстар

- [Supabase Docs](https://supabase.com/docs)
- [Vercel Docs](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Google OAuth Setup](https://developers.google.com/identity/protocols/oauth2)
