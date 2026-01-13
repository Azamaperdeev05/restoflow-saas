# Changelog

Барлық маңызды өзгерістер осы файлда тіркеледі.

Формат [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) негізінде,
және [Semantic Versioning](https://semver.org/spec/v2.0.0.html) ережелеріне сай.

---

## [1.3.0] - 2026-01-13

### Қосылды
- **Smart Onboarding System**
  - Бірінші рет кіргенде пайдаланушыдан сұрау ("RESTOFLOW-пен танысайық па?")
  - 5 қадамнан тұратын интерактивті тур (Dashboard, Orders, Menu, Public Link, Settings)
  - Spotlight эффектісі және tooltip-тер
  - localStorage-да state сақтау (completed/skipped)
  - Қолмен қайта бастау мүмкіндігі (Sidebar → "Платформамен танысу")
  
- **Құқықтық құжаттар**
  - `/terms.html` — Қызмет көрсету ережелері (қазақша)
  - `/privacy.html` — Құпиялық саясаты (қазақша)

### Өзгертілді
- **Google OAuth** — `prompt: 'select_account'` қосылды (әрқашан аккаунт таңдау)
- **LoginPage** — Google кнопкасы жөнделді, құқықтық сілтемелер қосылды
- **OnboardingWizard Step 3** — Scroll мәселесі шешілді, CTA sticky болды

### Жөнделді
- Onboarding соңғы экранында "freeze" мәселесі

---

## [1.2.0] - 2026-01-12

### Қосылды
- **Толық Responsive UI**
  - Mobile-first дизайн барлық компоненттерге
  - 44px минималды tap target барлық кнопкаларға
  - Desktop-та centered layout (max-width containment)

### Өзгертілді
- **Dashboard** — 2-column stats grid on mobile, stacked charts
- **Orders** — Card view on mobile, table on desktop
- **MenuPage** — Responsive grid, skeleton loaders, safe area cart button
- **AdminLayout** — Collapsible sidebar on mobile

### Жөнделді
- Overflow мәселелері кішкентай экрандарда

---

## [1.1.0] - 2026-01-11

### Қосылды
- **Performance оптимизациялары**
  - Code splitting (React.lazy) admin компоненттерге
  - Parallel data fetching (Promise.all) useMenu, useDashboard
  - Image lazy loading (`loading="lazy"`)
  - Skeleton UI жүктелу кезінде

### Өзгертілді
- Жасанды 500ms delay алынып тасталды (App.tsx)
- Dashboard API шақырулары оптимизацияланды

### Жөнделді
- Баяу initial load time

---

## [1.0.0] - 2026-01-10

### Қосылды
- **Admin Dashboard**
  - Бүгінгі табыс, белсенді тапсырыстар, қонақтар саны
  - Сағаттық сатылым графигі (AreaChart)
  - Санат бойынша сатылым (BarChart)
  - QR код генераторы (1-20 үстел)

- **Orders Management**
  - Real-time тапсырыс тізімі (Supabase Realtime)
  - Статус өзгерту (pending → preparing → ready → delivered)
  - Тапсырысты жою мүмкіндігі

- **Menu Management**
  - Тағамдарды қосу/өзгерту/жою
  - ImgBB арқылы сурет жүктеу
  - Санаттар бойынша топтау

- **Categories Management**
  - Санаттарды құру және өзгерту
  - Drag-and-drop сұрыптау

- **Settings**
  - Мейрамхана атауын өзгерту
  - Сервис ақысын баптау (0-25%)

- **Public Menu**
  - QR код арқылы кіру
  - Себет жүйесі
  - Тапсырыс беру

- **Authentication**
  - Google OAuth
  - Email/Password

- **Onboarding Wizard**
  - 3 қадамнан тұратын бастапқы баптау
  - Мейрамхана құру → Санаттар қосу → QR код

---

## [0.1.0] - 2026-01-05

### Қосылды
- Жоба инициализациясы
- React + TypeScript + Vite setup
- Tailwind CSS 4 интеграциясы
- Supabase клиенті
- Негізгі файлдық құрылым

---

## Версиялау ережелері

- **MAJOR** (X.0.0) — Үйлесімсіз API өзгерістер
- **MINOR** (0.X.0) — Жаңа мүмкіндіктер (артқа үйлесімді)
- **PATCH** (0.0.X) — Қателерді түзету

---

## Салыстыру сілтемелері

- [1.3.0]: https://github.com/Azamaperdeev05/restoflow-saas/compare/v1.2.0...v1.3.0
- [1.2.0]: https://github.com/Azamaperdeev05/restoflow-saas/compare/v1.1.0...v1.2.0
- [1.1.0]: https://github.com/Azamaperdeev05/restoflow-saas/compare/v1.0.0...v1.1.0
- [1.0.0]: https://github.com/Azamaperdeev05/restoflow-saas/releases/tag/v1.0.0
