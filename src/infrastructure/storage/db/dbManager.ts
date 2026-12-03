import { DB_CONFIG, type StoreConfig } from './dbConfig';

/**
 * Manages IndexedDB connection and initialization for rankerDb
 */
export class DbManager {
	private _instance: IDBDatabase | null = null;
	private _initPromise: Promise<IDBDatabase> | null = null;

	/**
	 * Get the database instance, initializes if needed
	 * Handles concurrent calls by reusing the same initialization promise
	 */
	async getDB(): Promise<IDBDatabase> {
		if (this._instance) {
			return this._instance;
		}

		if (this._initPromise) {
			return this._initPromise;
		}

		this._initPromise = new Promise<IDBDatabase>((resolve, reject) => {
			const request = indexedDB.open(DB_CONFIG.name, DB_CONFIG.version);

			request.onerror = () => {
				reject(new Error(`Failed to open IndexedDB: ${request.error}`));
			};

			request.onsuccess = () => {
				this._instance = request.result;
				resolve(this._instance);
			};

			request.onupgradeneeded = (event) => {
				const db = (event.target as IDBOpenDBRequest).result;
				const tx = (event.target as IDBOpenDBRequest).transaction!;

				this.ensureStore(db, tx, 'authorReviews', DB_CONFIG.stores.authorReviews);
				this.ensureStore(db, tx, 'videoReviews', DB_CONFIG.stores.videoReviews);
			};
		});

		return this._initPromise;
	}

	private ensureStore(
		db: IDBDatabase,
		tx: IDBTransaction,
		storeName: keyof typeof DB_CONFIG.stores,
		config: StoreConfig
	): void {
		let store: IDBObjectStore;
		if (!db.objectStoreNames.contains(storeName)) {
			store = db.createObjectStore(storeName, { keyPath: config.keyPath });
		} else {
			store = tx.objectStore(storeName);
		}

		for (const index of config.indexes) {
			if (!store.indexNames.contains(index.name)) {
				store.createIndex(index.name, index.keyPath, index.options);
			}
		}

		const configIndexNames = config.indexes.map((i) => i.name);
		for (const existingIndex of Array.from(store.indexNames)) {
			if (!configIndexNames.includes(existingIndex)) {
				store.deleteIndex(existingIndex);
			}
		}
	}

	/**
	 * Close the database connection
	 */
	close(): void {
		if (this._instance) {
			this._instance.close();
			this._instance = null;
			this._initPromise = null;
		}
	}
}

/**
 * Singleton instance
 */
export const dbManager = new DbManager();
