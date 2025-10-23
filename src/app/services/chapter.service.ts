import { Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, orderBy, DocumentReference } from '@angular/fire/firestore';
import { Chapter } from '../models/chapter.model';
import { Observable, from, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChapterService {
  private collectionName = 'chapters';

  constructor(private firestore: Firestore) {}

  getChapters(): Observable<Chapter[]> {
    const chaptersRef = collection(this.firestore, this.collectionName);
    const q = query(chaptersRef, orderBy('order', 'asc'));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Chapter)))
    );
  }

  getChapter(id: string): Observable<Chapter | undefined> {
    const docRef = doc(this.firestore, this.collectionName, id);
    return from(getDoc(docRef)).pipe(
      map(docSnap => docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Chapter : undefined)
    );
  }

  async addChapter(chapter: Chapter): Promise<string> {
    const chaptersRef = collection(this.firestore, this.collectionName);
    chapter.createdAt = new Date();
    chapter.updatedAt = new Date();
    const docRef = await addDoc(chaptersRef, chapter);
    return docRef.id;
  }

  async updateChapter(id: string, chapter: Partial<Chapter>): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    chapter.updatedAt = new Date();
    await updateDoc(docRef, chapter as any);
  }

  async deleteChapter(id: string): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    await deleteDoc(docRef);
  }
}
