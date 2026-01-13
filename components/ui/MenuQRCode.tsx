import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Button } from './Button';
import { Download, Copy, Check, QrCode as QrIcon } from 'lucide-react';

interface MenuQRCodeProps {
  slug: string;
  tableNumber?: string;
  size?: number;
  showActions?: boolean;
}

export const MenuQRCode: React.FC<MenuQRCodeProps> = ({ 
  slug, 
  tableNumber = '1',
  size = 200,
  showActions = true 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [menuUrl, setMenuUrl] = useState('');

  useEffect(() => {
    const url = `${window.location.origin}/menu/${slug}?table=${tableNumber}`;
    setMenuUrl(url);

    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: size,
        margin: 2,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        }
      }, (error) => {
        if (error) console.error('QR generation error:', error);
      });
    }
  }, [slug, tableNumber, size]);

  const handleDownload = () => {
    if (!canvasRef.current) return;

    const link = document.createElement('a');
    link.download = `menu-qr-table-${tableNumber}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
      // Fallback for older browsers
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

  return (
    <div className="flex flex-col items-center">
      {/* QR Code Canvas */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <canvas ref={canvasRef} />
      </div>

      {/* Table Number Badge */}
      <div className="mt-3 px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
        Үстел №{tableNumber}
      </div>

      {/* URL Preview */}
      <p className="mt-2 text-xs text-gray-400 text-center break-all max-w-[250px]">
        {menuUrl}
      </p>

      {/* Action Buttons */}
      {showActions && (
        <div className="flex gap-2 mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="text-sm"
          >
            {copied ? (
              <>
                <Check size={14} className="mr-1.5 text-green-500" />
                Көшірілді
              </>
            ) : (
              <>
                <Copy size={14} className="mr-1.5" />
                Сілтемені көшіру
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="text-sm"
          >
            <Download size={14} className="mr-1.5" />
            PNG жүктеу
          </Button>
        </div>
      )}
    </div>
  );
};

/**
 * Multi-table QR generator component
 */
interface MultiTableQRProps {
  slug: string;
  tableCount?: number;
}

export const MultiTableQRGenerator: React.FC<MultiTableQRProps> = ({
  slug,
  tableCount = 10
}) => {
  const [selectedTable, setSelectedTable] = useState('1');

  return (
    <div className="space-y-4">
      {/* Table Selector */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">Үстел нөмірі:</label>
        <select
          value={selectedTable}
          onChange={(e) => setSelectedTable(e.target.value)}
          className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {Array.from({ length: tableCount }, (_, i) => i + 1).map(num => (
            <option key={num} value={num}>{num}</option>
          ))}
        </select>
      </div>

      {/* QR Code */}
      <MenuQRCode slug={slug} tableNumber={selectedTable} />
    </div>
  );
};
