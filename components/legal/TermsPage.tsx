import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Shield, AlertTriangle, Gavel, Mail } from 'lucide-react';
import { SEO } from '../ui/SEO';

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30">
      <SEO 
        title="Қызмет көрсету ережелері | RESTOFLOW"
        description="RESTOFLOW платформасының қызмет көрсету ережелері мен шарттары."
      />
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link 
            to="/login" 
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Артқа</span>
          </Link>
          <Link to="/login">
            <img src="/logo.png" alt="RESTOFLOW" className="h-7" />
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl shadow-lg shadow-orange-200/50 mb-6">
            <FileText className="text-white" size={32} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Қызмет көрсету ережелері
          </h1>
          <p className="text-gray-500">
            Соңғы жаңарту: 15 қаңтар 2026 жыл
          </p>
        </div>

        {/* Terms Content */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          
          {/* Section 1 */}
          <section className="p-6 sm:p-8 border-b border-gray-100">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                <span className="text-amber-600 font-bold">1</span>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Жалпы ережелер</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>
                    RESTOFLOW — мейрамханалар, кафелер және басқа тамақтану орындары үшін 
                    QR мәзір және тапсырыс жүйесін ұсынатын онлайн платформа.
                  </p>
                  <p>
                    Осы ережелер («Келісім») RESTOFLOW платформасы арқылы ұсынылатын 
                    қызметтерді пайдалану шарттарын белгілейді.
                  </p>
                  <p>
                    Платформаға тіркелу немесе қызметтерді пайдалану арқылы сіз осы 
                    ережелермен келісесіз.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="p-6 sm:p-8 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <span className="text-purple-600 font-bold">2</span>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Тіркелу және аккаунт</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <ul className="list-disc list-inside space-y-2">
                    <li>Тіркелу үшін Google аккаунты қажет</li>
                    <li>Сіз өз аккаунтыңыздың қауіпсіздігіне жауаптысыз</li>
                    <li>Бір мейрамханаға бір аккаунт рұқсат етіледі</li>
                    <li>Жалған ақпарат беру аккаунттың бұғатталуына әкелуі мүмкін</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="p-6 sm:p-8 border-b border-gray-100">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-green-600 font-bold">3</span>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Қызметтер</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>RESTOFLOW келесі қызметтерді ұсынады:</p>
                  <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    {[
                      'QR код генерациясы',
                      'Онлайн мәзір жасау',
                      'Тапсырыс қабылдау',
                      'Даяшы шақыру жүйесі',
                      'Аналитика панелі',
                      'Нақты уақыттағы хабарландыру'
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-2 rounded-lg text-sm">
                        <Shield size={14} />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section className="p-6 sm:p-8 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-blue-600 font-bold">4</span>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Тарифтер мен төлем</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-4">
                    <p className="font-medium text-orange-800 mb-2">🎁 Тегін тариф</p>
                    <ul className="text-orange-700 text-sm space-y-1">
                      <li>• 50 тағамға дейін</li>
                      <li>• Шексіз QR сканерлеу</li>
                      <li>• Даяшы шақыру</li>
                      <li>• Негізгі аналитика</li>
                    </ul>
                  </div>
                  <p className="text-sm">
                    Ақылы тарифтер болашақта қосылуы мүмкін. Өзгерістер туралы 
                    пайдаланушыларға алдын ала хабарланады.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section className="p-6 sm:p-8 border-b border-gray-100">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
                <AlertTriangle size={18} className="text-rose-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Шектеулер</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>Келесі әрекеттер тыйым салынған:</p>
                  <ul className="list-disc list-inside space-y-2 bg-rose-50 text-rose-700 p-4 rounded-xl">
                    <li>Заңсыз мазмұн орналастыру</li>
                    <li>Басқа пайдаланушылардың деректерін ұрлау</li>
                    <li>Платформаға зиян келтіретін әрекеттер</li>
                    <li>Жалған тапсырыстар жасау</li>
                    <li>Спам немесе жарнама тарату</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Section 6 */}
          <section className="p-6 sm:p-8 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                <Gavel size={18} className="text-indigo-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Жауапкершілік</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>
                    RESTOFLOW платформасы «сол қалпында» ұсынылады. Біз қызметтің 
                    үздіксіз жұмыс істеуіне кепілдік бермейміз.
                  </p>
                  <p>
                    Мәзірдегі ақпараттың дұрыстығына мейрамхана иесі жауапты.
                  </p>
                  <p>
                    Техникалық ақаулар немесе деректердің жоғалуы үшін RESTOFLOW 
                    жауапкершілік көтермейді.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 7 */}
          <section className="p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-cyan-100 rounded-xl flex items-center justify-center">
                <Mail size={18} className="text-cyan-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Байланыс</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>Сұрақтарыңыз болса, бізге хабарласыңыз:</p>
                  <div className="flex flex-wrap gap-3 mt-4">
                    <a 
                      href="mailto:support@restoflow.kz" 
                      className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                      <Mail size={16} />
                      support@restoflow.kz
                    </a>
                    <a 
                      href="https://wa.me/77471112233" 
                      className="inline-flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg shadow-orange-200/50 transition-all hover:scale-[1.02]"
          >
            Платформаға кіру
            <ArrowLeft size={18} className="rotate-180" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-100 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-sm text-gray-500">
          <p>© 2026 RESTOFLOW — Қазақстандағы QR меню платформасы</p>
        </div>
      </footer>
    </div>
  );
};
