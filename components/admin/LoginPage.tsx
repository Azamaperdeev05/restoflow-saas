import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SEO } from '../ui/SEO';
import { 
  Check, QrCode, ShoppingCart, Bell, BarChart3, 
  ChevronDown, ChevronUp, ArrowRight, Smartphone, Clock, 
  Users, Zap, Globe
} from 'lucide-react';

// FAQ Data
const faqData = [
  {
    q: "QR меню дегеніміз не?",
    a: "QR меню — қағаз мәзірдің орнына қолданылатын цифрлық мәзір. Қонақ телефонмен сканерлеп, мәзірді көреді және тапсырыс береді."
  },
  {
    q: "Орнату қанша уақыт алады?",
    a: "Тіркелу — 30 секунд. Мәзір қосу — 10 минут. QR код — бірден дайын!"
  },
  {
    q: "Тегін тариф бар ма?",
    a: "Иә! 50 тағамға дейін, шексіз QR сканерлеу, даяшы шақыру — толығымен тегін."
  },
  {
    q: "Қандай мекемелерге жарамды?",
    a: "Кафе, ресторан, бар, фастфуд, кофехаус — кез келген тамақтану орнына."
  }
];

// Features with colored backgrounds
const features = [
  { 
    icon: QrCode, 
    title: "QR код генератор", 
    desc: "Әр үстелге жеке QR код. 1 секундта генерацияланады.",
    bg: "bg-amber-50",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600"
  },
  { 
    icon: ShoppingCart, 
    title: "Онлайн тапсырыс", 
    desc: "Қонақ өзі тапсырыс береді. Қателік жоқ, кезек жоқ.",
    bg: "bg-purple-50",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600"
  },
  { 
    icon: Bell, 
    title: "Даяшы шақыру", 
    desc: "Бір батырма — даяшы үстелге келеді.",
    bg: "bg-green-50",
    iconBg: "bg-green-100",
    iconColor: "text-green-600"
  },
  { 
    icon: BarChart3, 
    title: "Толық аналитика", 
    desc: "Қай тағам сатылады, ең танымал күн, қонақ саны.",
    bg: "bg-blue-50",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600"
  },
  { 
    icon: Zap, 
    title: "Жылдам жұмыс", 
    desc: "10 минутта толық орнатып, бүгін бастаңыз.",
    bg: "bg-rose-50",
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600"
  },
  { 
    icon: Globe, 
    title: "Қазақ тілі", 
    desc: "Толық локализация. Сіздің тіліңізде жұмыс істейді.",
    bg: "bg-cyan-50",
    iconBg: "bg-cyan-100",
    iconColor: "text-cyan-600"
  }
];

