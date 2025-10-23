import { Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, orderBy } from '@angular/fire/firestore';
import { IndexCard } from '../models/index-card.model';
import { Observable, from, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IndexCardService {
  private collectionName = 'indexCards';

  constructor(private firestore: Firestore) {}

  getIndexCards(): Observable<IndexCard[]> {
    const cardsRef = collection(this.firestore, this.collectionName);
    const q = query(cardsRef, orderBy('createdAt', 'desc'));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as IndexCard)))
    );
  }

  getIndexCard(id: string): Observable<IndexCard | undefined> {
    const docRef = doc(this.firestore, this.collectionName, id);
    return from(getDoc(docRef)).pipe(
      map(docSnap => docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as IndexCard : undefined)
    );
  }

  async addIndexCard(card: IndexCard): Promise<string> {
    const cardsRef = collection(this.firestore, this.collectionName);
    card.createdAt = new Date();
    card.updatedAt = new Date();
    const docRef = await addDoc(cardsRef, card);
    return docRef.id;
  }

  async updateIndexCard(id: string, card: Partial<IndexCard>): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    card.updatedAt = new Date();
    await updateDoc(docRef, card as any);
  }

  async deleteIndexCard(id: string): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    await deleteDoc(docRef);
  }
}
