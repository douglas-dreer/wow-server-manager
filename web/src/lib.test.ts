import { describe, expect, it } from 'vitest';

import { filterEditable, formatUptime, isEditableKey } from './lib';

describe('formatUptime', () => {
  it('formata segundos, minutos e horas', () => {
    expect(formatUptime(45)).toBe('45s');
    expect(formatUptime(125)).toBe('2m 5s');
    expect(formatUptime(3725)).toBe('1h 2m');
  });

  it('trata valores ausentes', () => {
    expect(formatUptime(undefined)).toBe('-');
    expect(formatUptime(-1)).toBe('-');
  });
});

describe('isEditableKey', () => {
  it('aceita chaves de configuracao expostas na GUI', () => {
    expect(isEditableKey('Rate.XP.Kill')).toBe(true);
    expect(isEditableKey('Motd')).toBe(true);
    expect(isEditableKey('WorldServerPort')).toBe(true);
  });

  it('rejeita chaves sensiveis', () => {
    expect(isEditableKey('LoginDatabaseInfo')).toBe(false);
    expect(isEditableKey('SOAP.Password')).toBe(false);
  });
});

describe('filterEditable', () => {
  it('filtra e ordena entradas', () => {
    const result = filterEditable({
      'Rate.XP.Kill': { value: '2' },
      LoginDatabaseInfo: { value: 'x' },
      Motd: { value: 'bem-vindo' },
    });
    expect(result.map((entry) => entry.key)).toEqual(['Motd', 'Rate.XP.Kill']);
  });
});
