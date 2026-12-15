import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { createApp } from '../src/app.js';

let configPath: string;

beforeEach(async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'wow-manager-'));
  configPath = path.join(dir, 'worldserver.conf');
  await writeFile(configPath, 'RealmID = 1\nMotd = "oi"\n', 'utf8');
});

describe('API', () => {
  it('responde health', async () => {
    const app = createApp({ configs: new Map([['worldserver', configPath]]) });
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
  });

  it('le e salva configuracao', async () => {
    const app = createApp({ configs: new Map([['worldserver', configPath]]) });
    const read = await request(app).get('/api/configs/worldserver');
    expect(read.status).toBe(200);
    expect(read.body.entries.Motd.value).toBe('oi');

    const update = await request(app).put('/api/configs/worldserver').send({ Motd: 'bem-vindo', RealmID: '2' });
    expect(update.status).toBe(200);
    expect(update.body.updated).toBe(2);

    const saved = await readFile(configPath, 'utf8');
    expect(saved).toContain('Motd = "bem-vindo"');
    expect(saved).toContain('RealmID = 2');
  });

  it('retorna 503 sem process manager', async () => {
    const app = createApp({ configs: new Map([['worldserver', configPath]]) });
    const response = await request(app).get('/api/services');
    expect(response.status).toBe(503);
  });

  it('rejeita config desconhecida', async () => {
    const app = createApp({ configs: new Map([['worldserver', configPath]]) });
    const response = await request(app).get('/api/configs/inexistente');
    expect(response.status).toBe(500);
  });
});
