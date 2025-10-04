import { JSONFileSyncPreset } from 'lowdb/node';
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

const db = JSONFileSyncPreset<Data>(filePath, defaultData);
db.write()

export { db };