export const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/admin`,
          queryParams: { prompt: 'select_account' }
        }
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Қате пайда болды');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <SEO 
        title="QR меню Қазақстан — Тегін онлайн мәзір | RESTOFLOW"
        description="Мейрамхана, кафе және барларға арналған тегін QR меню. Қарапайым. Жылдам. Сенімді."
      />
      
      {/* ══════════════════════════════════════════════════════════════ */}
      {/* NAVBAR */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <img src="/logo.png" alt="RESTOFLOW" className="h-8" />
          
          <div className="hidden sm:flex items-center gap-6">
            <a href="#features" className="text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors">Мүмкіндіктер</a>
            <a href="#how" className="text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors">Қалай жұмыс істейді</a>
            <a href="#faq" className="text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors">Сұрақтар</a>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-medium px-5 py-2.5 rounded-full transition-all shadow-lg shadow-orange-200/50 hover:shadow-xl hover:shadow-orange-300/50"
          >
            Кіру
          </button>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* HERO SECTION */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="relative pt-24 sm:pt-28 pb-8 bg-gradient-to-br from-amber-50 via-orange-50/30 to-pink-50/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
            {/* Left: Text */}
            <div className="text-center lg:text-left mb-8 lg:mb-0">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white text-orange-600 px-4 py-2 rounded-full text-sm font-medium shadow-sm mb-6">
                <span className="flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                </span>
                Қазақстандағы #1 QR меню
              </div>
              
              {/* H1 */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.1] tracking-tight mb-6">
                Сатылымды арттыратын
                <span className="block bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                  QR меню
                </span>
                <span className="block text-gray-600 text-3xl sm:text-4xl lg:text-5xl mt-2">
                  мейрамханаңызға
                </span>
              </h1>
              
              {/* Subheadline */}
              <p className="text-lg text-gray-600 mb-8 max-w-lg mx-auto lg:mx-0">
                Қонақтар телефонмен сканерлеп, мәзірді көріп, тапсырыс береді. 
                Сіз — тек нәтижелерді қарайсыз.
              </p>

              {/* CTA */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-6">
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold text-lg px-8 py-4 rounded-2xl shadow-xl shadow-orange-200/50 transition-all hover:scale-[1.02] hover:shadow-2xl disabled:opacity-50"
                >
                  {loading ? "Жүктелуде..." : "Тегін онлайн меню алу"}
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Micro-text */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Check size={16} className="text-green-500" />
                  Тегін тариф
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={16} className="text-green-500" />
                  10 минутта орнату
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={16} className="text-green-500" />
                  Карта қажет емес
                </span>
              </div>

              {error && (
                <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                  {error}
                </div>
              )}
            </div>

            {/* Right: Hero Image */}
            <div className="flex justify-center lg:justify-end">
              <img 
                src="/kami-hero.png" 
                alt="QR меню қосымшасы" 
                className="max-w-[400px] sm:max-w-[480px] w-full drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* HOW IT WORKS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section id="how" className="py-20 sm:py-28 bg-amber-50/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
            {/* Left: Image */}
            <div className="flex justify-center mb-12 lg:mb-0">
              <img 
                src="/kami-scan.png" 
                alt="QR сканерлеу" 
                className="max-w-[350px] sm:max-w-[420px] w-full drop-shadow-xl"
              />
            </div>

            {/* Right: Steps */}
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">
                Қалай жұмыс істейді?
              </h2>

              <div className="space-y-6">
                {[
                  { num: "1", title: "Тіркелу", desc: "Google аккаунтпен 1 рет басу — 30 секунд" },
                  { num: "2", title: "Мәзір қосу", desc: "Тағамдар, бағалар, фотолар — 10 минут" },
                  { num: "3", title: "QR басып шығару", desc: "Үстелдерге қойып, бүгін бастау" }
                ].map((step, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 text-white font-bold text-xl rounded-2xl flex items-center justify-center shadow-lg shadow-orange-200/50">
                      {step.num}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                      <p className="text-gray-600">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleLogin}
                className="mt-8 inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-900 font-semibold px-6 py-3 rounded-xl border border-gray-200 shadow-sm transition-all hover:shadow-md"
              >
                Қазір бастау
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FEATURES */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section id="features" className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Барлық мүмкіндіктер
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Мейрамхананы заманауи етіңіз — қонақтар қуанады, сатылым өседі
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((item, i) => (
              <div 
                key={i} 
                className={`${item.bg} rounded-3xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-transparent hover:border-gray-100`}
              >
                <div className={`w-14 h-14 ${item.iconBg} rounded-2xl flex items-center justify-center mb-4`}>
                  <item.icon size={28} className={item.iconColor} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ANALYTICS PREVIEW */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28 bg-gradient-to-br from-purple-50 via-violet-50/50 to-pink-50/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
            {/* Left: Text */}
            <div className="mb-12 lg:mb-0">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                Толық аналитика
                <span className="block text-purple-600">бір панельде</span>
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Тапсырыстар, мәзір, нәтижелер — телефоннан да, компьютерден де басқарыңыз.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Нақты уақыттағы тапсырыстар", color: "bg-purple-100 text-purple-700" },
                  { label: "Сату көрсеткіштері", color: "bg-violet-100 text-violet-700" },
                  { label: "Танымал тағамдар", color: "bg-pink-100 text-pink-700" },
                  { label: "Қонақ рейтингі", color: "bg-orange-100 text-orange-700" }
                ].map((item, i) => (
                  <div key={i} className={`${item.color} px-4 py-3 rounded-xl text-sm font-medium`}>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Image */}
            <div className="flex justify-center lg:justify-end">
              <img 
                src="/kami-features.png" 
                alt="Аналитика панелі" 
                className="max-w-[450px] sm:max-w-[500px] w-full drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FOOD CARDS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
            {/* Left: Image */}
            <div className="flex justify-center mb-12 lg:mb-0 order-2 lg:order-1">
              <img 
                src="/kami-food.png" 
                alt="Мәзір карточкалары" 
                className="max-w-[400px] sm:max-w-[450px] w-full drop-shadow-xl"
              />
            </div>

            {/* Right: Text */}
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                Әдемі мәзір
                <span className="block text-amber-500">сатылымды арттырады</span>
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                Фотолар, бағалар, рейтингтер — қонақ көріп, тез таңдайды. 
                60% адам визуалды қабылдайды.
              </p>
              
              <ul className="space-y-3">
                {[
                  "Жоғары сапалы тағам фотолары",
                  "Бағалар теңгемен көрсетіледі",
                  "Рейтинг жұлдыздары",
                  "Акциялар мен жеңілдіктер"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-700">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Check size={12} className="text-green-600" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FOR WHOM */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Кімдерге арналған?
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {[
              { emoji: "🍝", name: "Мейрамханалар" },
              { emoji: "☕", name: "Кафелер" },
              { emoji: "🍺", name: "Барлар" },
              { emoji: "🍕", name: "Пиццерия" },
              { emoji: "🍔", name: "Жылдам тамақ" },
              { emoji: "🚚", name: "Жүргізбелі асүй" },
              { emoji: "🏨", name: "Қонақ үй" },
              { emoji: "☕", name: "Кофехаус" }
            ].map((item, i) => (
              <span 
                key={i} 
                className="inline-flex items-center gap-2 px-5 py-3 bg-white rounded-2xl text-gray-700 font-medium shadow-sm hover:shadow-md transition-shadow"
              >
                <span className="text-xl">{item.emoji}</span>
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FAQ */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section id="faq" className="py-20 sm:py-28">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Жиі қойылатын сұрақтар
            </h2>
          </div>

          <div className="space-y-4">
            {faqData.map((faq, i) => (
              <div 
                key={i} 
                className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-100"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-100 transition-colors"
                >
                  <span className="font-semibold text-gray-900 pr-4">{faq.q}</span>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    openFaq === i ? 'bg-orange-500 text-white rotate-180' : 'bg-white text-gray-400 shadow-sm'
                  }`}>
                    <ChevronDown size={18} />
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-gray-600">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqData.map(faq => ({
            "@type": "Question",
            "name": faq.q,
            "acceptedAnswer": { "@type": "Answer", "text": faq.a }
          }))
        }) }} />
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* CTA */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28 bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            Бүгін мейрамханаңызды заманауи етіңіз
          </h2>
          <p className="text-lg sm:text-xl text-orange-100 mb-10 max-w-2xl mx-auto">
            Тегін тариф. Карта қажет емес. 10 минутта орнату.
          </p>
          
          <button
            onClick={handleLogin}
            disabled={loading}
            className="group inline-flex items-center justify-center gap-3 bg-white text-orange-600 font-bold text-lg px-10 py-5 rounded-2xl shadow-2xl hover:shadow-3xl transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            {loading ? "Жүктелуде..." : "Тегін онлайн меню алу"}
            <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
          </button>

          <p className="mt-6 text-orange-100 text-sm">
            500+ мейрамхана қазірдің өзінде қолданып жатыр
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FOOTER */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <footer className="py-12 bg-gray-900 text-gray-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="RESTOFLOW" className="h-6 brightness-0 invert opacity-70" />
              <span className="text-sm">© 2026 — Қазақстандағы QR меню платформасы</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="/terms.html" className="hover:text-white transition-colors">Ережелер</a>
              <a href="/privacy.html" className="hover:text-white transition-colors">Құпиялық</a>
              <a href="https://wa.me/77071234567" className="hover:text-white transition-colors">WhatsApp</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
