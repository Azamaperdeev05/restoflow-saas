import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useToast } from '../ui/Toast';
import { ButtonSpinner } from '../ui/EmptyState';
import { Store, Upload, Phone, Percent, Save, Image as ImageIcon } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, limit, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';
import { uploadProductImage } from '../../lib/storage';

interface RestaurantSettings {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  phone: string | null;
  service_fee: number;
}

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [settings, setSettings] = useState<RestaurantSettings>({
    id: '',
    name: '',
    slug: '',
    logoUrl: null,
    phone: null,
    service_fee: 10
  });

  // Fetch restaurant settings
  useEffect(() => {
    const fetchSettings = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
        const snap = await getDocs(q);

        if (!snap.empty) {
          const docRef = snap.docs[0];
          const data = docRef.data();
          setSettings({
            id: docRef.id,
            name: data.name || '',
            slug: data.slug || '',
            logoUrl: data.logoUrl || null,
            phone: data.phone || null,
            service_fee: data.serviceFee ?? 10
          });
        }
      } catch (err) {
        console.error('Error fetching settings:', err);
        toast.error('Баптауларды жүктеу мүмкін болмады');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user]);

  // Handle logo upload
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings.id) return;

    setUploading(true);
    try {
      const imageUrl = await uploadProductImage(file, settings.id);
      setSettings(prev => ({ ...prev, logoUrl: imageUrl }));
      toast.success('Логотип жүктелді');
    } catch (err) {
      console.error('Error uploading logo:', err);
      toast.error('Логотипті жүктеу мүмкін болмады');
    } finally {
      setUploading(false);
    }
  };

  // Save settings
  const handleSave = async () => {
    if (!settings.id) return;

    // Validate service fee
    if (settings.service_fee < 0 || settings.service_fee > 100) {
      toast.warning('Сервис алымы 0-100% аралығында болуы керек');
      return;
    }

    setSaving(true);
    try {
      await updateDoc(doc(db, 'restaurants', settings.id), {
        name: settings.name.trim(),
        logoUrl: settings.logoUrl,
        phone: settings.phone?.trim() || null,
        serviceFee: settings.service_fee,
        updatedAt: new Date().toISOString()
      });
      
      toast.success('Баптаулар сақталды');
    } catch (err) {
      console.error('Error saving settings:', err);
      toast.error('Баптауларды сақтау мүмкін болмады');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Баптаулар</h2>
        <p className="text-gray-500">Мейрамхана параметрлерін реттеңіз.</p>
      </div>

      {/* Settings Form */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-6" data-tour="settings-general">
        
        {/* Logo Section */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">Логотип</label>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="text-gray-400" size={32} />
              )}
            </div>
            <div className="flex-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <ButtonSpinner />
                    <span className="ml-2">Жүктелуде...</span>
                  </>
                ) : (
                  <>
                    <Upload size={16} className="mr-2" />
                    Сурет жүктеу
                  </>
                )}
              </Button>
              <p className="text-xs text-gray-500 mt-1">PNG, JPG. Макс 2MB</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200" />

        {/* Restaurant Name */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            <Store size={16} className="inline mr-2" />
            Мейрамхана атауы
          </label>
          <Input
            placeholder="Мысалы: Nomad Lounge"
            value={settings.name}
            onChange={(e) => setSettings(prev => ({ ...prev, name: e.target.value }))}
          />
          <p className="text-xs text-gray-500">
            Slug: <span className="font-mono bg-gray-100 px-1 rounded">{settings.slug}</span>
          </p>
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            <Phone size={16} className="inline mr-2" />
            Телефон нөмірі
          </label>
          <Input
            placeholder="+7 (___) ___-__-__"
            value={settings.phone || ''}
            onChange={(e) => setSettings(prev => ({ ...prev, phone: e.target.value }))}
          />
        </div>

        {/* Service Fee */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            <Percent size={16} className="inline mr-2" />
            Сервис алымы (%)
          </label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={settings.service_fee}
              onChange={(e) => setSettings(prev => ({ 
                ...prev, 
                service_fee: parseFloat(e.target.value) || 0 
              }))}
              className="w-32"
            />
            <span className="text-gray-500">%</span>
          </div>
          <p className="text-xs text-gray-500">
            Тапсырыс сомасына қосылатын сервис алымы. 0% болса — алым жоқ.
          </p>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200" />

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <ButtonSpinner />
                <span className="ml-2">Сақталуда...</span>
              </>
            ) : (
              <>
                <Save size={16} className="mr-2" />
                Сақтау
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Public Menu Link */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <p className="text-sm text-blue-800">
          <strong>Қоғамдық мәзір:</strong>{' '}
          <a 
            href={`/menu/${settings.slug}?table=1`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="underline hover:text-blue-600"
          >
            {window.location.origin}/menu/{settings.slug}
          </a>
        </p>
      </div>
    </div>
  );
};
