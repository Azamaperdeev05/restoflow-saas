import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SEO } from '../ui/SEO';
import { 
  Check, QrCode, ShoppingCart, Bell, BarChart3, 
  ChevronDown, ChevronUp, ArrowRight, Smartphone, Clock, Users
} from 'lucide-react';

// FAQ Data
const faqData = [
  {
    q: "QR меню дегеніміз не?",
    a: "QR меню — қағаз мәзірдің орнына қолданылатын цифрлық мәзір. Қонақ телефонмен сканерлеп, мәзірді көреді."
  },
  {
    q: "Орнату қанша уақыт алады?",
    a: "Тіркелу — 30 секунд. Мәзір қосу — 10 минут. QR код дайын — бірден."
  },
  {
    q: "Тегін тариф бар ма?",
    a: "Иә. Негізгі мүмкіндіктер: 50 тағамға дейін, шексіз QR сканерлеу, даяшы шақыру — толығымен тегін."
  },
  {
    q: "Қандай мекемелерге жарамды?",
    a: "Кафе, ресторан, бар, фастфуд, кофехаус, қонақ үй — кез келген тамақтану орны."
  }
];

// How it works steps
const steps = [
  { 
    num: "1", 
    title: "Тіркелу", 
    desc: "Google аккаунтпен 30 секундта"
  },
  { 
    num: "2", 
    title: "Мәзір қосу", 
    desc: "Тағамдар, бағалар, фотолар"
  },
  { 
    num: "3", 
    title: "QR басып шығару", 
    desc: "Үстелдерге қойып, жұмыс бастау"
  }
];

