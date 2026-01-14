import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { SEO } from '../ui/SEO';
import { ArrowRight, Check } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════
// AWWWARDS-LEVEL CINEMATIC LANDING PAGE
// Inspired by: Linear, Stripe, Apple Keynote, Locomotive Scroll
// ═══════════════════════════════════════════════════════════════

export const LoginPage: React.FC = () => {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Trigger entrance animation
    setTimeout(() => setIsVisible(true), 100);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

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

  // Parallax transform values
  const parallaxX = mousePos.x * 20;
  const parallaxY = mousePos.y * 20;
  const parallaxRotateX = mousePos.y * 5;
  const parallaxRotateY = mousePos.x * -5;

  return (
    <div className="relative bg-[#FAF9F6] text-[#1a1a1a] overflow-x-hidden">
      <SEO 
        title="QR меню Қазақстан — Тегін онлайн мәзір | RESTOFLOW"
        description="Мейрамхана, кафе және барларға арналған тегін QR меню генераторы. 1 минутта онлайн мәзір жасаңыз."
      />
      
      {/* ═══════════════════ GRAIN OVERLAY ═══════════════════ */}
      <div 
        className="fixed inset-0 pointer-events-none z-50 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ═══════════════════ NAVBAR ═══════════════════ */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-700 ${
          scrollY > 50 ? 'bg-[#FAF9F6]/90 backdrop-blur-xl' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-12 h-20 flex items-center justify-between">
          <div 
            className={`transition-all duration-1000 delay-100 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
            }`}
          >
            <span className="text-xl font-semibold tracking-tight">RESTOFLOW</span>
          </div>
          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className={`group relative overflow-hidden bg-[#1a1a1a] text-white px-6 py-3 rounded-full text-sm font-medium transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-black/20 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
            }`}
            style={{ transitionDelay: '200ms' }}
          >
            <span className="relative z-10">{googleLoading ? "..." : "Бастау"}</span>
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </button>
        </div>
      </nav>

      {/* ═══════════════════ HERO SECTION ═══════════════════ */}
      <section 
        ref={heroRef}
        className="relative min-h-screen flex items-center pt-20"
      >
        {/* Background gradient orbs */}
        <div 
          className="absolute top-1/4 -right-32 w-[600px] h-[600px] bg-orange-200/30 rounded-full blur-[120px] pointer-events-none"
          style={{
            transform: `translate(${parallaxX * -0.5}px, ${parallaxY * -0.5}px)`,
          }}
        />
        <div 
          className="absolute bottom-0 -left-32 w-[500px] h-[500px] bg-amber-100/40 rounded-full blur-[100px] pointer-events-none"
          style={{
            transform: `translate(${parallaxX * 0.3}px, ${parallaxY * 0.3}px)`,
          }}
        />

        <div className="max-w-7xl mx-auto px-6 sm:px-12 py-20 w-full">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-0 items-center">
            {/* Left: Text Content */}
            <div className="relative z-10">
              {/* Eyebrow */}
              <div 
                className={`inline-flex items-center gap-2 mb-8 transition-all duration-1000 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: '300ms' }}
              >
                <span className="w-8 h-[1px] bg-orange-500" />
                <span className="text-sm font-medium text-orange-600 tracking-wide uppercase">
                  Қазақстан · 2026
                </span>
              </div>

              {/* Headline - Letter by letter feel */}
              <h1 className="text-[clamp(2.5rem,8vw,5.5rem)] font-semibold leading-[0.95] tracking-tight mb-8">
                {['Мәзірді', 'цифрлаңыз.'].map((word, i) => (
                  <span 
                    key={i}
                    className={`block transition-all duration-1000 ${
                      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                    }`}
                    style={{ transitionDelay: `${400 + i * 150}ms` }}
                  >
                    {word}
                  </span>
                ))}
                <span 
                  className={`block text-orange-500 transition-all duration-1000 ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                  }`}
                  style={{ transitionDelay: '700ms' }}
                >
                  Тегін.
                </span>
              </h1>

              {/* Subheadline */}
              <p 
                className={`text-lg sm:text-xl text-[#666] max-w-md mb-12 leading-relaxed transition-all duration-1000 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: '800ms' }}
              >
                QR меню жасаңыз. Клиенттер сканерлеп, тапсырыс береді. 
                Сіз басқарасыз. Барлығы бір панельден.
              </p>

              {/* CTA */}
              <div 
                className={`flex flex-wrap items-center gap-6 transition-all duration-1000 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: '900ms' }}
              >
                <button
                  onClick={handleGoogleLogin}
                  disabled={googleLoading}
                  className="group relative inline-flex items-center gap-3 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white font-medium text-lg px-8 py-4 rounded-full transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/20"
                >
                  <span>{googleLoading ? "Жүктелуде..." : "Тегін бастау"}</span>
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-300" />
                  
                  {/* Magnetic hover effect */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500/20 to-amber-500/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 -z-10" />
                </button>

                <span className="text-sm text-[#999]">
                  2 минут · Карта қажет емес
                </span>
              </div>

              {error && (
                <div className="mt-6 text-red-500 text-sm">{error}</div>
              )}
            </div>

            {/* Right: Floating Mockup */}
            <div 
              className={`relative flex justify-center lg:justify-end transition-all duration-1000 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
              }`}
              style={{ 
                transitionDelay: '600ms',
                transform: `perspective(1000px) rotateX(${parallaxRotateX}deg) rotateY(${parallaxRotateY}deg) translate(${parallaxX}px, ${parallaxY}px)`,
              }}
            >
              <div className="relative">
                {/* Main phone image */}
                <img 
                  src="/cinematic-phone.png" 
                  alt="RESTOFLOW QR Menu" 
                  className="w-72 sm:w-80 lg:w-[400px] drop-shadow-2xl"
                  loading="eager"
                />
                
                {/* Floating accent elements */}
                <div 
                  className="absolute -top-8 -right-8 w-24 h-24 bg-orange-500/10 rounded-3xl blur-sm"
                  style={{
                    transform: `translate(${parallaxX * 1.5}px, ${parallaxY * 1.5}px)`,
                  }}
                />
                <div 
                  className="absolute -bottom-12 -left-12 w-32 h-32 bg-amber-500/10 rounded-full blur-md"
                  style={{
                    transform: `translate(${parallaxX * -1.2}px, ${parallaxY * -1.2}px)`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div 
          className={`absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 transition-all duration-1000 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionDelay: '1200ms' }}
        >
          <span className="text-xs text-[#999] tracking-widest uppercase">Scroll</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-[#999] to-transparent" />
        </div>
      </section>

      {/* ═══════════════════ FEATURES SECTION ═══════════════════ */}
      <section className="relative py-32 sm:py-48">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          {/* Section header */}
          <div className="max-w-2xl mb-24">
            <span className="text-sm font-medium text-orange-600 tracking-wide uppercase mb-4 block">
              Мүмкіндіктер
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight tracking-tight">
              Бәрі өте
              <span className="text-[#999]"> қарапайым</span>
            </h2>
          </div>

          {/* Feature cards - Asymmetric grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[
              { 
                title: "QR генератор", 
                desc: "Әр үстелге жеке QR код. Автоматты түрде жасалады.",
                delay: 0
              },
              { 
                title: "Онлайн тапсырыс", 
                desc: "Клиенттер телефоннан тікелей заказ береді.",
                delay: 100
              },
              { 
                title: "Нақты уақыт", 
                desc: "Тапсырыстар бірден панельге түседі.",
                delay: 200
              },
              { 
                title: "Аналитика", 
                desc: "Не сатылатынын, қашан сатылатынын біліңіз.",
                delay: 300
              },
              { 
                title: "Даяшы шақыру", 
                desc: "Бір батырмамен — даяшы үстелге келеді.",
                delay: 400
              },
              { 
                title: "Мобайл-дайын", 
                desc: "Кез келген құрылғыдан әдемі көрінеді.",
                delay: 500
              }
            ].map((feature, i) => (
              <div 
                key={i}
                className="group relative bg-white/50 backdrop-blur-sm border border-[#e5e5e5] rounded-3xl p-8 hover:bg-white hover:shadow-2xl hover:shadow-black/5 transition-all duration-500 hover:-translate-y-2"
              >
                <div className="absolute top-6 right-6 w-3 h-3 rounded-full bg-orange-500/20 group-hover:bg-orange-500 transition-colors duration-500" />
                <h3 className="text-xl font-medium mb-3">{feature.title}</h3>
                <p className="text-[#666] leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ VISUAL SECTION ═══════════════════ */}
      <section className="relative py-32 bg-[#1a1a1a] text-white overflow-hidden">
        {/* Background QR art */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url('/cinematic-qr.png')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(60px)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-sm font-medium text-orange-400 tracking-wide uppercase mb-6 block">
                Толық бақылау
              </span>
              <h2 className="text-4xl sm:text-5xl font-semibold leading-tight tracking-tight mb-8">
                Бәрін бір 
                <span className="text-orange-400"> панельден</span>
              </h2>
              <p className="text-xl text-[#999] leading-relaxed mb-12">
                Тапсырыстар, мәзір, статистика — барлығы қолыңызда. 
                Телефоннан да, компьютерден де.
              </p>
              
              <ul className="space-y-4">
                {[
                  "Нақты уақыттағы тапсырыстар",
                  "Сату графиктері мен статистика",
                  "Мәзірді бірден өзгерту"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-[#ccc]">
                    <Check size={18} className="text-orange-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div 
              className="relative"
              style={{
                transform: `perspective(1000px) rotateX(${parallaxRotateX * 0.5}deg) rotateY(${parallaxRotateY * 0.5}deg)`,
              }}
            >
              <img 
                src="/cinematic-dashboard.png" 
                alt="RESTOFLOW Dashboard" 
                className="rounded-2xl shadow-2xl"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ AUDIENCE SECTION ═══════════════════ */}
      <section className="relative py-32 sm:py-48">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 text-center">
          <span className="text-sm font-medium text-orange-600 tracking-wide uppercase mb-6 block">
            Аудитория
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight tracking-tight mb-16">
            Кімдерге арналған?
          </h2>
          
          <div className="flex flex-wrap justify-center gap-4">
            {[
              "Рестораны", "Кафелер", "Бары", "Пиццериялар", 
              "Фастфуд", "Кофехаус", "Food Truck", "Қонақ үйлер"
            ].map((item, i) => (
              <span 
                key={i}
                className="group relative px-8 py-4 bg-white border border-[#e5e5e5] rounded-full text-lg font-medium hover:bg-[#1a1a1a] hover:text-white hover:border-[#1a1a1a] transition-all duration-500 cursor-default"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ RESTAURANT SCENE ═══════════════════ */}
      <section className="relative py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="relative rounded-[2rem] overflow-hidden">
            <img 
              src="/cinematic-restaurant.png" 
              alt="Restaurant using RESTOFLOW" 
              className="w-full h-[500px] sm:h-[600px] object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-12 left-12 right-12 text-white">
              <p className="text-2xl sm:text-3xl font-medium mb-4">
                "Клиенттер мәзірді телефонмен қарап, бірден тапсырыс береді"
              </p>
              <span className="text-[#999]">— Қазақстандағы 100+ мейрамхана</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ FINAL CTA ═══════════════════ */}
      <section className="relative py-32 sm:py-48 bg-[#1a1a1a] text-white">
        <div className="max-w-4xl mx-auto px-6 sm:px-12 text-center">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight tracking-tight mb-8">
            Бастауға дайынсыз ба?
          </h2>
          <p className="text-xl text-[#999] mb-12 max-w-xl mx-auto">
            Тегін тариф. Несие картасы қажет емес. 2 минутта іске қосылады.
          </p>
          
          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="group relative inline-flex items-center gap-4 bg-white text-[#1a1a1a] font-medium text-lg px-10 py-5 rounded-full transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-white/20"
          >
            <span>{googleLoading ? "Жүктелуде..." : "Тегін бастау"}</span>
            <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </div>
      </section>

      {/* ═══════════════════ FOOTER ═══════════════════ */}
      <footer className="py-12 bg-[#0f0f0f] text-[#666]">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-sm">© 2026 RESTOFLOW</span>
          <div className="flex gap-8 text-sm">
            <a href="/terms.html" className="hover:text-white transition-colors">Ережелер</a>
            <a href="/privacy.html" className="hover:text-white transition-colors">Құпиялық</a>
            <a href="https://instagram.com/restoflow.kz" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
