import React from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Flag, 
  Calendar,
  MoreVertical,
  CheckCircle2,
  Circle,
  Edit3,
  Trash2
} from 'lucide-react';
import { Task } from '../../types';
import { useTasks } from '../../hooks/useTasks';
import { useCategories } from '../../hooks/useCategories';
import { useProjects } from '../../hooks/useProjects';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit }) => {
  const { toggleTaskStatus, deleteTask } = useTasks();
  const { categories } = useCategories();
  const { projects } = useProjects();

  const priorityColors = {
    low: 'text-gray-500 bg-gray-100',
    medium: 'text-yellow-600 bg-yellow-100',
    high: 'text-orange-600 bg-orange-100',
    urgent: 'text-red-600 bg-red-100'
  };

  const priorityLabels = {
    low: 'Faible',
    medium: 'Moyenne',
    high: 'Haute',
    urgent: 'Urgente'
  };

  const statusColors = {
    todo: 'border-l-gray-400',
    'in-progress': 'border-l-blue-500',
    completed: 'border-l-green-500',
    paused: 'border-l-yellow-500'
  };

  const category = categories.find(c => c.id === task.categoryId);
  const project = projects.find(p => p.id === task.projectId);

  const handleToggleComplete = () => {
    toggleTaskStatus(task.id, !task.completed);
  };

  const handleDelete = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      deleteTask(task.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className={`
        bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-200
        border-l-4 ${statusColors[task.status]} p-6 group
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <button
            onClick={handleToggleComplete}
            className="mt-1 text-gray-400 hover:text-blue-600 transition-colors"
          >
            {task.completed ? (
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <h3 className={`
              font-medium text-gray-900 dark:text-white mb-2
              ${task.completed ? 'line-through text-gray-500' : ''}
            `}>
              {task.title}
            </h3>
            {task.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                {task.description}
              </p>
            )}
            
            <div className="flex items-center flex-wrap gap-2 mb-3">
              {category && (
                <span 
                  className="px-2 py-1 text-xs rounded-full text-white font-medium"
                  style={{ backgroundColor: category.color }}
                >
                  {category.name}
                </span>
              )}
              
              {project && (
                <span 
                  className="px-2 py-1 text-xs rounded-full text-white font-medium"
                  style={{ backgroundColor: project.color }}
                >
                  📁 {project.name}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-4 text-xs">
              {task.priority && (
                <span className={`
                  px-2 py-1 rounded-full font-medium
                  ${priorityColors[task.priority]}
                `}>
                  <Flag className="w-3 h-3 inline mr-1" />
                  {priorityLabels[task.priority]}
                </span>
              )}
              
              {task.dueDate && (
                <div className="flex items-center text-gray-500 dark:text-gray-400">
                  <Calendar className="w-3 h-3 mr-1" />
                  {format(new Date(task.dueDate), 'dd MMM', { locale: fr })}
                </div>
              )}
              
              <div className="flex items-center text-gray-500 dark:text-gray-400">
                <Clock className="w-3 h-3 mr-1" />
                {format(new Date(task.createdAt), 'dd/MM/yyyy')}
              </div>
            </div>
            
            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {task.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};