import { Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, orderBy } from '@angular/fire/firestore';
import { Character } from '../models/character.model';
import { Observable, from, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CharacterService {
  private collectionName = 'characters';

  constructor(private firestore: Firestore) {}

  getCharacters(): Observable<Character[]> {
    const charactersRef = collection(this.firestore, this.collectionName);
    const q = query(charactersRef, orderBy('name', 'asc'));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Character)))
    );
  }

  getCharacter(id: string): Observable<Character | undefined> {
    const docRef = doc(this.firestore, this.collectionName, id);
    return from(getDoc(docRef)).pipe(
      map(docSnap => docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Character : undefined)
    );
  }

  async addCharacter(character: Character): Promise<string> {
    const charactersRef = collection(this.firestore, this.collectionName);
    character.createdAt = new Date();
    character.updatedAt = new Date();
    const docRef = await addDoc(charactersRef, character);
    return docRef.id;
  }

  async updateCharacter(id: string, character: Partial<Character>): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    character.updatedAt = new Date();
    await updateDoc(docRef, character as any);
  }

  async deleteCharacter(id: string): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    await deleteDoc(docRef);
  }
}