// Benefits
const benefits = [
  { 
    icon: QrCode, 
    title: "QR код генератор", 
    desc: "Әр үстелге жеке QR. Автоматты генерация."
  },
  { 
    icon: ShoppingCart, 
    title: "Онлайн тапсырыс", 
    desc: "Қонақ өзі заказ береді. Даяшы қатеспейді."
  },
  { 
    icon: Bell, 
    title: "Даяшы шақыру", 
    desc: "Бір батырма — даяшы келеді."
  },
  { 
    icon: BarChart3, 
    title: "Аналитика", 
    desc: "Не сатылады, не сатылмайды — нақты."
  },
  { 
    icon: Clock, 
    title: "Жылдам орнату", 
    desc: "10 минутта толық жұмысқа дайын."
  },
  { 
    icon: Smartphone, 
    title: "Барлық құрылғыда", 
    desc: "Телефон, планшет, компьютер — бәрінде."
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
    <div className="min-h-screen bg-[#F5F6F7]">
      <SEO 
        title="QR меню Қазақстан — Тегін онлайн мәзір | RESTOFLOW"
        description="Мейрамхана, кафе және барларға арналған тегін QR меню. Қарапайым. Жылдам. Сенімді."
      />
      
      {/* ══════════════════════════════════════════════════════════════ */}
      {/* NAVBAR */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-200/60">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <img src="/logo.png" alt="RESTOFLOW" className="h-8" />
          <button
            onClick={handleLogin}
            disabled={loading}
            className="hidden sm:flex items-center gap-2 bg-[#111] hover:bg-[#333] text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
          >
            Бастау
          </button>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* HERO SECTION */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
            {/* Left: Text */}
            <div className="text-center lg:text-left mb-12 lg:mb-0">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#111] leading-[1.1] tracking-tight mb-6">
                QR меню.
                <br />
                <span className="text-[#6B7280]">Қарапайым. Жылдам.</span>
              </h1>
              
              <p className="text-lg sm:text-xl text-[#6B7280] mb-8 max-w-lg mx-auto lg:mx-0">
                Қазақстандағы мейрамхана, кафе, барларға арналған цифрлық мәзір. 
                10 минутта орнатып, бүгін бастаңыз.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-6">
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="group inline-flex items-center justify-center gap-2 bg-[#111] hover:bg-[#333] text-white font-semibold text-lg px-8 py-4 rounded-2xl transition-all disabled:opacity-50"
                >
                  {loading ? "Жүктелуде..." : "Тегін бастау"}
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-[#6B7280]">
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-green-600" />
                  Тегін тариф
                </span>
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-green-600" />
                  Карта қажет емес
                </span>
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-green-600" />
                  10 минутта орнату
                </span>
              </div>

              {error && (
                <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                  {error}
                </div>
              )}
            </div>

            {/* Right: Phone Mockup */}
            <div className="flex justify-center lg:justify-end">
              <img 
                src="/hero-phone.png" 
                alt="QR меню қосымшасы" 
                className="max-w-[320px] sm:max-w-[380px] w-full drop-shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* CONTEXT IMAGE */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-12">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="rounded-3xl overflow-hidden shadow-lg">
            <img 
              src="/hero-context.png" 
              alt="Мейрамханада QR меню" 
              className="w-full h-[300px] sm:h-[400px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* HOW IT WORKS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111] mb-4">
              Қалай жұмыс істейді
            </h2>
            <p className="text-lg text-[#6B7280]">
              3 қарапайым қадам
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#111] text-white text-2xl font-bold rounded-2xl mb-6">
                  {step.num}
                </div>
                <h3 className="text-xl font-semibold text-[#111] mb-2">{step.title}</h3>
                <p className="text-[#6B7280]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* BENEFITS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111] mb-4">
              Мүмкіндіктер
            </h2>
            <p className="text-lg text-[#6B7280]">
              Бәрі бір платформада
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((item, i) => (
              <div 
                key={i} 
                className="bg-[#F5F6F7] rounded-2xl p-6 hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm">
                  <item.icon size={24} className="text-[#111]" />
                </div>
                <h3 className="text-lg font-semibold text-[#111] mb-2">{item.title}</h3>
                <p className="text-[#6B7280] text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FOR WHOM */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111] mb-4">
              Кімдерге арналған
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              "Рестораны", "Кафелер", "Бары", "Фастфуд", 
              "Кофехаус", "Food Truck", "Қонақ үй", "Столовая"
            ].map((item, i) => (
              <span 
                key={i} 
                className="px-6 py-3 bg-white rounded-full text-[#111] font-medium shadow-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ADMIN PREVIEW */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
            <div className="mb-12 lg:mb-0">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#111] mb-6">
                Бәрін бір жерден басқарыңыз
              </h2>
              <p className="text-lg text-[#6B7280] mb-8">
                Тапсырыстар, мәзір, аналитика — телефоннан да, компьютерден де.
              </p>
              <ul className="space-y-4">
                {[
                  "Нақты уақыттағы тапсырыстар",
                  "Сату статистикасы",
                  "Мәзірді жылдам өзгерту",
                  "Даяшыларға хабарландыру"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-[#111]">
                    <div className="w-5 h-5 bg-[#111] rounded-full flex items-center justify-center flex-shrink-0">
                      <Check size={12} className="text-white" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <img 
                src="/hero-dashboard.png" 
                alt="RESTOFLOW админ панелі" 
                className="rounded-2xl shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FAQ */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28">
        <div className="max-w-[700px] mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111] mb-4">
              Сұрақтар
            </h2>
          </div>

          <div className="space-y-4">
            {faqData.map((faq, i) => (
              <div 
                key={i} 
                className="bg-white rounded-2xl overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <span className="font-medium text-[#111]">{faq.q}</span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    openFaq === i ? 'bg-[#111] text-white' : 'bg-[#F5F6F7] text-[#6B7280]'
                  }`}>
                    {openFaq === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-[#6B7280]">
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
      <section className="py-20 sm:py-28 bg-[#111]">
        <div className="max-w-[800px] mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Бүгін бастаңыз
          </h2>
          <p className="text-lg text-[#9CA3AF] mb-8">
            Тегін тариф. Карта қажет емес. 10 минутта орнату.
          </p>
          <button
            onClick={handleLogin}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 bg-white text-[#111] font-semibold text-lg px-10 py-4 rounded-2xl hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            {loading ? "Жүктелуде..." : "Тегін бастау"}
            <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FOOTER */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <footer className="py-12 bg-white border-t border-gray-200">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="RESTOFLOW" className="h-6 opacity-60" />
              <span className="text-sm text-[#6B7280]">© 2026</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-[#6B7280]">
              <a href="/terms.html" className="hover:text-[#111] transition-colors">Ережелер</a>
              <a href="/privacy.html" className="hover:text-[#111] transition-colors">Құпиялық</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
