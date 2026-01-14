import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SEO } from '../ui/SEO';
import { 
  Check, QrCode, ShoppingCart, Bell, BarChart3, Clock, 
  Smartphone, ChevronDown, ChevronUp, MessageCircle, Globe, 
  Shield, Zap, Users, ArrowRight
} from 'lucide-react';

// FAQ Data for SEO
const faqData = [
  {
    q: "QR меню дегеніміз не?",
    a: "QR меню — бұл қағаз мәзірдің орнына қолданылатын цифрлық мәзір. Клиенттер QR кодты телефонмен сканерлеп, мәзірді көреді және тікелей тапсырыс бере алады."
  },
  {
    q: "QR меню қалай жасалады?",
    a: "RESTOFLOW-да тіркеліп, мейрамхана атауын енгізіп, тағамдарды қосасыз. Жүйе автоматты түрде QR код жасайды. Барлығы 5 минутта дайын."
  },
  {
    q: "QR меню тегін бе?",
    a: "Иә, RESTOFLOW-дың негізгі тарифі толықтай тегін. 50-ге дейін тағам, шексіз QR сканерлеу және негізгі аналитика кіреді."
  },
  {
    q: "Қандай мейрамханаларға жарамды?",
    a: "Кафелер, рестораны, бары, кофехаустар, фастфуд, тіпті food truck-тар үшін жарамды. Кез келген тамақтану орнына сай келеді."
  },
  {
    q: "Клиенттер қалай тапсырыс береді?",
    a: "Клиент QR кодты сканерлейді → мәзірді көреді → тағамды таңдайды → тапсырыс береді. Тапсырыс сіздің панельге түседі."
  }
];

// Benefits data
const benefits = [
  { 
    icon: QrCode, 
    title: "QR код генератор", 
    desc: "Әр үстелге жеке QR. Қонақ сканерлеп, бірден мәзірді көреді.",
    color: "bg-orange-100 text-orange-600"
  },
  { 
    icon: ShoppingCart, 
    title: "Онлайн тапсырыс", 
    desc: "Даяшыны күтпей клиент өзі заказ беріп жібереді.",
    color: "bg-blue-100 text-blue-600"
  },
  { 
    icon: Bell, 
    title: "Даяшы шақыру", 
    desc: "Бір батырмамен — даяшы үстелге келеді. Қол көтермейді.",
    color: "bg-green-100 text-green-600"
  },
  { 
    icon: BarChart3, 
    title: "Сату аналитикасы", 
    desc: "Қай тағам ең көп сатылады? Нақты статистика көріңіз.",
    color: "bg-purple-100 text-purple-600"
  },
  { 
    icon: Clock, 
    title: "2 минутта іске қосу", 
    desc: "Тегін тіркелу → Мәзір қосу → QR басып шығару. Дайын!",
    color: "bg-amber-100 text-amber-600"
  },
  { 
    icon: Smartphone, 
    title: "Мобайл-дайын", 
    desc: "Кез келген телефоннан әдемі көрінеді, жылдам жүктеледі.",
    color: "bg-rose-100 text-rose-600"
  }
];

