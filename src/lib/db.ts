import { JSONFile, Low } from 'lowdb';
import path from 'path';

export type Admin = {
  id: string;
  adminName: string;
  pin: string;
};

type Data = {
  superAdmin: {
    pin: string;
  };
  admins: Admin[];
};

const defaultData: Data = {
  superAdmin: {
    pin: '123456',
  },
  admins: [
    { id: '1', adminName: 'Default Admin 1', pin: '111111' },
    { id: '2', adminName: 'Default Admin 2', pin: '222222' },
  ],
};

const isProduction = process.env.NODE_ENV === 'production';
let filePath: string;

if (isProduction) {
  // In a serverless environment, use the temporary directory for writes.
  filePath = '/tmp/db.json';
} else {
  // In development, use a local file in the project root.
  filePath = path.join(process.cwd(), 'db.json');
}

const adapter = new JSONFile<Data>(filePath);
const db = new Low<Data>(adapter, defaultData);

async function initializeDb() {
  try {
    await db.read();
    if (db.data === null) {
      db.data = defaultData;
      await db.write();
    }
  } catch (e: any) {
    // If the file doesn't exist, LowDB throws an error.
    // In this case, we initialize it with default data.
    if (e.code === 'ENOENT' || db.data === null) {
      db.data = defaultData;
      await db.write();
    } else {
      console.error('Failed to initialize database:', e);
      throw e;
    }
  }
}

// Initialize the database when the module is loaded.
initializeDb().catch(console.error);

export { db };
