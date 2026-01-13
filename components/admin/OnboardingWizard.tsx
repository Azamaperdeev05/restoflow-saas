import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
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
      const { data, error: insertError } = await supabase
        .from('restaurants')
        .insert([{
          owner_id: userId,
          name: restaurantData.name.trim(),
          slug: restaurantData.name.trim().toLowerCase().replace(/\s+/g, '-')
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      setRestaurantId(data.id);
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
      const categoryInserts = validCategories.map(name => ({
        restaurant_id: restaurantId,
        name: name.trim()
      }));

      const { error: insertError } = await supabase
        .from('categories')
        .insert(categoryInserts);

      if (insertError) throw insertError;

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
    return `${window.location.origin}/?table=1`;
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
                className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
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
          className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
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
        className="w-full text-center text-gray-400 text-sm hover:text-gray-600"
      >
        Өткізіп жіберу
      </button>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="text-green-600" size={40} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Құттықтаймыз!</h2>
        <p className="text-gray-500 mt-2">Мейрамханаңыз дайын</p>
      </div>

      {/* Restaurant Info Card */}
      <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-orange-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            {restaurantData.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{restaurantData.name}</h3>
            {restaurantData.city && (
              <p className="text-sm text-gray-500">{restaurantData.city}</p>
            )}
          </div>
        </div>

        {categoriesCreated && (
          <div className="pt-3 border-t border-gray-200">
            <p className="text-sm text-gray-500 mb-2">Қосылған санаттар:</p>
            <div className="flex flex-wrap gap-2">
              {categories.filter(c => c.trim()).map((cat, i) => (
                <span key={i} className="px-3 py-1 bg-white rounded-full text-sm text-gray-700 border">
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Links */}
      <div className="space-y-3">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-start gap-3">
            <QrCode className="text-blue-600 mt-0.5" size={20} />
            <div className="flex-1">
              <p className="font-medium text-blue-900">Қоғамдық мәзір сілтемесі</p>
              <p className="text-sm text-blue-700 break-all mt-1">{getMenuUrl()}</p>
              <p className="text-xs text-blue-500 mt-2">
                ?table=N параметрі арқылы үстел нөмірін көрсетіңіз
              </p>
            </div>
          </div>
        </div>
      </div>

      <Button 
        className="w-full h-12" 
        onClick={onComplete}
      >
        Басқару панеліне өту <ExternalLink size={18} className="ml-2" />
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-orange-100">
        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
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

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm border border-red-100">
            {error}
          </div>
        )}

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    </div>
  );
};
