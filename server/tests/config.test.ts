import { describe, expect, it } from 'vitest';

import { parseConfig, render, setValue } from '../src/config.js';

const SAMPLE = `# comentario importante
RealmID = 1
Motd = "Bem-vindo ao servidor"
Rate.XP.Kill = 1

# secao qualquer
LoginDatabaseInfo = "127.0.0.1;3306;acore;acore;acore_auth"
`;

describe('config parser', () => {
  it('le chaves e remove aspas', () => {
    const config = parseConfig('/tmp/worldserver.conf', SAMPLE);
    expect(config.entries.get('RealmID')?.value).toBe('1');
    expect(config.entries.get('Motd')?.value).toBe('Bem-vindo ao servidor');
    expect(config.entries.get('LoginDatabaseInfo')?.value).toBe('127.0.0.1;3306;acore;acore;acore_auth');
  });

  it('atualiza valor existente preservando comentarios', () => {
    const config = parseConfig('/tmp/worldserver.conf', SAMPLE);
    setValue(config, 'Rate.XP.Kill', '3');
    const output = render(config);
    expect(output).toContain('Rate.XP.Kill = 3');
    expect(output).toContain('# comentario importante');
    expect(output).toContain('# secao qualquer');
  });

  it('adiciona chave inexistente ao final', () => {
    const config = parseConfig('/tmp/worldserver.conf', SAMPLE);
    setValue(config, 'Rate.Money', '2');
    expect(render(config).trim().endsWith('Rate.Money = 2')).toBe(true);
  });

  it('escapa valores com espacos entre aspas', () => {
    const config = parseConfig('/tmp/worldserver.conf', SAMPLE);
    setValue(config, 'Motd', 'novo motd');
    expect(render(config)).toContain('Motd = "novo motd"');
  });
});
