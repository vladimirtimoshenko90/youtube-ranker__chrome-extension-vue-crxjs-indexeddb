/**
 * Database configuration for the ranker IndexedDB (authorReviews + videoReviews).
 */

export interface StoreIndexConfig {
	name: string;
	keyPath: string | string[];
	options?: IDBIndexParameters;
}

export interface StoreConfig {
	keyPath: string;
	indexes: StoreIndexConfig[];
}

export interface DbConfig {
	name: string;
	version: number;
	stores: {
		authorReviews: StoreConfig;
		videoReviews: StoreConfig;
	};
}

/**
 * Version tracks the IndexedDB schema and exported backup representation.
 * Increment it for incompatible changes to either contract.
 */
export const DB_CONFIG: DbConfig = {
	name: 'rankerDb',
	version: 1,
	stores: {
		authorReviews: {
			keyPath: 'alias',
			indexes: [
				{
					name: 'name',
					keyPath: 'name',
					options: { unique: false }
				}
			]
		},
		videoReviews: {
			keyPath: 'id',
			indexes: [
				{
					name: 'authorAliases',
					keyPath: 'authorAliases',
					options: { unique: false, multiEntry: true }
				}
			]
		}
	}
};
