import React from 'react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, 
  List, 
  Calendar, 
  Star, 
  Archive, 
  Plus,
  Folder,
  Tag,
  Filter
} from 'lucide-react';
import { useProjects } from '../../hooks/useProjects';
import { useCategories } from '../../hooks/useCategories';
import { ProjectForm } from '../projects/ProjectForm';
import { CategoryForm } from '../categories/CategoryForm';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
  const { projects } = useProjects();
  const { categories } = useCategories();
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Home },
    { id: 'tasks', label: 'Toutes les tâches', icon: List },
    { id: 'calendar', label: 'Calendrier', icon: Calendar },
    { id: 'starred', label: 'Favoris', icon: Star },
    { id: 'archived', label: 'Archivées', icon: Archive },
  ];

  return (
    <>
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full overflow-y-auto">
      <div className="p-6">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-3 flex items-center justify-center space-x-2 transition-colors">
          <Plus className="w-5 h-5" />
          <span className="font-medium">Nouvelle tâche</span>
        </button>
      </div>

      <nav className="px-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 4 }}
              onClick={() => onViewChange(item.id)}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all
                ${isActive 
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <div className="px-4 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Projets</h3>
          <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            onClick={() => setIsProjectFormOpen(true)}
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="space-y-2">
          {projects.map((project) => (
            <button
              key={project.id}
              className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-left"
            >
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: project.color }}
              />
              <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">{project.name}</span>
              <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                {project.taskCount}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Catégories</h3>
          <button 
            onClick={() => setIsCategoryFormOpen(true)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="space-y-2">
          {categories.map((category) => (
            <button
              key={category.id}
              className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-left"
            >
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: category.color }}
              />
              <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">{category.name}</span>
              <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                {category.taskCount}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 mt-8">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Filtres</h3>
        <div className="space-y-2">
          <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-left">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Haute priorité</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-left">
            <Tag className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Avec échéance</span>
          </button>
        </div>
      </div>
    </aside>

      <ProjectForm
        isOpen={isProjectFormOpen}
        onClose={() => setIsProjectFormOpen(false)}
      />

      <CategoryForm
        isOpen={isCategoryFormOpen}
        onClose={() => setIsCategoryFormOpen(false)}
      />
    </>
  );
};