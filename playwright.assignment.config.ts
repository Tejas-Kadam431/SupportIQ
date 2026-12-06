import { defineConfig } from '@playwright/test';
const database = process.env.E2E_DATABASE_URL;
if (!database || new URL(database).hostname !== '127.0.0.1' || !new URL(database).pathname.includes('assignment')) throw new Error('Provide a loopback-only E2E_DATABASE_URL with an assignment database name');
Object.assign(process.env, { NODE_ENV:'test', PORT:'55501', CLIENT_URL:'http://127.0.0.1:55502', DATABASE_URL:database,
 REDIS_URL:'redis://127.0.0.1:55444', JWT_ACCESS_SECRET:'assignment-local-browser-test-only', OPENAI_API_KEY:'', GEMINI_API_KEY:'',
 SUPPORTIQ_REGISTRATION_ORG_SLUG:'assignment-browser', SUPPORTIQ_EMBEDDED_WORKER:'false', KNOWLEDGE_STORAGE:'filesystem',
 VITE_API_BASE_URL:'http://127.0.0.1:55501/api/v1', VITE_SOCKET_URL:'http://127.0.0.1:55501' });
export default defineConfig({testDir:'./e2e-assignment',workers:1,retries:0,timeout:60000,use:{channel:process.env.E2E_BROWSER_CHANNEL,baseURL:'http://127.0.0.1:55502',viewport:{width:1280,height:900}},
 webServer:[
 {command:'node dist/src/server.js',cwd:'apps/api',url:'http://127.0.0.1:55501/health/live',reuseExistingServer:false},
 {command:'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 55502 --strictPort',cwd:'apps/client',url:'http://127.0.0.1:55502',reuseExistingServer:false}
 ]});
