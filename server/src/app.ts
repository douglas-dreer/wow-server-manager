import cors from 'cors';
import express, { type Express } from 'express';

import type { AccountService } from './accounts.js';
import { loadConfig, saveConfig, setValue, type ConfigFile } from './config.js';
import type { ProcessManager, ServiceName } from './process-manager.js';

export interface AppDependencies {
  configs: Map<string, string>; // nome logico -> caminho do .conf
  processManager?: ProcessManager;
  accounts?: AccountService;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const loaded = new Map<string, ConfigFile>();

  async function getConfig(name: string): Promise<ConfigFile> {
    const cached = loaded.get(name);
    if (cached) return cached;
    const path = deps.configs.get(name);
    if (!path) throw new Error(`config desconhecida: ${name}`);
    const config = await loadConfig(path);
    loaded.set(name, config);
    return config;
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, uptime: process.uptime() });
  });

  app.get('/api/configs/:name', async (req, res, next) => {
    try {
      const config = await getConfig(req.params.name);
      res.json({ path: config.path, entries: Object.fromEntries(config.entries) });
    } catch (error) {
      next(error);
    }
  });

  app.put('/api/configs/:name', async (req, res, next) => {
    try {
      const updates = req.body as Record<string, string>;
      const config = await getConfig(req.params.name);
      for (const [key, value] of Object.entries(updates)) setValue(config, key, String(value));
      await saveConfig(config);
      res.json({ ok: true, updated: Object.keys(updates).length });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/services', (_req, res) => {
    const pm = deps.processManager;
    if (!pm) return res.status(503).json({ error: 'process manager indisponivel' });
    res.json({
      authserver: pm.status('authserver'),
      worldserver: pm.status('worldserver'),
    });
  });

  app.post('/api/services/:name/:action', (req, res) => {
    const pm = deps.processManager;
    if (!pm) return res.status(503).json({ error: 'process manager indisponivel' });
    const name = req.params.name as ServiceName;
    if (name !== 'authserver' && name !== 'worldserver') return res.status(400).json({ error: 'servico invalido' });
    const action = req.params.action;
    if (action === 'start') return res.json(pm.start(name));
    if (action === 'stop') return res.json(pm.stop(name));
    return res.status(400).json({ error: 'acao invalida' });
  });

  app.get('/api/accounts', async (_req, res, next) => {
    try {
      if (!deps.accounts) return res.status(503).json({ error: 'servico de contas indisponivel' });
      res.json(await deps.accounts.list());
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/accounts', async (req, res, next) => {
    try {
      if (!deps.accounts) return res.status(503).json({ error: 'servico de contas indisponivel' });
      const { username, password, gmlevel } = req.body as { username: string; password: string; gmlevel?: number };
      await deps.accounts.create(username, password, gmlevel ?? 0);
      res.status(201).json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

  app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    res.status(500).json({ error: error.message });
  });

  return app;
}
