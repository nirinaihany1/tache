import React, { useState, useEffect } from 'react';
import { Category } from '../../types';
import { useCategories } from '../../hooks/useCategories';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

interface CategoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  category?: Category | null;
}

const colorOptions = [
  { value: '#3B82F6', label: 'Bleu' },
  { value: '#10B981', label: 'Vert' },
  { value: '#F59E0B', label: 'Orange' },
  { value: '#EF4444', label: 'Rouge' },
  { value: '#8B5CF6', label: 'Violet' },
  { value: '#06B6D4', label: 'Cyan' },
  { value: '#84CC16', label: 'Lime' },
  { value: '#F97316', label: 'Orange foncé' }
];

const iconOptions = [
  { value: 'briefcase', label: '💼 Travail' },
  { value: 'home', label: '🏠 Maison' },
  { value: 'heart', label: '❤️ Personnel' },
  { value: 'book', label: '📚 Études' },
  { value: 'shopping-cart', label: '🛒 Courses' },
  { value: 'car', label: '🚗 Transport' },
  { value: 'dumbbell', label: '💪 Sport' },
  { value: 'music', label: '🎵 Loisirs' }
];

export const CategoryForm: React.FC<CategoryFormProps> = ({ isOpen, onClose, category }) => {
  const { addCategory, updateCategory } = useCategories();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    color: '#3B82F6',
    icon: 'briefcase'
  });

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        color: category.color,
        icon: category.icon
      });
    } else {
      setFormData({
        name: '',
        color: '#3B82F6',
        icon: 'briefcase'
      });
    }
  }, [category, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (category) {
        await updateCategory(category.id, formData);
      } else {
        await addCategory(formData);
      }
      
      onClose();
    } catch (error) {
      console.error('Error saving category:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={category ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Nom de la catégorie *"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ex: Travail, Personnel..."
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Couleur
          </label>
          <div className="grid grid-cols-4 gap-3">
            {colorOptions.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => setFormData({ ...formData, color: color.value })}
                className={`
                  w-full h-12 rounded-lg border-2 transition-all
                  ${formData.color === color.value 
                    ? 'border-gray-900 dark:border-white scale-105' 
                    : 'border-gray-200 dark:border-gray-600 hover:scale-105'
                  }
                `}
                style={{ backgroundColor: color.value }}
                title={color.label}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Icône
          </label>
          <div className="grid grid-cols-4 gap-3">
            {iconOptions.map((icon) => (
              <button
                key={icon.value}
                type="button"
                onClick={() => setFormData({ ...formData, icon: icon.value })}
                className={`
                  p-3 rounded-lg border-2 transition-all text-center
                  ${formData.icon === icon.value 
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                    : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }
                `}
                title={icon.label}
              >
                <span className="text-lg">{icon.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-6">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
          >
            {category ? 'Mettre à jour' : 'Créer la catégorie'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};