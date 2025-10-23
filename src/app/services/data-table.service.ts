import { Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, orderBy } from '@angular/fire/firestore';
import { DataTable } from '../models/data-table.model';
import { Observable, from, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataTableService {
  private collectionName = 'dataTables';

  constructor(private firestore: Firestore) {}

  getDataTables(): Observable<DataTable[]> {
    const tablesRef = collection(this.firestore, this.collectionName);
    const q = query(tablesRef, orderBy('name', 'asc'));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as DataTable)))
    );
  }

  getDataTable(id: string): Observable<DataTable | undefined> {
    const docRef = doc(this.firestore, this.collectionName, id);
    return from(getDoc(docRef)).pipe(
      map(docSnap => docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as DataTable : undefined)
    );
  }

  async addDataTable(table: DataTable): Promise<string> {
    const tablesRef = collection(this.firestore, this.collectionName);
    table.createdAt = new Date();
    table.updatedAt = new Date();
    const docRef = await addDoc(tablesRef, table);
    return docRef.id;
  }

  async updateDataTable(id: string, table: Partial<DataTable>): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    table.updatedAt = new Date();
    await updateDoc(docRef, table as any);
  }

  async deleteDataTable(id: string): Promise<void> {
    const docRef = doc(this.firestore, this.collectionName, id);
    await deleteDoc(docRef);
  }
}
