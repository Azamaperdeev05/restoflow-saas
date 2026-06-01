import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  FolderOpen, 
  Package,
  AlertTriangle,
  Check,
  X
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, limit, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';
import { Category } from '../../types';

interface CategoryWithCount extends Category {
  productCount: number;
}

export const Categories: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  // Inline add state
  const [isAdding, setIsAdding] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<CategoryWithCount | null>(null);

  // Suggested categories for empty state
  const suggestedCategories = [
    'Бургерлер',
    'Пицца',
    'Сусындар',
    'Салаттар',
    'Десерттер',
    'Бизнес-ланч'
  ];

  // Fetch restaurant ID and categories with product count
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      setLoading(true);
      try {
        // Get restaurant
        const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
        const snap = await getDocs(q);

        if (!snap.empty) {
          const restaurantId = snap.docs[0].id;
          setRestaurantId(restaurantId);
          await refreshCategories(restaurantId);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const refreshCategories = async (rId?: string) => {
    const restaurantIdToUse = rId || restaurantId;
    if (!restaurantIdToUse) return;

    // Fetch categories
    const catsSnap = await getDocs(collection(db, 'restaurants', restaurantIdToUse, 'categories'));
    const cats = catsSnap.docs.map(doc => ({
      id: doc.id,
      name: doc.data().name || ''
    }));
    cats.sort((a, b) => a.name.localeCompare(b.name));

    // Fetch product counts
    const productsSnap = await getDocs(collection(db, 'restaurants', restaurantIdToUse, 'products'));

    // Count products per category
    const countMap: Record<string, number> = {};
    productsSnap.docs.forEach(doc => {
      const p = doc.data();
      if (p.categoryId) {
        countMap[p.categoryId] = (countMap[p.categoryId] || 0) + 1;
      }
    });

    const categoriesWithCount: CategoryWithCount[] = cats.map(cat => ({
      ...cat,
      productCount: countMap[cat.id] || 0
    }));

    setCategories(categoriesWithCount);
  };

  // Add new category
  const handleAddCategory = async (name: string) => {
    if (!name.trim() || !restaurantId) return;

    setSavingNew(true);
    try {
      await addDoc(collection(db, 'restaurants', restaurantId, 'categories'), {
        name: name.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      await refreshCategories();
      setNewCategoryName('');
      setIsAdding(false);
      toast.success(`"${name.trim()}" санаты қосылды`);
    } catch (err) {
      console.error('Error adding category:', err);
      toast.error('Қате! Санат қосылмады.');
    } finally {
      setSavingNew(false);
    }
  };

  // Quick add from suggestions
  const handleQuickAdd = async (name: string) => {
    await handleAddCategory(name);
  };

  // Start editing
  const startEdit = (category: CategoryWithCount) => {
    setEditingId(category.id);
    setEditingName(category.name);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  // Save edit
  const saveEdit = async () => {
    if (!editingName.trim() || !editingId || !restaurantId) return;

    setSavingEdit(true);
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId, 'categories', editingId), {
        name: editingName.trim(),
        updatedAt: new Date().toISOString()
      });

      await refreshCategories();
      setEditingId(null);
      setEditingName('');
      toast.success('Санат атауы өзгертілді');
    } catch (err) {
      console.error('Error updating category:', err);
      toast.error('Қате! Сақталмады.');
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete category
  const handleDelete = async () => {
    if (!deleteConfirm || !restaurantId) return;

    try {
      await deleteDoc(doc(db, 'restaurants', restaurantId, 'categories', deleteConfirm.id));
      
      await refreshCategories();
      setDeleteConfirm(null);
      toast.success(`"${deleteConfirm.name}" санаты өшірілді`);
    } catch (err) {
      console.error('Error deleting category:', err);
      toast.error('Қате! Санат өшірілмеді.');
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Санаттар</h2>
          <p className="text-gray-500 text-sm sm:text-base">
            {categories.length === 0 
              ? 'Тағамдарды топтастыру үшін санаттар қосыңыз'
              : `${categories.length} санат`
            }
          </p>
        </div>
        {categories.length > 0 && !isAdding && (
          <Button onClick={() => setIsAdding(true)} className="shadow-lg shadow-primary/20">
            <Plus size={16} className="mr-2" /> Санат қосу
          </Button>
        )}
      </div>

      {/* Categories List */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {categories.length === 0 && !isAdding ? (
          /* Empty State with Suggestions */
          <div className="p-6 sm:p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FolderOpen size={28} className="text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Санаттар жоқ</h3>
              <p className="text-gray-500 text-sm max-w-sm mx-auto">
                Санаттар мәзірді ұйымдастыруға көмектеседі. Клиенттер тағамдарды санат бойынша сүзе алады.
              </p>
            </div>
            
            {/* Quick Add Suggestions */}
            <div className="space-y-3">
              <p className="text-sm text-gray-600 text-center">Танымал санаттар:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {suggestedCategories.map(name => (
                  <button
                    key={name}
                    onClick={() => handleQuickAdd(name)}
                    className="px-4 py-2 bg-gray-100 hover:bg-primary hover:text-white rounded-full text-sm font-medium transition-all"
                  >
                    + {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">немесе</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Custom Add */}
            <div className="flex gap-2 max-w-sm mx-auto">
              <Input
                placeholder="Өз санатыңызды жазыңыз"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCategory(newCategoryName)}
                className="flex-1"
              />
              <Button 
                onClick={() => handleAddCategory(newCategoryName)} 
                disabled={!newCategoryName.trim() || savingNew}
              >
                {savingNew ? '...' : 'Қосу'}
              </Button>
            </div>
          </div>
        ) : (
          /* Categories List */
          <div className="divide-y divide-gray-100">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group"
              >
                {editingId === category.id ? (
                  /* Inline Edit Mode */
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FolderOpen size={18} className="text-primary" />
                    </div>
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit();
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      className="flex-1 px-3 py-2 border border-primary rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      autoFocus
                    />
                    <Button 
                      size="sm" 
                      onClick={saveEdit} 
                      disabled={savingEdit || !editingName.trim()}
                    >
                      <Check size={16} />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelEdit}>
                      <X size={16} />
                    </Button>
                  </div>
                ) : (
                  /* View Mode */
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <FolderOpen size={18} className="text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{category.name}</h4>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Package size={12} />
                          {category.productCount} тағам
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-9 w-9 text-gray-500 hover:text-primary hover:bg-orange-50"
                        onClick={() => startEdit(category)}
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-9 w-9 text-gray-400 hover:text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteConfirm(category)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}

            {/* Inline Add at Bottom */}
            {isAdding && (
              <div className="p-4 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Plus size={18} className="text-primary" />
                  </div>
                  <input
                    type="text"
                    placeholder="Жаңа санат атауы..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCategory(newCategoryName);
                      if (e.key === 'Escape') {
                        setIsAdding(false);
                        setNewCategoryName('');
                      }
                    }}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    autoFocus
                  />
                  <Button 
                    size="sm" 
                    onClick={() => handleAddCategory(newCategoryName)} 
                    disabled={savingNew || !newCategoryName.trim()}
                  >
                    {savingNew ? '...' : <Check size={16} />}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => {
                      setIsAdding(false);
                      setNewCategoryName('');
                    }}
                  >
                    <X size={16} />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Санатты өшіру"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Болдырмау
            </Button>
            <Button 
              className="bg-red-600 hover:bg-red-700" 
              onClick={handleDelete}
            >
              <Trash2 size={16} className="mr-2" />
              Өшіру
            </Button>
          </>
        }
      >
        {deleteConfirm && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <AlertTriangle className="text-amber-600 flex-shrink-0" size={24} />
              <div>
                <p className="font-medium text-amber-800">
                  "{deleteConfirm.name}" санатын өшіресіз бе?
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  {deleteConfirm.productCount > 0 
                    ? `Бұл санатта ${deleteConfirm.productCount} тағам бар. Олар санатсыз қалады.`
                    : 'Бұл санат бос.'
                  }
                </p>
              </div>
            </div>
            
            {deleteConfirm.productCount > 0 && (
              <p className="text-sm text-gray-600">
                💡 <strong>Кеңес:</strong> Алдымен тағамдарды басқа санатқа ауыстырыңыз немесе өшіріңіз.
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Help Text */}
      {categories.length > 0 && (
        <p className="text-xs text-gray-400 text-center">
          💡 Санаттар мәзірде сол ретпен көрінеді. Алфавит бойынша сұрыпталған.
        </p>
      )}
    </div>
  );
};
