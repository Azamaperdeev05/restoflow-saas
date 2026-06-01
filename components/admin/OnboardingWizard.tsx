import React, { useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, addDoc, query, where, getDocs, limit, setDoc, doc } from 'firebase/firestore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { MenuQRCode } from '../ui/MenuQRCode';
import { 
  ChefHat, 
  Store, 
  FolderPlus, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Plus,
  X,
  QrCode,
  ExternalLink
} from 'lucide-react';

interface OnboardingWizardProps {
  userId: string;
  onComplete: () => void;
}

interface RestaurantData {
  name: string;
  city: string;
  phone: string;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ userId, onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Restaurant Data
  const [restaurantData, setRestaurantData] = useState<RestaurantData>({
    name: '',
    city: '',
    phone: ''
  });
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantSlug, setRestaurantSlug] = useState<string | null>(null);

  // Step 2: Categories
  const [categories, setCategories] = useState<string[]>(['']);
  const [categoriesCreated, setCategoriesCreated] = useState(false);

  // Step 1: Create Restaurant
  const handleCreateRestaurant = async () => {
    if (!restaurantData.name.trim()) {
      setError('Мейрамхана атын енгізіңіз');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Generate slug on client side
      const slug = restaurantData.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substring(2, 8);

      // 2. Insert restaurant document
      const docRef = await addDoc(collection(db, 'restaurants'), {
        ownerId: userId,
        name: restaurantData.name.trim(),
        slug: slug,
        logoUrl: null,
        phone: restaurantData.phone?.trim() || null,
        serviceFee: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      // 3. Lookup or fallback Plan ID where code is 'free'
      let freePlanId = 'free';
      const plansQuery = query(collection(db, 'subscription_plans'), where('code', '==', 'free'), limit(1));
      const plansSnap = await getDocs(plansQuery);
      if (!plansSnap.empty) {
        freePlanId = plansSnap.docs[0].id;
      }

      // 4. Assign the 'free' plan subscription to /subscriptions/{restaurantId}
      await setDoc(doc(db, 'subscriptions', docRef.id), {
        planId: freePlanId,
        status: 'active',
        trialEndsAt: null,
        currentPeriodEnd: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      setRestaurantId(docRef.id);
      setRestaurantSlug(slug);
      setStep(2);
    } catch (err: any) {
      console.error('Error creating restaurant:', err);
      setError(err.message || 'Мейрамхана құру мүмкін болмады');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Create Categories
  const handleCreateCategories = async () => {
    const validCategories = categories.filter(c => c.trim());
    
    if (validCategories.length === 0) {
      setError('Кемінде 1 санат қосыңыз');
      return;
    }

    if (!restaurantId) {
      setError('Мейрамхана табылмады');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const promises = validCategories.map(name => 
        addDoc(collection(db, 'restaurants', restaurantId, 'categories'), {
          name: name.trim(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      );

      await Promise.all(promises);

      setCategoriesCreated(true);
      setStep(3);
    } catch (err: any) {
      console.error('Error creating categories:', err);
      setError(err.message || 'Санаттарды құру мүмкін болмады');
    } finally {
      setLoading(false);
    }
  };

  const addCategoryField = () => {
    if (categories.length < 10) {
      setCategories([...categories, '']);
    }
  };

  const removeCategoryField = (index: number) => {
    if (categories.length > 1) {
      setCategories(categories.filter((_, i) => i !== index));
    }
  };

  const updateCategory = (index: number, value: string) => {
    const updated = [...categories];
    updated[index] = value;
    setCategories(updated);
  };

  const getMenuUrl = () => {
    if (!restaurantSlug) return `${window.location.origin}/menu`;
    return `${window.location.origin}/menu/${restaurantSlug}?table=1`;
  };

  // Render Steps
  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Store className="text-primary" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Мейрамхана туралы</h2>
        <p className="text-gray-500 mt-2">Негізгі ақпаратты енгізіңіз</p>
      </div>

      <div className="space-y-4">
        <Input
          label="Мейрамхана атауы *"
          placeholder="Мысалы: Nomad Lounge"
          value={restaurantData.name}
          onChange={(e) => setRestaurantData({ ...restaurantData, name: e.target.value })}
        />

        <Input
          label="Қала (міндетті емес)"
          placeholder="Мысалы: Алматы"
          value={restaurantData.city}
          onChange={(e) => setRestaurantData({ ...restaurantData, city: e.target.value })}
        />

        <Input
          label="Телефон (міндетті емес)"
          placeholder="+7 (___) ___-__-__"
          value={restaurantData.phone}
          onChange={(e) => setRestaurantData({ ...restaurantData, phone: e.target.value })}
        />
      </div>

      <Button 
        className="w-full h-12" 
        onClick={handleCreateRestaurant}
        disabled={loading || !restaurantData.name.trim()}
      >
        {loading ? 'Құрылуда...' : (
          <>
            Жалғастыру <ArrowRight size={18} className="ml-2" />
          </>
        )}
      </Button>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <FolderPlus className="text-primary" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Мәзір санаттары</h2>
        <p className="text-gray-500 mt-2">Тағам санаттарын қосыңыз</p>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto">
        {categories.map((cat, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              placeholder={`Санат ${index + 1} (мыс: Бургерлер)`}
              value={cat}
              onChange={(e) => updateCategory(index, e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            />
            {categories.length > 1 && (
              <button
                onClick={() => removeCategoryField(index)}
                className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors min-w-[44px] min-h-[44px]"
              >
                <X size={18} />
              </button>
            )}
          </div>
        ))}
      </div>

      {categories.length < 10 && (
        <button
          onClick={addCategoryField}
          className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2 min-h-[44px]"
        >
          <Plus size={18} /> Санат қосу
        </button>
      )}

      <div className="flex gap-3">
        <Button 
          variant="outline" 
          className="flex-1 h-12" 
          onClick={() => setStep(1)}
        >
          <ArrowLeft size={18} className="mr-2" /> Артқа
        </Button>
        <Button 
          className="flex-1 h-12" 
          onClick={handleCreateCategories}
          disabled={loading}
        >
          {loading ? 'Сақталуда...' : (
            <>
              Жалғастыру <ArrowRight size={18} className="ml-2" />
            </>
          )}
        </Button>
      </div>

      <button
        onClick={() => setStep(3)}
        className="w-full text-center text-gray-400 text-sm hover:text-gray-600 min-h-[44px]"
      >
        Өткізіп жіберу
      </button>
    </div>
  );

  const renderStep3 = () => (
    <div className="flex flex-col h-full">
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto space-y-5 pb-4">
        {/* Success header */}
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Құттықтаймыз!</h2>
          <p className="text-gray-500 mt-1">Мейрамханаңыз дайын</p>
        </div>

        {/* Restaurant Info Card */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-orange-600 rounded-lg flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
              {restaurantData.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 truncate">{restaurantData.name}</h3>
              {restaurantData.city && (
                <p className="text-sm text-gray-500">{restaurantData.city}</p>
              )}
            </div>
          </div>

          {categoriesCreated && categories.filter(c => c.trim()).length > 0 && (
            <div className="pt-3 border-t border-gray-200">
              <p className="text-xs text-gray-500 mb-2">Қосылған санаттар:</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.filter(c => c.trim()).map((cat, i) => (
                  <span key={i} className="px-2 py-0.5 bg-white rounded-full text-xs text-gray-600 border">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* QR Code Section - Compact */}
        {restaurantSlug && (
          <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
            <p className="text-sm font-medium text-gray-700 mb-3">Мәзір QR коды</p>
            <div className="flex justify-center">
              <MenuQRCode slug={restaurantSlug} tableNumber="1" size={140} />
            </div>
          </div>
        )}

        {/* Menu URL Info */}
        <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
          <div className="flex items-start gap-2">
            <QrCode className="text-blue-600 mt-0.5 flex-shrink-0" size={16} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-blue-900 text-sm">Мәзір сілтемесі</p>
              <p className="text-xs text-blue-700 break-all mt-0.5">{getMenuUrl()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed action button at bottom */}
      <div className="pt-4 border-t border-gray-100 bg-white sticky bottom-0">
        <Button 
          className="w-full h-12 text-base font-semibold shadow-lg" 
          onClick={onComplete}
        >
          Жүйеге өту <ExternalLink size={18} className="ml-2" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      {/* Container - scrollable on mobile when content overflows */}
      <div className={`bg-white rounded-2xl shadow-xl w-full max-w-md border border-orange-100 flex flex-col ${
        step === 3 ? 'max-h-[90vh] h-auto' : ''
      }`}>
        {/* Progress Indicator - Fixed at top */}
        <div className="flex items-center justify-center gap-2 p-6 pb-4 flex-shrink-0">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 rounded-full transition-all ${
                s === step 
                  ? 'w-8 bg-primary' 
                  : s < step 
                    ? 'w-2 bg-primary' 
                    : 'w-2 bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Error message */}
        {error && (
          <div className="mx-6 bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm border border-red-100 flex-shrink-0">
            {error}
          </div>
        )}

        {/* Step content - scrollable area */}
        <div className={`px-6 pb-6 ${step === 3 ? 'flex-1 overflow-y-auto min-h-0' : ''}`}>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>
      </div>
    </div>
  );
};

