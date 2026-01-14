import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SEO } from '../ui/SEO';
import { Check, QrCode, ShoppingCart, Bell, BarChart3, Clock, Smartphone, ChevronDown, ChevronUp } from 'lucide-react';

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
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-amber-50">
      <SEO 
        title="QR меню Қазақстан — Тегін онлайн мәзір | RESTOFLOW"
        description="Мейрамхана, кафе және барларға арналған тегін QR меню генераторы. 1 минутта онлайн мәзір жасаңыз. Онлайн тапсырыс, даяшы шақыру және аналитика — RESTOFLOW."
      />
      
      {/* ═══════════════════ HERO SECTION ═══════════════════ */}
      <header className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
          <div className="text-center">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <img src="/logo.png" alt="RESTOFLOW Logo" className="h-12 sm:h-16 w-auto" />
            </div>
            
            {/* H1 - Primary SEO Keyword */}
            <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-4 leading-tight">
              QR меню Қазақстан
              <span className="block text-orange-500 mt-2">Тегін онлайн мәзір жасаңыз</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Мейрамхана, кафе және барларға арналған цифрлық мәзір. 
              1 минутта QR код жасап, клиенттерден онлайн тапсырыс қабылдаңыз.
            </p>

            {/* CTA Button */}
            <button 
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="inline-flex items-center justify-center gap-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-lg px-8 py-4 rounded-xl shadow-lg shadow-orange-200 transition-all hover:scale-105 disabled:opacity-50"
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
                  Тегін бастау — Google арқылы
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm max-w-md mx-auto">
                {error}
              </div>
            )}

            <p className="text-sm text-gray-500 mt-4">
              Несие картасы қажет емес • 2 минутта орнату • Тегін тариф бар
            </p>
          </div>
        </div>
      </header>

      {/* ═══════════════════ BENEFITS SECTION ═══════════════════ */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-12">
            Неге RESTOFLOW таңдайды?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: QrCode, title: "QR код генератор", desc: "Әрбір үстелге арналған бірегей QR кодтар. Клиенттер сканерлеп, бірден мәзірді көреді." },
              { icon: ShoppingCart, title: "Онлайн тапсырыс", desc: "Клиенттер мәзірден тікелей тапсырыс береді. Даяшы қателеспейді, уақыт үнемделеді." },
              { icon: Bell, title: "Даяшы шақыру", desc: "Бір батырмамен даяшыны шақыру. Клиенттер қолын көтеріп күтпейді." },
              { icon: BarChart3, title: "Сату аналитикасы", desc: "Қай тағам ең көп сатылады? Нақты статистика көріңіз." },
              { icon: Clock, title: "Жылдам орнату", desc: "Тіркелу, мәзір қосу, QR жасау — барлығы 5 минутта." },
              { icon: Smartphone, title: "Мобайл-дайын", desc: "Клиенттер кез келген телефоннан ыңғайлы қолданады." }
            ].map((item, i) => (
              <div key={i} className="text-center p-6 rounded-2xl hover:bg-orange-50 transition-colors">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-orange-100 text-orange-500 rounded-xl mb-4">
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
      <section className="py-16 sm:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-12">
            Қалай жұмыс істейді?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Тіркелу", desc: "Google аккаунтпен 1 рет басыңыз — дайын." },
              { step: "2", title: "Мәзір қосу", desc: "Тағамдар мен бағаларды енгізіңіз." },
              { step: "3", title: "QR жасау", desc: "Үстелдерге арналған QR кодтарды басып шығарыңыз." }
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-500 text-white font-bold text-xl rounded-full mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ FOR WHOM ═══════════════════ */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">
            Кімдерге арналған?
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            {["🍽️ Рестораны", "☕ Кафелер", "🍺 Бары", "🍕 Пиццериялар", "🥡 Фастфуд", "🚚 Food Truck"].map((item, i) => (
              <span key={i} className="inline-flex items-center px-5 py-3 bg-gray-100 rounded-full text-gray-800 font-medium">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ WHAT IS QR MENU (SEO CONTENT) ═══════════════════ */}
      <section className="py-16 sm:py-20 bg-orange-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
            QR меню дегеніміз не?
          </h2>
          <div className="prose prose-lg text-gray-700">
            <p>
              <strong>QR меню</strong> (немесе <em>электронды мәзір</em>) — бұл қағаз мәзірдің заманауи баламасы. 
              Клиент үстелдегі QR кодты телефонмен сканерлеп, мәзірді бірден көреді.
            </p>
            <p>
              Қазақстандағы мейрамханалар үшін QR мәзірдің артықшылықтары:
            </p>
            <ul>
              <li><Check className="inline w-5 h-5 text-green-500" /> Қағаз шығыны жоқ — баға өзгерткенде қайта басып шығармайсыз</li>
              <li><Check className="inline w-5 h-5 text-green-500" /> Гигиена — клиенттер жалпы мәзірге тимейді</li>
              <li><Check className="inline w-5 h-5 text-green-500" /> Жылдамдық — даяшы мәзір алып келуді күтпейді</li>
              <li><Check className="inline w-5 h-5 text-green-500" /> Аналитика — қай тағам танымал екенін білесіз</li>
            </ul>
            <p>
              RESTOFLOW — Қазақстан нарығына арнайы бейімделген QR меню платформасы. 
              Қазақ, орыс тілдерінде, жергілікті қолдаумен.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════ FAQ SECTION (Schema.org) ═══════════════════ */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">
            Жиі қойылатын сұрақтар
          </h2>
          
          <div className="space-y-4">
            {faqData.map((faq, i) => (
              <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <span className="font-semibold text-gray-900">{faq.q}</span>
                  {openFaq === i ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                {openFaq === i && (
                  <div className="p-5 bg-white text-gray-700">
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

      {/* ═══════════════════ FOOTER CTA ═══════════════════ */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-orange-500 to-orange-600 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Бүгін өз мәзіріңізді жасаңыз
          </h2>
          <p className="text-orange-100 mb-8 text-lg">
            Тегін тариф, несие картасы қажет емес, 2 минутта орнату
          </p>
          <button 
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="inline-flex items-center justify-center gap-3 bg-white text-orange-600 font-semibold text-lg px-8 py-4 rounded-xl shadow-lg transition-all hover:scale-105 disabled:opacity-50"
          >
            {googleLoading ? "Жүктелуде..." : "Тегін бастау"}
          </button>
        </div>
      </section>

      {/* ═══════════════════ FOOTER ═══════════════════ */}
      <footer className="py-8 bg-gray-900 text-gray-400 text-center text-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="mb-2">© 2026 RESTOFLOW — Қазақстандағы QR меню платформасы</p>
          <div className="flex justify-center gap-4">
            <a href="/terms.html" className="hover:text-white transition-colors">Қызмет ережелері</a>
            <a href="/privacy.html" className="hover:text-white transition-colors">Құпиялық саясаты</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
