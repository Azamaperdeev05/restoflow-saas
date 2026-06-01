import React, { useState, useEffect, useRef } from 'react';
import { MenuItem } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { useToast } from '../ui/Toast';
import { 
  Plus, 
  Image as ImageIcon, 
  Upload, 
  X, 
  MoreVertical,
  Check,
  ChevronDown,
  Sparkles,
  Package,
  Eye,
  EyeOff,
  Trash2,
  GripVertical
} from 'lucide-react';
import { useMenu } from '../../hooks/useMenu';
import { uploadProductImage } from '../../lib/storage';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export const MenuManager: React.FC = () => {
  const { items, categories, loading, addItem, updateItem, deleteItem, refresh } = useMenu();
  const { user } = useAuth();
  const toast = useToast();
  const [filterCategory, setFilterCategory] = useState('all');
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  // Inline adding state
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    imageUrl: '',
    isAvailable: true
  });
  const [isUploadingNew, setIsUploadingNew] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const newFileInputRef = useRef<HTMLInputElement>(null);

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<MenuItem>>({});
  const [isUploadingEdit, setIsUploadingEdit] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Menu for mobile actions
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    refresh();
    if (user) {
      const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
      getDocs(q).then(snap => {
        if (!snap.empty) {
          setRestaurantId(snap.docs[0].id);
        }
      });
    }
  }, [user]);

  // Group items by category
  const groupedItems = categories.map(cat => ({
    ...cat,
    products: items.filter(item => item.categoryId === cat.id)
  })).filter(cat => filterCategory === 'all' || cat.id === filterCategory);

  const uncategorized = items.filter(item => !item.categoryId);

  // Get product count for category
  const getProductCount = (categoryId: string) => {
    return items.filter(item => item.categoryId === categoryId).length;
  };

  // Handle new product image upload
  const handleNewImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !restaurantId) return;

    setIsUploadingNew(true);
    try {
      const imageUrl = await uploadProductImage(file, restaurantId);
      setNewProduct({ ...newProduct, imageUrl });
      toast.success('Сурет жүктелді');
    } catch (err) {
      toast.error('Суретті жүктеу сәтсіз');
    } finally {
      setIsUploadingNew(false);
    }
  };

  // Handle edit image upload
  const handleEditImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !restaurantId || !editingId) return;

    setIsUploadingEdit(true);
    try {
      const imageUrl = await uploadProductImage(file, restaurantId);
      setEditData({ ...editData, imageUrl });
      toast.success('Сурет жүктелді');
    } catch (err) {
      toast.error('Суретті жүктеу сәтсіз');
    } finally {
      setIsUploadingEdit(false);
    }
  };

  // Save new product
  const handleSaveNew = async () => {
    if (!newProduct.name.trim()) {
      toast.warning('Тағам атауын жазыңыз');
      return;
    }
    
    const price = parseFloat(newProduct.price);
    if (isNaN(price) || price < 0) {
      toast.warning('Бағаны дұрыс көрсетіңіз');
      return;
    }

    if (!newProduct.categoryId) {
      toast.warning('Санатты таңдаңыз');
      return;
    }

    setIsSaving(true);
    try {
      await addItem({
        name: newProduct.name.trim(),
        description: newProduct.description.trim(),
        price: price,
        categoryId: newProduct.categoryId,
        imageUrl: newProduct.imageUrl,
        isAvailable: true
      });
      
      // Reset form
      setNewProduct({
        name: '',
        description: '',
        price: '',
        categoryId: newProduct.categoryId, // Keep category
        imageUrl: '',
        isAvailable: true
      });
      setIsAdding(false);
      toast.success('Тағам қосылды! ✓');
    } catch (e) {
      toast.error('Қате! Тағам қосылмады.');
    } finally {
      setIsSaving(false);
    }
  };

  // Start editing
  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setEditData({ ...item });
    setOpenMenuId(null);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  // Save edit
  const saveEdit = async () => {
    if (!editingId || !editData.name?.trim()) {
      toast.warning('Атауы бос болмауы керек');
      return;
    }

    const price = Number(editData.price);
    if (isNaN(price) || price < 0) {
      toast.warning('Бағаны дұрыс көрсетіңіз');
      return;
    }

    try {
      await updateItem(editingId, {
        name: editData.name.trim(),
        description: editData.description?.trim() || '',
        price: price,
        categoryId: editData.categoryId,
        imageUrl: editData.imageUrl,
        isAvailable: editData.isAvailable
      });
      setEditingId(null);
      setEditData({});
      toast.success('Сақталды ✓');
    } catch (e) {
      toast.error('Қате! Сақталмады.');
    }
  };

  // Toggle availability
  const toggleAvailability = async (item: MenuItem) => {
    try {
      await updateItem(item.id, { isAvailable: !item.isAvailable });
      toast.success(item.isAvailable ? 'Архивке жіберілді' : 'Сатылымға қайтарылды');
    } catch (e) {
      toast.error('Қате!');
    }
    setOpenMenuId(null);
  };

  // Delete product
  const handleDelete = async (item: MenuItem) => {
    if (!confirm(`"${item.name}" тағамын өшіресіз бе?\n\nБұл әрекетті кері қайтару мүмкін емес.`)) {
      return;
    }
    
    try {
      await deleteItem(item.id);
      toast.success('Тағам өшірілді');
    } catch (e) {
      toast.error('Қате! Өшіру мүмкін болмады.');
    }
    setOpenMenuId(null);
  };

  // Format price for display
  const formatPrice = (price: number) => {
    return price.toLocaleString('ru-RU') + ' ₸';
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-gray-200 rounded w-24 mb-2" />
            <div className="h-4 bg-gray-100 rounded w-40" />
          </div>
          <div className="h-10 bg-gray-200 rounded w-32" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-8 bg-gray-100 rounded-full w-24 flex-shrink-0" />
          ))}
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white border border-gray-100 rounded-xl overflow-hidden">
              <div className="aspect-video bg-gray-100" />
              <div className="p-4 space-y-2">
                <div className="h-5 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-100 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }


  return (

    <div className="space-y-6 pb-24 lg:pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Мәзір</h2>
          <p className="text-gray-500 text-sm sm:text-base">
            {items.length} тағам • {categories.length} санат
          </p>
        </div>
        
        {/* Category filter - horizontal scroll on mobile */}
        <div className="w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-2 min-w-max">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                filterCategory === 'all' 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Барлығы ({items.length})
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                  filterCategory === cat.id 
                    ? 'bg-primary text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat.name} ({getProductCount(cat.id)})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {items.length === 0 && !isAdding && (
        <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-8 sm:p-12 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package size={32} className="text-primary" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Мәзір бос</h3>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            Бірінші тағамыңызды қосыңыз. Клиенттер мәзірді QR код арқылы көреді.
          </p>
          <Button 
            onClick={() => {
              setIsAdding(true);
              if (categories.length > 0) {
                setNewProduct(prev => ({ ...prev, categoryId: categories[0].id }));
              }
            }}
            className="shadow-lg shadow-primary/20"
          >
            <Plus size={18} className="mr-2" />
            Бірінші тағамды қосу
          </Button>
        </div>
      )}

      {/* Products by Category */}
      {groupedItems.map(category => (
        <div key={category.id} className="space-y-3">
          {/* Category Header */}
          <div className="flex items-center justify-between px-1">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <span>{category.name}</span>
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                {category.products.length}
              </span>
            </h3>
          </div>

          {/* Products Grid - 1 column mobile, 2 columns tablet, 3 columns desktop */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {category.products.map(item => (
              <div 
                key={item.id} 
                className={`bg-white border rounded-xl overflow-hidden group transition-all ${
                  item.isAvailable 
                    ? 'border-gray-200 hover:border-gray-300 hover:shadow-md' 
                    : 'border-gray-100 opacity-60'
                } ${editingId === item.id ? 'ring-2 ring-primary ring-offset-2' : ''}`}
              >
                {editingId === item.id ? (
                  /* INLINE EDIT MODE */
                  <div className="p-4 space-y-4">
                    {/* Image Upload in Edit */}
                    <div className="relative">
                      <div className="w-full aspect-video bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                        {editData.imageUrl ? (
                          <img src={editData.imageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="text-gray-300" size={40} />
                        )}
                      </div>
                      <input
                        ref={editFileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleEditImageUpload}
                        className="hidden"
                      />
                      <button
                        onClick={() => editFileInputRef.current?.click()}
                        disabled={isUploadingEdit}
                        className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-lg hover:bg-white transition-all"
                      >
                        {isUploadingEdit ? (
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Upload size={16} className="text-gray-600" />
                        )}
                      </button>
                    </div>

                    {/* Edit Fields */}
                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder="Тағам атауы"
                        value={editData.name || ''}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        autoFocus
                      />
                      
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="number"
                            placeholder="0"
                            value={editData.price || ''}
                            onChange={(e) => setEditData({ ...editData, price: Number(e.target.value) })}
                            className="w-full px-3 py-2 pr-8 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₸</span>
                        </div>
                        <select
                          value={editData.categoryId || ''}
                          onChange={(e) => setEditData({ ...editData, categoryId: e.target.value })}
                          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <textarea
                        placeholder="Сипаттамасы (міндетті емес)"
                        value={editData.description || ''}
                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>

                    {/* Edit Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1" onClick={cancelEdit}>
                        Болдырмау
                      </Button>
                      <Button size="sm" className="flex-1" onClick={saveEdit}>
                        <Check size={16} className="mr-1" />
                        Сақтау
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* VIEW MODE */
                  <>
                    {/* Product Image */}
                    <div className="relative aspect-video bg-gray-100 overflow-hidden">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="text-gray-300" size={32} />
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      {!item.isAvailable && (
                        <div className="absolute top-2 left-2 bg-gray-900/80 text-white text-xs px-2 py-1 rounded-full">
                          Архивте
                        </div>
                      )}

                      {/* Actions Menu */}
                      <div className="absolute top-2 right-2">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                          className="bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                        >
                          <MoreVertical size={16} className="text-gray-600" />
                        </button>
                        
                        {/* Dropdown Menu */}
                        {openMenuId === item.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
                            <div className="absolute right-0 top-10 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-20">
                              <button
                                onClick={() => startEdit(item)}
                                className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
                              >
                                <Sparkles size={16} className="text-gray-400" />
                                Өзгерту
                              </button>
                              <button
                                onClick={() => toggleAvailability(item)}
                                className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
                              >
                                {item.isAvailable ? (
                                  <>
                                    <EyeOff size={16} className="text-gray-400" />
                                    Архивке жіберу
                                  </>
                                ) : (
                                  <>
                                    <Eye size={16} className="text-gray-400" />
                                    Сатылымға қайтару
                                  </>
                                )}
                              </button>
                              <div className="border-t border-gray-100 my-1" />
                              <button
                                onClick={() => handleDelete(item)}
                                className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                              >
                                <Trash2 size={16} />
                                Өшіру
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-4" onClick={() => startEdit(item)}>
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h4 className="font-medium text-gray-900 line-clamp-1">{item.name}</h4>
                        <span className="font-bold text-primary whitespace-nowrap">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}

            {/* Add Product Card - shown in active category */}
            {(filterCategory === 'all' || filterCategory === category.id) && !isAdding && (
              <button
                onClick={() => {
                  setIsAdding(true);
                  setNewProduct(prev => ({ ...prev, categoryId: category.id }));
                }}
                className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center gap-3 text-gray-400 hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all min-h-[200px]"
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-primary/10">
                  <Plus size={24} />
                </div>
                <span className="text-sm font-medium">Тағам қосу</span>
              </button>
            )}
          </div>
        </div>
      ))}

      {/* New Product Form - Slide Up Panel */}
      {isAdding && (
        <div className="fixed inset-x-0 bottom-0 z-50 bg-white border-t border-gray-200 shadow-2xl rounded-t-3xl safe-area-bottom animate-in slide-in-from-bottom duration-300">
          <div className="max-w-lg mx-auto p-4 sm:p-6 space-y-4">
            {/* Handle bar */}
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto -mt-1 mb-2" />
            
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Жаңа тағам</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            {/* Image upload */}
            <div className="flex gap-4 items-center">
              <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 border border-gray-200 flex items-center justify-center">
                {newProduct.imageUrl ? (
                  <img src={newProduct.imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="text-gray-300" size={28} />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  ref={newFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleNewImageUpload}
                  className="hidden"
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => newFileInputRef.current?.click()}
                  disabled={isUploadingNew}
                  className="w-full sm:w-auto"
                >
                  {isUploadingNew ? (
                    'Жүктелуде...'
                  ) : (
                    <>
                      <Upload size={14} className="mr-2" />
                      Сурет жүктеу
                    </>
                  )}
                </Button>
                <p className="text-xs text-gray-500">Жақсы сурет — көп тапсырыс</p>
              </div>
            </div>

            {/* Form fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Тағам атауы *"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                autoFocus
              />
              <div className="relative">
                <input
                  type="number"
                  placeholder="Бағасы *"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full px-4 py-3 pr-10 border border-gray-200 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">₸</span>
              </div>
            </div>

            <select
              value={newProduct.categoryId}
              onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
            >
              <option value="" disabled>Санатты таңдаңыз *</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <textarea
              placeholder="Сипаттамасы (құрамы, өлшемі...)"
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              rows={2}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-base resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button 
                variant="outline" 
                className="flex-1 h-12" 
                onClick={() => setIsAdding(false)}
              >
                Болдырмау
              </Button>
              <Button 
                className="flex-1 h-12 shadow-lg shadow-primary/20" 
                onClick={handleSaveNew}
                disabled={isSaving || isUploadingNew}
              >
                {isSaving ? (
                  'Сақталуда...'
                ) : (
                  <>
                    <Check size={18} className="mr-2" />
                    Қосу
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Add Button - Mobile */}
      {!isAdding && items.length > 0 && (
        <div className="fixed bottom-6 right-6 z-40 lg:hidden">
          <Button
            onClick={() => {
              setIsAdding(true);
              if (categories.length > 0) {
                setNewProduct(prev => ({ ...prev, categoryId: categories[0].id }));
              }
            }}
            data-tour="menu-add"
            className="h-14 w-14 rounded-full shadow-2xl shadow-primary/30 p-0"
          >
            <Plus size={24} />
          </Button>
        </div>
      )}

      {/* Desktop Add Button - fixed position */}
      {!isAdding && items.length > 0 && (
        <div className="hidden lg:block fixed bottom-6 right-6 z-40">
          <Button
            onClick={() => {
              setIsAdding(true);
              if (categories.length > 0) {
                setNewProduct(prev => ({ ...prev, categoryId: categories[0].id }));
              }
            }}
            data-tour="menu-add"
            className="h-12 shadow-2xl shadow-primary/30 px-5"
          >
            <Plus size={18} className="mr-2" />
            Жаңа тағам
          </Button>
        </div>
      )}
    </div>
  );
};