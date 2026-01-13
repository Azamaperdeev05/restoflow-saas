# RestoFlow — Supabase Google OAuth баптау нұсқаулығы

## 1. Google Cloud Console баптау

### 1.1 Жаңа жоба құру
1. https://console.cloud.google.com/ ашыңыз
2. Жоғарғы сол жақтағы жоба таңдағышты басыңыз
3. "NEW PROJECT" түймесін басыңыз
4. Атауын енгізіңіз (мыс: "RestoFlow")
5. "CREATE" батырмасын басыңыз

### 1.2 OAuth Consent Screen баптау
1. Сол жақ мәзірден: APIs & Services → OAuth consent screen
2. "External" таңдап, "CREATE" басыңыз
3. Толтырыңыз:
   - App name: **RestoFlow**
   - User support email: (сіздің email)
   - Developer contact email: (сіздің email)
4. "SAVE AND CONTINUE" басыңыз
5. Scopes бетінде — жай "SAVE AND CONTINUE"
6. Test users бетінде — жай "SAVE AND CONTINUE"
7. Summary бетінде — "BACK TO DASHBOARD"

### 1.3 OAuth Client ID құру
1. Сол жақ мәзірден: APIs & Services → Credentials
2. "+ CREATE CREDENTIALS" → "OAuth client ID"
3. Application type: **Web application**
4. Name: **RestoFlow Web Client**
5. Authorized JavaScript origins қосыңыз:
   - `http://localhost:3000` (development)
   - `https://yourdomain.com` (production)
6. Authorized redirect URIs қосыңыз:
   - `https://YOUR_SUPABASE_URL/auth/v1/callback`
   
   Мысал: `https://xyzabc123.supabase.co/auth/v1/callback`
   
7. "CREATE" басыңыз
8. **Client ID** және **Client Secret** көшіріп алыңыз!

---

## 2. Supabase баптау

### 2.1 Google Provider қосу
1. Supabase Dashboard ашыңыз: https://app.supabase.com
2. Жобаңызды таңдаңыз
3. Authentication → Providers → Google
4. "Enable Sign in with Google" қосыңыз
5. Енгізіңіз:
   - **Client ID**: Google Client ID (жоғарыдан)
   - **Client Secret**: Google Client Secret (жоғарыдан)
6. "Save" басыңыз

### 2.2 URL Configuration тексеру
1. Authentication → URL Configuration
2. Site URL: `http://localhost:3000` (немесе production URL)
3. Redirect URLs қосыңыз:
   - `http://localhost:3000/admin`
   - `https://yourdomain.com/admin`

---

## 3. Қолданба тексеру

### 3.1 Test Login
1. http://localhost:3000 ашыңыз
2. "Google арқылы кіру" батырмасын басыңыз
3. Google аккаунтыңызбен кіріңіз
4. Admin Dashboard-қа бағытталуыңыз керек

### 3.2 Мүмкін қателер

**Error: redirect_uri_mismatch**
- Google Cloud Console → Credentials → OAuth Client → Redirect URIs тексеріңіз
- Supabase URL дәл көрсетілгеніне көз жеткізіңіз

**Error: access_denied**
- OAuth Consent Screen → Publishing status "Testing" болуы мүмкін
- Test users-ге email қосыңыз немесе "PUBLISH APP" басыңыз

---

## 4. Production үшін

1. Google Cloud Console → OAuth Consent Screen → "PUBLISH APP"
2. Site URL-ды production домен-ге ауыстырыңыз
3. Redirect URLs-ға production URL қосыңыз:
   - `https://yourdomain.com/admin`

---

## Маршрут логикасы

| URL | Нәтиже |
|-----|--------|
| `/` | Login бетіне бағыттау |
| `/login` | Login беті |
| `/admin` | Admin Dashboard (auth қажет) |
| `/menu/slug?table=1` | Публик мәзір (auth қажет емес) |

---

## Қысқаша checklist

- [ ] Google Cloud жобасы құрылды
- [ ] OAuth Consent Screen баптауылды
- [ ] OAuth Client ID құрылды
- [ ] Supabase-те Google Provider қосылды
- [ ] Redirect URLs дұрыс орнатылды
- [ ] Тестілеу сәтті өтті
