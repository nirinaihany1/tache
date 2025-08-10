import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Task } from '../types';
import { useAuth } from './useAuth';
import toast from 'react-hot-toast';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      const tasksQuery = query(
        collection(db, 'tasks'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(
        tasksQuery, 
        (snapshot) => {
          const tasksData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
            updatedAt: doc.data().updatedAt?.toDate() || new Date(),
            dueDate: doc.data().dueDate?.toDate() || null,
          })) as Task[];
          
          setTasks(tasksData);
          setLoading(false);
        },
        (error) => {
          console.error('Firestore snapshot listener error:', error);
          if (error.code === 'permission-denied') {
            console.warn('Firestore permissions not configured. Tasks will not be synchronized.');
            // Don't show error toast for permission issues, just log and continue
          } else if (error.code === 'failed-precondition' && error.message.includes('index')) {
            console.warn('Firestore index requis. Créez l\'index composite pour la collection "tasks":', error.message);
            toast.error('Index Firestore manquant. Veuillez créer l\'index composite requis ou cliquer sur le lien dans la console.');
          } else {
            toast.error('Erreur lors du chargement des tâches');
          }
          setTasks([]);
          setLoading(false);
        }
      );

      return unsubscribe;
    } catch (error: any) {
      console.error('Error setting up tasks listener:', error);
      if (error.code === 'permission-denied') {
        console.warn('Firestore permissions not configured. Tasks will not be synchronized.');
      } else if (error.code === 'failed-precondition' && error.message.includes('index')) {
        console.warn('Firestore index requis. Créez l\'index composite pour la collection "tasks":', error.message);
        toast.error('Index Firestore manquant. Veuillez créer l\'index composite requis.');
      } else {
        toast.error('Erreur lors de l\'initialisation des tâches');
      }
      setTasks([]);
      setLoading(false);
    }
  }, [currentUser]);

  const addTask = async (taskData: Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!currentUser) return;

    try {
      await addDoc(collection(db, 'tasks'), {
        ...taskData,
        userId: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null
      });
      toast.success('Tâche créée avec succès !');
    } catch (error: any) {
      console.error('Error adding task:', error);
      if (error.code === 'permission-denied') {
        console.warn('Firestore permissions not configured. Task creation failed.');
        toast.error('Impossible de sauvegarder la tâche. Veuillez configurer Firebase.');
      } else {
        toast.error('Erreur lors de la création de la tâche');
      }
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, {
        ...updates,
        updatedAt: serverTimestamp(),
        dueDate: updates.dueDate ? new Date(updates.dueDate) : null
      });
      toast.success('Tâche mise à jour !');
    } catch (error) {
      console.error('Error updating task:', error);
      if (error.code === 'permission-denied') {
        toast.error('Permissions insuffisantes pour modifier cette tâche.');
      } else {
        toast.error('Erreur lors de la mise à jour');
      }
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
      toast.success('Tâche supprimée !');
    } catch (error) {
      console.error('Error deleting task:', error);
      if (error.code === 'permission-denied') {
        toast.error('Permissions insuffisantes pour supprimer cette tâche.');
      } else {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const toggleTaskStatus = async (taskId: string, completed: boolean) => {
    try {
      const newStatus = completed ? 'completed' : 'todo';
      await updateTask(taskId, { completed, status: newStatus });
    } catch (error) {
      console.error('Error toggling task status:', error);
    }
  };

  return {
    tasks,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus
  };
};