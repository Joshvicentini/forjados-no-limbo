import { Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, orderBy } from '@angular/fire/firestore';
import { Location } from '../models/location.model';
import { Observable, from, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private collectionName = 'locations';

  constructor(private firestore: Firestore) {}

  getLocations(): Observable<Location[]> {
    const locationsRef = collection(this.firestore, this.collectionName);
    const q = query(locationsRef, orderBy('name', 'asc'));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Location)))
    );
  }

  getLocation(id: string): Observable<Location | undefined> {
    const docRef = doc(this.firestore, this.collectionName, id);
    return from(getDoc(docRef)).pipe(
      map(docSnap => docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Location : undefined)
    );
  }

  async addLocation(location: Location): Promise<string> {
    const locationsRef = collection(this.firestore, this.collectionName);
    location.createdAt = new Date();
    location.updatedAt = new Date();
    const docRef = await addDoc(locationsRef, location);
    return docRef.id;
  }

  async updateLocation(id: string, location: Partial<Location>): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    location.updatedAt = new Date();
    await updateDoc(docRef, location as any);
  }

  async deleteLocation(id: string): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    await deleteDoc(docRef);
  }
}
