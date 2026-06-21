import { registerAs } from '@nestjs/config';

export default registerAs('frappe', () => ({
  baseUrl: process.env.FRAPPE_BASE_URL || 'http://45.90.123.75:8002',
  apiKey: process.env.FRAPPE_API_KEY || '',
  apiSecret: process.env.FRAPPE_API_SECRET || '',
  username: process.env.FRAPPE_USER || 'pattersonroge12@gmail.com',
  password: process.env.FRAPPE_PASS || '**88Donda',
}));
