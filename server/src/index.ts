import path from 'node:path';

import { AccountService } from './accounts.js';
import { createApp } from './app.js';
import { ProcessManager } from './process-manager.js';

const ROOT = process.env.WOW_SERVER_ROOT ?? '/home/soejin/azerothcore/env/dist';
const PORT = Number(process.env.PORT ?? 4000);

const processManager = new ProcessManager({ binDir: path.join(ROOT, 'bin'), confDir: path.join(ROOT, 'etc') });
const accounts = new AccountService({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  soapUrl: process.env.SOAP_URL,
  soapUser: process.env.SOAP_USER,
  soapPassword: process.env.SOAP_PASSWORD,
});

const app = createApp({
  configs: new Map([
    ['worldserver', path.join(ROOT, 'etc', 'worldserver.conf')],
    ['authserver', path.join(ROOT, 'etc', 'authserver.conf')],
  ]),
  processManager,
  accounts,
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`wow-server-manager API em http://0.0.0.0:${PORT}`);
});
