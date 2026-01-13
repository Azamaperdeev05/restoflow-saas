import React, { useState, useEffect, useRef } from 'react';
import { MenuItem } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Textarea } from '../ui/Textarea';
import { EmptyState, ButtonSpinner } from '../ui/EmptyState';
import { useToast } from '../ui/Toast';
import { Edit2, Trash2, Plus, Search, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useMenu } from '../../hooks/useMenu';
import { uploadProductImage } from '../../lib/storage';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export const MenuManager: React.FC = () => {
  const { items, categories, loading, addItem, updateItem, deleteItem, refresh } = useMenu();
  const { user } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<MenuItem>>({
    name: '',
    description: '',
    price: 0,
    categoryId: '',
    imageUrl: '',
    isAvailable: true
  });

  useEffect(() => {
    refresh();
    // Fetch restaurant ID for image uploads
    if (user) {
      supabase.from('restaurants').select('id').eq('owner_id', user.id).single()
        .then(({ data }) => { if (data) setRestaurantId(data.id); });
    }
  }, [user]);

  const handleOpenModal = (item?: MenuItem) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        description: '',
        price: 0,
        categoryId: categories[0]?.id || '',
        imageUrl: '',
        isAvailable: true
      });
    }
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !restaurantId) return;

    setIsUploading(true);
    try {
      const imageUrl = await uploadProductImage(file, restaurantId);
      setFormData({ ...formData, imageUrl });
    } catch (err) {
      console.error(err);
      toast.error('Суретті жүктеу сәтсіз аяқталды.');
    } finally {
      setIsUploading(false);
    }
  };

  // Validate price
  const validatePrice = (price: number | undefined): string | null => {
    if (price === undefined || price === null) {
      return 'Бағаны енгізіңіз';
    }
    if (isNaN(price)) {
      return 'Бағасы сан болуы керек';
    }
    if (price < 0) {
      return 'Бағасы теріс болмауы керек';
    }
    return null;
  };

  const handleSave = async () => {
    // Reset error
    setPriceError(null);

    // Validate required fields
    if (!formData.name?.trim()) {
      toast.warning('Тағам атауын енгізіңіз');
      return;
    }

    // Validate price
    const priceValidationError = validatePrice(formData.price);
    if (priceValidationError) {
      setPriceError(priceValidationError);
      return;
    }

    if (!formData.categoryId) {
      toast.warning('Санатты таңдаңыз');
      return;
    }

    setIsSaving(true);
    try {
      if (editingItem) {
        await updateItem(editingItem.id, formData);
        toast.success('Тағам жаңартылды');
      } else {
        await addItem(formData as Omit<MenuItem, 'id'>);
        toast.success('Тағам қосылды');
      }
      setIsModalOpen(false);
    } catch (e) {
      console.error(e);
      toast.error('Қате! Сақталмады.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Бұл тағамды өшіргіңіз келе ме?')) {
      try {
        await deleteItem(id);
        toast.success('Тағам өшірілді');
      } catch (e) {
        console.error(e);
        toast.error('Қате! Өшірілмеді.');
      }
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      await updateItem(item.id, { isAvailable: !item.isAvailable });
    } catch (e) {
      console.error(e);
    }
  };

  const filteredItems = items.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(search.toLowerCase()) || 
                          i.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'all' || i.categoryId === filterCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) return <div>Жүктелуде...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Мәзір</h2>
          <p className="text-gray-500">Мәзір элементтерін, бағасын және қолжетімділігін басқарыңыз.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="shadow-lg shadow-primary/20">
            <Plus size={16} className="mr-2" /> Жаңа тағам
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 bg-gray-50/50">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Тағамдарды іздеу..." 
                    className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <div className="flex gap-2">
                <select 
                  className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                    <option value="all">Барлық санаттар</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
        </div>

        {/* List Header */}
        <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div className="col-span-5">Тағам</div>
            <div className="col-span-2">Санат</div>
            <div className="col-span-2">Бағасы</div>
            <div className="col-span-2">Күйі</div>
            <div className="col-span-1 text-right">Әрекеттер</div>
        </div>

        {/* List Items */}
        <div className="divide-y divide-border">
            {filteredItems.map(item => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center hover:bg-muted/30 transition-colors group">
                    {/* Product Info */}
                    <div className="col-span-1 md:col-span-5 flex items-center gap-4">
                        <div className="w-10 h-10 rounded bg-muted overflow-hidden flex-shrink-0 border border-border relative">
                            {item.imageUrl ? (
                                <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <ImageIcon className="w-5 h-5 m-auto text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                            )}
                        </div>
                        <div>
                            <h4 className="font-medium text-sm text-foreground">{item.name}</h4>
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">{item.description}</p>
                        </div>
                    </div>

                    {/* Category */}
                    <div className="col-span-1 md:col-span-2 flex items-center">
                        <span className="md:hidden text-xs font-semibold text-muted-foreground mr-2">Санат:</span>
                        <span className="text-sm text-foreground">
                            {categories.find(c => c.id === item.categoryId)?.name || 'Белгісіз'}
                        </span>
                    </div>

                    {/* Price */}
                    <div className="col-span-1 md:col-span-2 flex items-center">
                        <span className="md:hidden text-xs font-semibold text-muted-foreground mr-2">Бағасы:</span>
                        <span className="text-sm font-medium text-foreground">{item.price.toLocaleString('ru-RU')} ₸</span>
                    </div>

                    {/* Status */}
                    <div className="col-span-1 md:col-span-2 flex items-center">
                        <span className="md:hidden text-xs font-semibold text-muted-foreground mr-2">Күйі:</span>
                        <button onClick={() => toggleAvailability(item)} className="focus:outline-none flex items-center gap-2">
                             <div className={`w-2 h-2 rounded-full ${item.isAvailable ? 'bg-green-500' : 'bg-slate-300'}`} />
                             <span className={`text-sm ${item.isAvailable ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {item.isAvailable ? 'Сатылымда' : 'Архив'}
                             </span>
                        </button>
                    </div>

                    {/* Actions */}
                    <div className="col-span-1 md:col-span-1 flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => handleOpenModal(item)}>
                            <Edit2 size={16} />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(item.id)}>
                            <Trash2 size={16} />
                        </Button>
                    </div>
                </div>
            ))}
            
            {filteredItems.length === 0 && (
                <div className="p-12 text-center text-muted-foreground">
                    <p>Ешқандай тағам табылмады.</p>
                </div>
            )}
        </div>
      </div>

      {/* Edit/Create Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingItem ? 'Тағамды өзгерту' : 'Жаңа тағам'}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Болдырмау</Button>
            <Button onClick={handleSave} disabled={isUploading}>{editingItem ? 'Сақтау' : 'Қосу'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Тағам атауы" 
              placeholder="Мысалы: Чизбургер"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
             <div className="space-y-1">
               <Input 
                label="Бағасы (₸)" 
                type="number"
                placeholder="0"
                min="0"
                value={formData.price}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setFormData({...formData, price: value});
                  // Clear error when user types
                  if (priceError) setPriceError(null);
                }}
              />
              {priceError && (
                <p className="text-sm text-red-500 mt-1">{priceError}</p>
              )}
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Санат</label>
            <select 
              className="w-full h-10 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              value={formData.categoryId}
              onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
            >
              <option value="" disabled>Санатты таңдаңыз</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <Textarea 
            label="Сипаттамасы" 
            placeholder="Тағам құрамы..."
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />

          {/* Image Upload Section */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Тағам суреті</label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden border border-gray-200">
                {formData.imageUrl ? (
                  <img src={formData.imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="text-gray-400" size={24} />
                )}
              </div>
              <div className="flex-1">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    'Жүктелуде...'
                  ) : (
                    <>
                      <Upload size={14} className="mr-2" />
                      Суретті таңдау
                    </>
                  )}
                </Button>
              </div>
              {formData.imageUrl && (
                <Button 
                  type="button"
                  variant="ghost" 
                  size="sm" 
                  className="text-red-500 hover:text-red-600 h-10 w-10 p-0"
                  onClick={() => setFormData({ ...formData, imageUrl: '' })}
                >
                  <X size={16} />
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input 
              type="checkbox" 
              id="isAvailable"
              className="rounded border-gray-300 text-primary focus:ring-primary"
              checked={formData.isAvailable}
              onChange={(e) => setFormData({...formData, isAvailable: e.target.checked})}
            />
            <label htmlFor="isAvailable" className="text-sm font-medium text-gray-700">Тапсырыс беруге қолжетімді</label>
          </div>
        </div>
      </Modal>
    </div>
  );
};