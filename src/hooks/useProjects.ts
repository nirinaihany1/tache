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
import { Project } from '../types';
import { useAuth } from './useAuth';
import toast from 'react-hot-toast';

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) {
      setProjects([]);
      setLoading(false);
      return;
    }

    try {
      const projectsQuery = query(
        collection(db, 'projects'),
        where('userId', '==', currentUser.uid),
        orderBy('name', 'asc')
      );

      const unsubscribe = onSnapshot(
        projectsQuery, 
        (snapshot) => {
          const projectsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
          })) as Project[];
          
          setProjects(projectsData);
          setLoading(false);
        },
        (error) => {
          console.error('Projects snapshot listener error:', error);
          setProjects([]);
          setLoading(false);
        }
      );

      return unsubscribe;
    } catch (error: any) {
      console.error('Error setting up projects listener:', error);
      setProjects([]);
      setLoading(false);
    }
  }, [currentUser]);

  const addProject = async (projectData: Omit<Project, 'id' | 'userId' | 'createdAt' | 'taskCount' | 'completedCount'>) => {
    if (!currentUser) return;

    try {
      await addDoc(collection(db, 'projects'), {
        ...projectData,
        userId: currentUser.uid,
        taskCount: 0,
        completedCount: 0,
        createdAt: serverTimestamp()
      });
      toast.success('Projet créé avec succès !');
    } catch (error: any) {
      console.error('Error adding project:', error);
      toast.error('Erreur lors de la création du projet');
    }
  };

  const updateProject = async (projectId: string, updates: Partial<Project>) => {
    try {
      const projectRef = doc(db, 'projects', projectId);
      await updateDoc(projectRef, updates);
      toast.success('Projet mis à jour !');
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      await deleteDoc(doc(db, 'projects', projectId));
      toast.success('Projet supprimé !');
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  return {
    projects,
    loading,
    addProject,
    updateProject,
    deleteProject
  };
};