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
 * IndexedDB configuration for youtube-ranker extension.
 * Version stays 1 — operator wipes `rankerDb` manually; stores recreate from this config.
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
