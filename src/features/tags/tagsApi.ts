import { addDoc, collection, deleteDoc, doc } from 'firebase/firestore';

import type { CategoryId } from '@/shared/categories';
import { db } from '@/shared/firebase';

export const createTag = (budgetId: string, categoryId: CategoryId, title: string, uid: string) =>
  addDoc(collection(db, 'budgets', budgetId, 'tags'), { categoryId, title, createdBy: uid });

export const removeTag = (budgetId: string, tagId: string) =>
  deleteDoc(doc(db, 'budgets', budgetId, 'tags', tagId));
