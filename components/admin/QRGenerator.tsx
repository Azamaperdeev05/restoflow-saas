import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Copy, Check, Printer, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { useRestaurant } from '../../hooks/useRestaurant';

interface QRGeneratorProps {
  slug: string;
  maxTables?: number;
}

export const QRGenerator: React.FC<QRGeneratorProps> = ({ 
  slug, 
  maxTables = 20 
}) => {
  const { restaurant } = useRestaurant();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedTable, setSelectedTable] = useState(1);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const menuUrl = `${window.location.origin}/menu/${slug}?table=${selectedTable}`;

  // Generate QR Code
  useEffect(() => {
    if (canvasRef.current && slug) {
      QRCode.toCanvas(canvasRef.current, menuUrl, {
        width: 280,
        margin: 3,
        color: {
          dark: '#0f172a',  // Slate-900 for maximum contrast
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H' // High error correction for logo overlay
      }, (error) => {
        if (error) console.error('QR generation error:', error);
      });
    }
  }, [slug, selectedTable, menuUrl]);

  // Actions
  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${restaurant?.name || 'menu'}-table-${selectedTable}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = menuUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Table navigation
  const decrementTable = () => setSelectedTable(prev => Math.max(1, prev - 1));
  const incrementTable = () => setSelectedTable(prev => Math.min(maxTables, prev + 1));

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gradient-to-b from-slate-50 via-white to-orange-50/30">
      {/* ═══════════════════ HEADER ═══════════════════ */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-4">
        <div className="text-center mb-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            QR код генераторы
          </h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">
            Үстелдерге арналған QR кодтарды жасап, басып шығарыңыз
          </p>
        </div>
      </div>

      {/* ═══════════════════ MAIN CONTENT ═══════════════════ */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-32 lg:pb-12">
        <div className="lg:grid lg:grid-cols-5 lg:gap-8 lg:items-start">
          
          {/* ═══════════ LEFT: CONTROLS (Desktop) ═══════════ */}
          <div className="hidden lg:block lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-6" data-tour="qr-design">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Үстелді таңдау
              </h2>
              
              {/* Grid Selector */}
              <div className="grid grid-cols-5 gap-2 mb-6">
                {Array.from({ length: maxTables }, (_, i) => i + 1).map(num => (
                  <button
                    key={num}
                    onClick={() => setSelectedTable(num)}
                    className={`
                      h-11 rounded-lg font-medium text-sm transition-all
                      ${selectedTable === num 
                        ? 'bg-orange-500 text-white shadow-md shadow-orange-200 scale-105' 
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-100'
                      }
                    `}
                  >
                    {num}
                  </button>
                ))}
              </div>

              {/* Custom Input */}
              <div className="mb-6">
                <label className="text-sm text-gray-500 mb-2 block">
                  Немесе нөмірді енгізіңіз:
                </label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <hr className="my-6 border-gray-100" />

              {/* Desktop Actions */}
              <div className="space-y-3">
                <button
                  onClick={handleDownload}
                  className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3.5 px-4 rounded-xl shadow-sm transition-all hover:shadow-md"
                >
                  {downloaded ? (
                    <>
                      <Check size={20} />
                      Жүктелді!
                    </>
                  ) : (
                    <>
                      <Download size={20} />
                      PNG жүктеу
                    </>
                  )}
                </button>

                <button
                  onClick={handleCopy}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3.5 px-4 rounded-xl border border-gray-200 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={18} className="text-green-500" />
                      Көшірілді!
                    </>
                  ) : (
                    <>
                      <Copy size={18} />
                      Сілтемені көшіру
                    </>
                  )}
                </button>

                <button
                  onClick={handlePrint}
                  data-tour="qr-print"
                  className="w-full flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  <Printer size={18} />
                  Басып шығару
                </button>
              </div>
            </div>
          </div>

          {/* ═══════════ RIGHT: QR PREVIEW ═══════════ */}
          <div className="lg:col-span-3">
            {/* QR Frame Card */}
            <div className="print-area bg-white rounded-3xl border border-gray-100 shadow-lg shadow-gray-100/50 p-6 sm:p-8 print:shadow-none print:border-2 print:border-gray-900">
              
              {/* Restaurant Badge */}
              {restaurant?.name && (
                <div className="flex items-center justify-center gap-2 mb-6">
                  {restaurant.logoUrl ? (
                    <img 
                      src={restaurant.logoUrl} 
                      alt={restaurant.name} 
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                      {restaurant.name.charAt(0)}
                    </div>
                  )}
                  <span className="font-semibold text-gray-900">{restaurant.name}</span>
                </div>
              )}

              {/* QR Code Container */}
              <div className="flex justify-center">
                <div className="relative bg-white p-4 rounded-2xl border-2 border-dashed border-gray-200 print:border-solid print:border-gray-400">
                  <canvas 
                    ref={canvasRef} 
                    className="block"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  
                  {/* Center Logo Overlay (optional) */}
                  {restaurant?.logoUrl && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 print:hidden">
                      <img 
                        src={restaurant.logoUrl} 
                        alt="" 
                        className="w-8 h-8 object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Table Badge */}
              <div className="flex justify-center mt-6">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-full shadow-lg">
                  <span className="text-slate-400 text-sm">Үстел</span>
                  <span className="text-xl font-bold">#{selectedTable}</span>
                </div>
              </div>

              {/* URL Preview */}
              <p className="text-center mt-4 text-xs text-gray-400 break-all px-4 print:text-sm print:text-gray-600">
                {menuUrl}
              </p>

              {/* Scan Instruction (Print only) */}
              <p className="hidden print:block text-center mt-4 text-sm text-gray-600 font-medium">
                📱 Тапсырыс беру үшін сканерлеңіз
              </p>
            </div>

            {/* ═══════════ MOBILE: TABLE STEPPER ═══════════ */}
            <div className="lg:hidden mt-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <label className="text-sm text-gray-500 text-center block mb-3">
                  Үстел нөмірін таңдаңыз
                </label>
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={decrementTable}
                    disabled={selectedTable <= 1}
                    className="w-14 h-14 flex items-center justify-center bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <Minus size={24} className="text-gray-700" />
                  </button>
                  
                  <div className="w-24 text-center">
                    <input
                      type="number"
                      min={1}
                      value={selectedTable}
                      onChange={(e) => setSelectedTable(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full text-center text-3xl font-bold text-gray-900 bg-transparent border-none outline-none"
                    />
                  </div>
                  
                  <button
                    onClick={incrementTable}
                    className="w-14 h-14 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    <Plus size={24} className="text-gray-700" />
                  </button>
                </div>

                {/* Quick Select Pills */}
                <div className="flex justify-center gap-2 mt-4 flex-wrap">
                  {[1, 2, 3, 4, 5, 10].map(num => (
                    <button
                      key={num}
                      onClick={() => setSelectedTable(num)}
                      className={`
                        px-4 py-2 rounded-full text-sm font-medium transition-all
                        ${selectedTable === num 
                          ? 'bg-orange-500 text-white' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }
                      `}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════ MOBILE: STICKY ACTIONS ═══════════════════ */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 pb-6 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="max-w-lg mx-auto space-y-3">
          <button
            onClick={handleDownload}
            className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-4 px-4 rounded-xl shadow-sm transition-all"
          >
            {downloaded ? (
              <>
                <Check size={20} />
                Жүктелді!
              </>
            ) : (
              <>
                <Download size={20} />
                PNG жүктеу
              </>
            )}
          </button>

          <div className="flex gap-3">
            <button
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3.5 px-4 rounded-xl transition-colors"
            >
              {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
              {copied ? 'Көшірілді' : 'Көшіру'}
            </button>

            <button
              onClick={handlePrint}
              data-tour="qr-print"
              className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3.5 px-4 rounded-xl transition-colors"
            >
              <Printer size={18} />
              Басып шығару
            </button>
          </div>
        </div>
      </div>

      {/* ═══════════════════ PRINT STYLES ═══════════════════ */}
      <style>{`
        @media print {
          /* Hide everything first */
          body > *:not(.print-container) {
            display: none !important;
          }
          
          /* Reset visibility for print area */
          .print-area,
          .print-area * {
            visibility: visible !important;
          }
          
          /* Hide non-essential elements */
          nav, aside, header, footer,
          button:not(.print-ignore),
          .lg\\:hidden,
          .fixed,
          .sticky {
            display: none !important;
          }
          
          /* Show the main content */
          .print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 20mm !important;
            background: white !important;
          }
          
          /* QR code styling */
          canvas {
            display: block !important;
            margin: 0 auto !important;
            max-width: 250px !important;
          }
          
          @page {
            margin: 15mm;
            size: A4;
          }
        }
      `}</style>
    </div>
  );
};

export default QRGenerator;
