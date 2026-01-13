import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';
import { Plus, Edit2, Trash2, FolderOpen } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Category } from '../../types';

export const Categories: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [saving, setSaving] = useState(false);

  // Fetch restaurant ID and categories
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      setLoading(true);
      try {
        // Get restaurant
        const { data: restaurant } = await supabase
          .from('restaurants')
          .select('id')
          .eq('owner_id', user.id)
          .single();

        if (restaurant) {
          setRestaurantId(restaurant.id);
          
          // Fetch categories
          const { data: cats } = await supabase
            .from('categories')
            .select('*')
            .eq('restaurant_id', restaurant.id)
            .order('name');

          setCategories(cats || []);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const refreshCategories = async () => {
    if (!restaurantId) return;

    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('name');

    setCategories(data || []);
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setCategoryName(category.name);
    } else {
      setEditingCategory(null);
      setCategoryName('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!categoryName.trim() || !restaurantId) return;

    setSaving(true);
    try {
      if (editingCategory) {
        // Update
        const { error } = await supabase
          .from('categories')
          .update({ name: categoryName.trim() })
          .eq('id', editingCategory.id);

        if (error) throw error;
      } else {
        // Create
        const { error } = await supabase
          .from('categories')
          .insert([{ name: categoryName.trim(), restaurant_id: restaurantId }]);

        if (error) throw error;
      }

      await refreshCategories();
      setIsModalOpen(false);
      setCategoryName('');
      setEditingCategory(null);
      toast.success(editingCategory ? 'Санат жаңартылды' : 'Санат қосылды');
    } catch (err) {
      console.error('Error saving category:', err);
      toast.error('Қате! Санатты сақтау мүмкін болмады.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: Category) => {
    if (!confirm(`"${category.name}" санатын өшіргіңіз келе ме? Осы санаттағы тағамдар санатсыз қалады.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', category.id);

      if (error) throw error;
      await refreshCategories();
      toast.success('Санат өшірілді');
    } catch (err) {
      console.error('Error deleting category:', err);
      toast.error('Қате! Санатты өшіру мүмкін болмады.');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Жүктелуде...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Санаттар</h2>
          <p className="text-gray-500">Мәзір санаттарын басқарыңыз.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="shadow-lg shadow-primary/20">
          <Plus size={16} className="mr-2" /> Жаңа санат
        </Button>
      </div>

      {/* Categories List */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {categories.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FolderOpen size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Санаттар жоқ</h3>
            <p className="text-gray-500 mb-4">Алғашқы санатыңызды қосыңыз</p>
            <Button onClick={() => handleOpenModal()}>
              <Plus size={16} className="mr-2" /> Санат қосу
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <FolderOpen size={18} className="text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{category.name}</h4>
                    <p className="text-xs text-gray-500">ID: {category.id.slice(0, 8)}...</p>
                  </div>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-gray-500 hover:text-primary hover:bg-orange-50"
                    onClick={() => handleOpenModal(category)}
                  >
                    <Edit2 size={16} />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(category)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Санатты өзгерту' : 'Жаңа санат'}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Болдырмау
            </Button>
            <Button onClick={handleSave} disabled={saving || !categoryName.trim()}>
              {saving ? 'Сақталуда...' : editingCategory ? 'Сақтау' : 'Қосу'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Санат атауы"
            placeholder="Мысалы: Бургерлер"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            autoFocus
          />
        </div>
      </Modal>
    </div>
  );
};
