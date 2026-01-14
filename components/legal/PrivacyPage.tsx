import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Eye, Lock, Database, UserCheck, Trash2, Mail } from 'lucide-react';
import { SEO } from '../ui/SEO';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <SEO 
        title="Құпиялық саясаты | RESTOFLOW"
        description="RESTOFLOW платформасының құпиялық саясаты және жеке деректерді қорғау ережелері."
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl shadow-lg shadow-purple-200/50 mb-6">
            <Shield className="text-white" size={32} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Құпиялық саясаты
          </h1>
          <p className="text-gray-500">
            Соңғы жаңарту: 15 қаңтар 2026 жыл
          </p>
        </div>

        {/* Intro Card */}
        <div className="bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-100 rounded-2xl p-6 mb-8">
          <p className="text-purple-800 leading-relaxed">
            RESTOFLOW сіздің жеке деректеріңіздің қауіпсіздігін жоғары бағалайды. 
            Бұл құпиялық саясаты біздің деректерді қалай жинайтынымызды, 
            пайдаланатынымызды және қорғайтынымызды түсіндіреді.
          </p>
        </div>

        {/* Privacy Content */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          
          {/* Section 1 */}
          <section className="p-6 sm:p-8 border-b border-gray-100">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center">
                <Database size={22} className="text-blue-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Жиналатын деректер</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-4">
                  <p>Біз келесі ақпаратты жинаймыз:</p>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="bg-blue-50 rounded-xl p-4">
                      <h4 className="font-medium text-blue-800 mb-2">👤 Мейрамхана иесі</h4>
                      <ul className="text-sm text-blue-700 space-y-1">
                        <li>• Google аккаунт ақпараты</li>
                        <li>• Email мекенжайы</li>
                        <li>• Мейрамхана атауы</li>
                        <li>• Телефон нөмірі (егер берілсе)</li>
                      </ul>
                    </div>
                    <div className="bg-green-50 rounded-xl p-4">
                      <h4 className="font-medium text-green-800 mb-2">🍽️ Қонақтар</h4>
                      <ul className="text-sm text-green-700 space-y-1">
                        <li>• Тапсырыс ақпараты</li>
                        <li>• Үстел нөмірі</li>
                        <li>• Браузер типі</li>
                        <li>• Session ID (anonim)</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="p-6 sm:p-8 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl flex items-center justify-center">
                <Eye size={22} className="text-amber-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Деректерді пайдалану</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>Жиналған деректер келесі мақсаттарда қолданылады:</p>
                  <div className="space-y-3 mt-4">
                    {[
                      { icon: '🔐', title: 'Аутентификация', desc: 'Жүйеге кіру және аккаунт қауіпсіздігі' },
                      { icon: '📊', title: 'Аналитика', desc: 'Сатылым статистикасы және есептер' },
                      { icon: '🍔', title: 'Қызмет көрсету', desc: 'Тапсырыстарды өңдеу және дайындау' },
                      { icon: '📧', title: 'Байланыс', desc: 'Маңызды хабарламалар жіберу' },
                      { icon: '🛠️', title: 'Жақсарту', desc: 'Платформа сапасын арттыру' }
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-3 bg-white rounded-lg p-3 border border-gray-100">
                        <span className="text-xl">{item.icon}</span>
                        <div>
                          <h4 className="font-medium text-gray-900">{item.title}</h4>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="p-6 sm:p-8 border-b border-gray-100">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center">
                <Lock size={22} className="text-green-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Деректерді қорғау</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>Біз деректеріңізді қорғау үшін келесі шараларды қолданамыз:</p>
                  
                  <div className="grid gap-3 mt-4">
                    {[
                      { label: 'SSL/TLS шифрлау', color: 'bg-green-100 text-green-700 border-green-200' },
                      { label: 'PostgreSQL Row Level Security', color: 'bg-blue-100 text-blue-700 border-blue-200' },
                      { label: 'Supabase қауіпсіз инфрақұрылым', color: 'bg-purple-100 text-purple-700 border-purple-200' },
                      { label: 'Google OAuth 2.0 аутентификация', color: 'bg-red-100 text-red-700 border-red-200' },
                      { label: 'Тұрақты резервтік көшірме', color: 'bg-amber-100 text-amber-700 border-amber-200' }
                    ].map((item, i) => (
                      <div key={i} className={`${item.color} px-4 py-2 rounded-lg text-sm font-medium border flex items-center gap-2`}>
                        <Lock size={14} />
                        {item.label}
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
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-rose-100 to-pink-100 rounded-xl flex items-center justify-center">
                <UserCheck size={22} className="text-rose-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Үшінші тараптар</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>Біз деректерді келесі сенімді серіктестермен бөлісеміз:</p>
                  
                  <div className="space-y-3 mt-4">
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">G</div>
                        <span className="font-semibold text-gray-900">Google</span>
                      </div>
                      <p className="text-sm text-gray-500">OAuth аутентификация үшін</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">S</div>
                        <span className="font-semibold text-gray-900">Supabase</span>
                      </div>
                      <p className="text-sm text-gray-500">Деректер базасы және файлдарды сақтау</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg flex items-center justify-center text-white font-bold text-xs">V</div>
                        <span className="font-semibold text-gray-900">Vercel</span>
                      </div>
                      <p className="text-sm text-gray-500">Веб-хостинг және CDN</p>
                    </div>
                  </div>
                  
                  <p className="text-sm bg-rose-50 text-rose-700 p-3 rounded-lg mt-4">
                    ⚠️ Біз сіздің деректеріңізді жарнамалық мақсатта сатпаймыз және 
                    үшінші тараптарға бермейміз.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section className="p-6 sm:p-8 border-b border-gray-100">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-violet-100 to-purple-100 rounded-xl flex items-center justify-center">
                <Trash2 size={22} className="text-violet-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Сіздің құқықтарыңыз</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>Сіз келесі құқықтарға иесіз:</p>
                  
                  <ul className="space-y-2 mt-4">
                    {[
                      'Өз деректеріңізге қол жеткізу',
                      'Деректерді түзету немесе жаңарту',
                      'Аккаунтты және барлық деректерді өшіру',
                      'Деректерді экспорттау (JSON форматында)',
                      'Құпиялық саясатының өзгеруі туралы хабарлама алу'
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 bg-violet-50 text-violet-700 px-4 py-2 rounded-lg">
                        <div className="w-5 h-5 bg-violet-200 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-violet-600 text-xs">✓</span>
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Section 6 */}
          <section className="p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-xl flex items-center justify-center">
                <Mail size={22} className="text-cyan-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Байланыс</h2>
                <div className="prose prose-gray max-w-none text-gray-600 space-y-3">
                  <p>
                    Құпиялық саясаты бойынша сұрақтарыңыз болса немесе 
                    деректеріңізді өшіргіңіз келсе, бізге хабарласыңыз:
                  </p>
                  <div className="flex flex-wrap gap-3 mt-4">
                    <a 
                      href="mailto:privacy@restoflow.kz" 
                      className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                    >
                      <Mail size={16} />
                      privacy@restoflow.kz
                    </a>
                    <a 
                      href="https://wa.me/77471112233" 
                      className="inline-flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                    >
                      💬 WhatsApp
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
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg shadow-purple-200/50 transition-all hover:scale-[1.02]"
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
