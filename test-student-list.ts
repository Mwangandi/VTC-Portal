import { ConfigService } from '@nestjs/config';
import { FrappeService } from './vtc-nest/src/frappe/frappe.service';

const config = new ConfigService({
  frappe: {
    baseUrl: process.env.FRAPPE_BASE_URL || 'http://45.90.123.75:8002',
    apiKey: process.env.FRAPPE_API_KEY || '4368b64a5f1c4ef',
    apiSecret: process.env.FRAPPE_API_SECRET || '827088c92d93495',
    username: process.env.FRAPPE_USER || 'pattersonroge12@gmail.com',
    password: process.env.FRAPPE_PASS || '**88Donda',
  },
});

const frappe = new FrappeService(config);
frappe.onModuleInit();

async function run() {
  console.log('\n--- FETCHING EXISTING VTC STUDENTS ---');
  try {
    const res = await frappe.listDocs<any>('VTC Student', {
      limit_page_length: 5,
    });
    console.log(`Success! Found ${res?.length} student records.`);
    if (res && res.length > 0) {
      console.log('Sample student 0 basic list item name:', res[0].name);
      
      // Fetch the full details of the first student
      const fullStudent = await frappe.getDoc<any>('VTC Student', res[0].name);
      console.log('Full VTC Student Doc detailed fields:');
      console.log(JSON.stringify(fullStudent, null, 2));
    }
  } catch (err: any) {
    console.error('Failed to query VTC Student records:', err.message || err);
  }
}

run();
