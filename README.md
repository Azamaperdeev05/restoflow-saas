# RestoFlow - Заманауи HoReCa SaaS Платформасы

![RestoFlow Banner](https://via.placeholder.com/1200x400.png?text=RestoFlow+SaaS)

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

**Мейрамханаларға арналған мәзірді, тапсырыстарды және бизнес аналитиканы нақты уақыт режимінде басқаруға арналған кешенді шешім.**

[Демоны көру](https://restoflow-demo.vercel.app) · [Қатені хабарлау](https://github.com/username/restoflow/issues) · [Ұсыныс жасау](https://github.com/username/restoflow/issues)

</div>

---

## 🚀 Жоба туралы

**RestoFlow** — мейрамхана жұмысын автоматтандыруға арналған B2B SaaS платформасы. Бұл ескірген POS жүйелерін алмастыратын, бұлтқа негізделген заманауи құрал. Жүйе екі негізгі интерфейстен тұрады:
1.  **Әкімші тақтасы (Admin Dashboard)**: Басқарушыларға өнімдерді басқаруға, аналитиканы көруге және тапсырыстарды қадағалауға арналған.
2.  **Қоғамдық мәзір (Guest Menu)**: Қонақтарға арналған, QR-код арқылы ашылатын мобильді сандық мәзір.

RestoFlow қызметкерлер мен қонақтар үшін ыңғайлы әрі жылдам жұмыс істеуге негізделген.

## ✨ Негізгі мүмкіндіктер

### 🏢 Мейрамхана басқарушыларына (Admin)
-   **Live Dashboard**: Сату көрсеткіштерін, қонақтар санын және түсімді нақты уақытта бақылау.
-   **Тапсырыстарды басқару**: Белсенді тапсырыстарды Kanban немесе Тізім түрінде көру және күйін өзгерту (Күтуде → Дайындалуда → Дайын → Берілді).
-   **Мәзір құрастырушы**: Өнімдер мен санаттарды оңай қосу, өзгерту және өшіру. ImgBB арқылы суреттерді жүктеу.
-   **QR Код генераторы**: Үстелдерге арналған QR кодтарды автоматты түрде жасау.
-   **Қауіпсіздік**: Supabase Auth арқылы рөлдік қолжетімділік.

### 🍽️ Қонақтарға (Public Menu)
-   **Қосымша жүктеудің қажеті жоқ**: QR кодты сканерлеу арқылы браузерден ашылады.
-   **Себет жүйесі**: Тағамдарды қосу, санын өзгерту және жалпы соманы (сервис құнын қоса) көру.
-   **Көрнекі мәзір**: Сапалы суреттер мен ыңғайлы интерфейс.
-   **Жылдам тапсырыс**: Тапсырысты бір батырмамен ас үйге жіберу.

## 🛠️ Технологиялық стек

-   **Frontend**: React 18, TypeScript, Vite
-   **Стиль**: Tailwind CSS (Enterprise деңгейіндегі дизайн), Lucide React Icons
-   **State Management**: React Context API
-   **Backend / Дерекқор**: Supabase (PostgreSQL), Edge Functions
-   **Файлдар**: ImgBB API (Суреттерді сақтау)
-   **Графиктер**: Recharts

## 🏁 Орнату және іске қосу

Жобаны жергілікті компьютерде іске қосу үшін төмендегі қадамдарды орындаңыз.

### Қажетті құралдар
-   Node.js (v18+)
-   npm немесе yarn
-   Supabase жобасы
-   ImgBB API кілті

### Орнату

1.  **Репозиторийді көшіріп алу**
    ```bash
    git clone https://github.com/Azamaperdeev05/restoflow.git
    cd restoflow
    ```

2.  **Тәуелділіктерді орнату**
    ```bash
    npm install
    ```

3.  **Ортаны баптау (Environment)**
    Түбірлік бумада `.env` файлын құрыңыз:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    # Ескерту: ImgBB кілті қазір lib/storage.ts ішінде немесе ENV арқылы берілуі керек
    ```

4.  **Дерекқорды дайындау**
    `database.sql` файлындағы SQL скрипттерді Supabase SQL редакторында іске қосып, кестелерді құрыңыз (Restaurants, Products, Categories, Orders).

5.  **Серверді іске қосу**
    ```bash
    npm run dev
    ```

## 📸 Скриншоттар

| Әкімші тақтасы | Мобильді мәзір |
|:---:|:---:|
| ![Admin](https://via.placeholder.com/400x250?text=Admin+Dashboard) | ![Menu](https://via.placeholder.com/200x400?text=Mobile+Menu) |

## 🤝 Үлес қосу (Contributing)

Ашық бастапқы код қоғамдастығын дамытуға қосқан үлесіңіз үшін алғыс айтамыз. Кез келген көмек **құпталады**.

1.  Жобаны Fork жасаңыз
2.  Жаңа Branch ашыңыз (`git checkout -b feature/JanaFeature`)
3.  Өзгерістерді сақтаңыз (`git commit -m 'Жаңа функционал қосылды'`)
4.  Branch-ты жіберіңіз (`git push origin feature/JanaFeature`)
5.  Pull Request ашыңыз

## 📄 Лицензия

MIT лицензиясы бойынша таратылады. Толығырақ `LICENSE` файлын қараңыз.

---

<div align="center">
  <p>RestoFlow командасы ❤️-пен жасаған</p>
</div>
