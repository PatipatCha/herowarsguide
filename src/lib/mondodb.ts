import { MongoClient, MongoClientOptions } from 'mongodb';
import { attachDatabasePool } from '@vercel/functions';

var MONGODB_URI="TU9OR09EQl9VUkk9Im1vbmdvZGIrc3J2Oi8vVmVyY2VsLUFkbWluLXBhdGlwYXRkZXYtaGVyb3dhcnM6OGVra1Q4Y3A2UGh2NUlzM0BwYXRpcGF0ZGV2LWhlcm93YXJzLjZlaWI4ejgubW9uZ29kYi5uZXQvP3JldHJ5V3JpdGVzPXRydWUmdz1tYWpvcml0eSI="

function decodeBase64(encodedString: string): string {
  // สร้าง Buffer จาก string ที่เข้ารหัสแบบ base64
  const buffer = Buffer.from(encodedString, 'base64');
  // แปลง Buffer กลับเป็น string แบบ utf-8
  return buffer.toString('utf-8');
}

var mONGODBuRI = decodeBase64(MONGODB_URI);

const uri = mONGODBuRI;
const options: MongoClientOptions = {
  appName: "devrel.vercel.integration",
};

let client: MongoClient;

if (uri) {
  
    // In production mode, it's best to not use a global variable.
    client = new MongoClient(uri, options);
    
    // Attach the client to ensure proper cleanup on function suspension
    attachDatabasePool(client);

}

// Export a module-scoped MongoClient. By doing this in a
// separate module, the client can be shared across functions.
export default client; 