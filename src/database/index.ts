import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import { models } from './models';

// Create the SQLite adapter
const adapter = new SQLiteAdapter({
  schema,
  // Optional: migrations if you want to support schema updates
  // migrations,
  jsi: true, // Use JSI for better performance (requires new architecture)
  onSetUpError: (error) => {
    console.error('Database setup error:', error);
  },
});

// Create the database
export const database = new Database({
  adapter,
  modelClasses: models,
});

export default database;