export const LoginPage: React.FC = () => {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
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
      console.error('Google login error:', err);
      setError(err.message || 'Google арқылы кіру мүмкін болмады');
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <SEO 
        title="QR меню Қазақстан — Тегін онлайн мәзір | RESTOFLOW"
        description="Мейрамхана, кафе және барларға арналған тегін QR меню генераторы. 1 минутта онлайн мәзір жасаңыз. Онлайн тапсырыс, даяшы шақыру және аналитика — RESTOFLOW."
      />
      
      {/* ═══════════════════ NAVBAR ═══════════════════ */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="RESTOFLOW" className="h-8 w-auto" />
          </div>
          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="hidden sm:flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium px-5 py-2.5 rounded-full transition-all hover:shadow-lg hover:shadow-orange-200"
          >
            {googleLoading ? "Жүктелуде..." : "Тегін бастау"}
            <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      {/* ═══════════════════ HERO SECTION ═══════════════════ */}
      <section className="relative pt-24 sm:pt-32 pb-16 sm:pb-24 overflow-hidden">
        {/* Subtle gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-amber-50/50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-100/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-100/30 rounded-full blur-3xl" />
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
            {/* Left: Text Content */}
            <div className="text-center lg:text-left mb-12 lg:mb-0">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                Қазақстан үшін №1 QR меню
              </div>
              
              {/* H1 - SEO Primary */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                QR меню
                <span className="block text-orange-500 mt-1">Қазақстанда</span>
              </h1>
              
              {/* Subheadline */}
              <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0">
                Мейрамхана, кафе, барға арналған <strong>тегін онлайн мәзір</strong>. 
                Қағаз мәзірді ұмыт — клиенттер телефоннан тапсырыс береді.
              </p>

              {/* CTA */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-6">
                <button
                  onClick={handleGoogleLogin}
                  disabled={googleLoading}
                  className="group inline-flex items-center justify-center gap-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-lg px-8 py-4 rounded-2xl shadow-xl shadow-orange-200/50 transition-all hover:scale-[1.02] hover:shadow-2xl hover:shadow-orange-300/50 disabled:opacity-50"
                >
                  {googleLoading ? (
                    <span>Жүктелуде...</span>
                  ) : (
                    <>
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#fff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#fff" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#fff" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Тегін бастау
                      <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              {/* Micro-text */}
              <p className="text-sm text-gray-500 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1">
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-green-500" />
                  Несие картасы қажет емес
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-green-500" />
                  2 минутта іске қосылады
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-green-500" />
                  Тегін тариф бар
                </span>
              </p>

              {error && (
                <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm max-w-md mx-auto lg:mx-0">
                  {error}
                </div>
              )}
            </div>

            {/* Right: Hero Mockup */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative">
                {/* Phone Mockup */}
                <img 
                  src="/hero-phone.png" 
                  alt="QR меню мобайл қосымшасы" 
                  className="w-64 sm:w-80 lg:w-96 drop-shadow-2xl relative z-10"
                />
                
                {/* Floating badges */}
                <div className="absolute -left-4 top-1/4 bg-white rounded-2xl shadow-xl p-3 flex items-center gap-2 animate-bounce-slow">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <Check size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Жаңа тапсырыс</p>
                    <p className="text-sm font-semibold">Үстел №3</p>
                  </div>
                </div>
                
                <div className="absolute -right-4 bottom-1/3 bg-white rounded-2xl shadow-xl p-3 animate-bounce-slow" style={{ animationDelay: '0.5s' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                      <QrCode size={20} className="text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">QR сканерлеу</p>
                      <p className="text-sm font-semibold">+24 бүгін</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ TRUST LOGOS ═══════════════════ */}
      <section className="py-8 border-y border-gray-100 bg-gray-50/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-60">
            <div className="flex items-center gap-2 text-gray-600">
              <Globe size={20} />
              <span className="text-sm font-medium">Қазақ / Орыс тілі</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <MessageCircle size={20} />
              <span className="text-sm font-medium">WhatsApp қолдау</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Shield size={20} />
              <span className="text-sm font-medium">IP / Stripe қажет емес</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Zap size={20} />
              <span className="text-sm font-medium">Жылдам орнату</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ WHY RESTOFLOW ═══════════════════ */}
      <section className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Неге <span className="text-orange-500">RESTOFLOW</span> таңдайды?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Қазақстандағы 100+ мейрамхана қазірдің өзінде қолданып жатыр
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((item, i) => (
              <div 
                key={i} 
                className="group bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-xl hover:shadow-gray-100/50 hover:border-orange-100 transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 ${item.color} rounded-2xl mb-4 group-hover:scale-110 transition-transform`}>
                  <item.icon size={28} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ HOW IT WORKS ═══════════════════ */}
      <section className="py-20 sm:py-28 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Қалай жұмыс істейді?
            </h2>
            <p className="text-lg text-gray-600">
              3 қарапайым қадам — және сіздің QR меню дайын
            </p>
          </div>
          
          <div className="relative">
            {/* Connection line */}
            <div className="hidden md:block absolute top-24 left-1/2 -translate-x-1/2 w-2/3 h-0.5 bg-gradient-to-r from-orange-200 via-orange-400 to-orange-200" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              {[
                { 
                  step: "1", 
                  title: "Тіркелу", 
                  desc: "Google аккаунтпен 1 рет басыңыз — 10 секунд.",
                  icon: Users
                },
                { 
                  step: "2", 
                  title: "Мәзір қосу", 
                  desc: "Тағамдар мен бағаларды енгізіңіз. Фото қосыңыз.",
                  icon: ShoppingCart
                },
                { 
                  step: "3", 
                  title: "QR басып шығару", 
                  desc: "Дайын QR кодты үстелдерге қойыңыз. Бәрі дайын!",
                  icon: QrCode
                }
              ].map((item, i) => (
                <div key={i} className="relative text-center">
                  {/* Step number */}
                  <div className="relative inline-flex items-center justify-center w-20 h-20 bg-orange-500 text-white font-bold text-3xl rounded-2xl shadow-lg shadow-orange-200 mb-6 z-10">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ FOR WHOM ═══════════════════ */}
      <section className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Кімдерге арналған?
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { emoji: "🍽", name: "Рестораны" },
              { emoji: "☕", name: "Кафелер" },
              { emoji: "🍺", name: "Бары" },
              { emoji: "🍕", name: "Пиццериялар" },
              { emoji: "🥡", name: "Фастфуд" },
              { emoji: "🚚", name: "Food Truck" },
              { emoji: "🏨", name: "Қонақ үйлер" },
              { emoji: "☕", name: "Кофехаустар" }
            ].map((item, i) => (
              <span 
                key={i} 
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-2xl text-gray-800 font-medium hover:border-orange-200 hover:bg-orange-50 transition-colors cursor-default"
              >
                <span className="text-2xl">{item.emoji}</span>
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ DASHBOARD PREVIEW ═══════════════════ */}
      <section className="py-20 sm:py-28 bg-gray-900 text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
            <div className="mb-12 lg:mb-0">
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Бәрін <span className="text-orange-400">бір панельден</span> басқарыңыз
              </h2>
              <p className="text-lg text-gray-300 mb-8">
                Тапсырыстар, мәзір, аналитика — барлығы бір жерде. 
                Телефоннан да, компьютерден де қолдануға болады.
              </p>
              <ul className="space-y-4">
                {[
                  "Нақты уақыттағы тапсырыстар",
                  "Сату статистикасы мен графиктер",
                  "Мәзірді жылдам өзгерту",
                  "Даяшыларға хабарландыру"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Check size={14} className="text-white" />
                    </div>
                    <span className="text-gray-200">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <img 
                src="/hero-dashboard.png" 
                alt="RESTOFLOW Админ панелі" 
                className="rounded-2xl shadow-2xl border border-gray-700"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ FAQ ═══════════════════ */}
      <section className="py-20 sm:py-28 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Жиі қойылатын сұрақтар
            </h2>
          </div>
          
          <div className="space-y-4">
            {faqData.map((faq, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="font-semibold text-gray-900 pr-4">{faq.q}</span>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${openFaq === i ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-400'}`}>
                    {openFaq === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-gray-600 border-t border-gray-100 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Schema.org JSON-LD */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqData.map(faq => ({
            "@type": "Question",
            "name": faq.q,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": faq.a
            }
          }))
        }) }} />
      </section>

      {/* ═══════════════════ FINAL CTA ═══════════════════ */}
      <section className="relative py-24 sm:py-32 overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djJoLTJ2LTJoMnptMC00aDJ2MmgtMnYtMnptLTQgMGg0djJoLTR2LTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            Бүгін өз мәзіріңізді жасаңыз
          </h2>
          <p className="text-lg sm:text-xl text-orange-100 mb-10 max-w-2xl mx-auto">
            Тегін тариф • Несие картасы қажет емес • 2 минутта іске қосылады
          </p>
          
          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="group inline-flex items-center justify-center gap-3 bg-white text-orange-600 font-bold text-lg px-10 py-5 rounded-2xl shadow-2xl transition-all hover:scale-105 hover:shadow-3xl disabled:opacity-50"
          >
            {googleLoading ? "Жүктелуде..." : (
              <>
                Тегін бастау
                <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
          
          {/* WhatsApp support */}
          <p className="mt-8 text-orange-100 text-sm">
            Сұрақтарыңыз бар ма?{" "}
            <a 
              href="https://wa.me/77071234567" 
              target="_blank" 
              rel="noopener noreferrer"
              className="underline hover:text-white transition-colors"
            >
              WhatsApp арқылы жазыңыз
            </a>
          </p>
        </div>
      </section>

      {/* ═══════════════════ FOOTER ═══════════════════ */}
      <footer className="py-12 bg-gray-900 text-gray-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="RESTOFLOW" className="h-8 w-auto brightness-0 invert opacity-80" />
              <span className="text-sm">© 2026 — Қазақстандағы QR меню платформасы</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="/terms.html" className="hover:text-white transition-colors">Қызмет ережелері</a>
              <a href="/privacy.html" className="hover:text-white transition-colors">Құпиялық саясаты</a>
              <a href="https://instagram.com/restoflow.kz" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ═══════════════════ GLOBAL STYLES ═══════════════════ */}
      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
