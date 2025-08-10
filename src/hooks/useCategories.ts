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
import { Category } from '../types';
import { useAuth } from './useAuth';
import toast from 'react-hot-toast';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) {
      setCategories([]);
      setLoading(false);
      return;
    }

    try {
      const categoriesQuery = query(
        collection(db, 'categories'),
        where('userId', '==', currentUser.uid),
        orderBy('name', 'asc')
      );

      const unsubscribe = onSnapshot(
        categoriesQuery, 
        (snapshot) => {
          const categoriesData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
          })) as Category[];
          
          setCategories(categoriesData);
          setLoading(false);
        },
        (error) => {
          console.error('Categories snapshot listener error:', error);
          setCategories([]);
          setLoading(false);
        }
      );

      return unsubscribe;
    } catch (error: any) {
      console.error('Error setting up categories listener:', error);
      setCategories([]);
      setLoading(false);
    }
  }, [currentUser]);

  const addCategory = async (categoryData: Omit<Category, 'id' | 'userId' | 'createdAt' | 'taskCount'>) => {
    if (!currentUser) return;

    try {
      await addDoc(collection(db, 'categories'), {
        ...categoryData,
        userId: currentUser.uid,
        taskCount: 0,
        createdAt: serverTimestamp()
      });
      toast.success('Catégorie créée avec succès !');
    } catch (error: any) {
      console.error('Error adding category:', error);
      toast.error('Erreur lors de la création de la catégorie');
    }
  };

  const updateCategory = async (categoryId: string, updates: Partial<Category>) => {
    try {
      const categoryRef = doc(db, 'categories', categoryId);
      await updateDoc(categoryRef, updates);
      toast.success('Catégorie mise à jour !');
    } catch (error) {
      console.error('Error updating category:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const deleteCategory = async (categoryId: string) => {
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
      toast.success('Catégorie supprimée !');
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  return {
    categories,
    loading,
    addCategory,
    updateCategory,
    deleteCategory
  };
};