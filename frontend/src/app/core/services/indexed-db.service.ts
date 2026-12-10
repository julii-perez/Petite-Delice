import { Injectable } from '@angular/core';
import { Recipe } from '../models/recipe.model';

export interface MediaRecord {
  id: string;
  dataUrl: string;
  name: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class IndexedDbService {
  private readonly dbName = 'petite_delice_db';
  private readonly dbVersion = 1;
  private dbPromise: Promise<IDBDatabase> | null = null;

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB no está disponible en este navegador.'));
        return;
      }

      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('recipes')) {
          db.createObjectStore('recipes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('media')) {
          db.createObjectStore('media', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('No se pudo abrir IndexedDB.'));
    });

    return this.dbPromise;
  }

  async getAllRecipes(): Promise<Recipe[]> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('recipes', 'readonly');
      const store = tx.objectStore('recipes');
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as Recipe[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  }

  async saveRecipe(recipe: Recipe): Promise<void> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('recipes', 'readwrite');
      tx.objectStore('recipes').put(recipe);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async saveManyRecipes(recipes: Recipe[]): Promise<void> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('recipes', 'readwrite');
      const store = tx.objectStore('recipes');
      for (const recipe of recipes) {
        store.put(recipe);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async deleteRecipe(id: string): Promise<void> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('recipes', 'readwrite');
      tx.objectStore('recipes').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async clearRecipes(): Promise<void> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('recipes', 'readwrite');
      tx.objectStore('recipes').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async saveMedia(record: MediaRecord): Promise<void> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('media', 'readwrite');
      tx.objectStore('media').put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getMedia(id: string): Promise<MediaRecord | undefined> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('media', 'readonly');
      const req = tx.objectStore('media').get(id);
      req.onsuccess = () => resolve(req.result as MediaRecord | undefined);
      req.onerror = () => reject(req.error);
    });
  }

  async getAllMedia(): Promise<MediaRecord[]> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('media', 'readonly');
      const req = tx.objectStore('media').getAll();
      req.onsuccess = () => resolve((req.result as MediaRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  }
}
