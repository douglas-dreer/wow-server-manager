import { readFile, writeFile } from 'node:fs/promises';

export interface ConfigEntry {
  key: string;
  value: string;
  comment?: string;
}

export interface ConfigFile {
  path: string;
  lines: string[];
  entries: Map<string, ConfigEntry>;
}

const ASSIGNMENT = /^\s*([A-Za-z0-9_.]+)\s*=\s*(.*?)\s*$/;

export function parseConfig(path: string, content: string): ConfigFile {
  const lines = content.split(/\r?\n/);
  const entries = new Map<string, ConfigEntry>();

  for (const line of lines) {
    if (/^\s*#/.test(line) || line.trim() === '') continue;
    const match = ASSIGNMENT.exec(line);
    if (!match) continue;
    const [, key, rawValue] = match;
    const value = unquote(rawValue);
    entries.set(key, { key, value });
  }

  return { path, lines, entries };
}

function unquote(value: string): string {
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1);
  }
  return value;
}

function format(value: string): string {
  if (/^-?\d+(\.\d+)?$/.test(value)) return value;
  return `"${value.replace(/"/g, '\\"')}"`;
}

export function setValue(config: ConfigFile, key: string, value: string): void {
  const entry = config.entries.get(key);
  if (entry) {
    entry.value = value;
    config.lines = config.lines.map((line) => {
      const match = ASSIGNMENT.exec(line);
      return match && match[1] === key ? `${key} = ${format(value)}` : line;
    });
  } else {
    config.lines.push(`${key} = ${format(value)}`);
    config.entries.set(key, { key, value });
  }
}

export function render(config: ConfigFile): string {
  return config.lines.join('\n');
}

export async function loadConfig(path: string): Promise<ConfigFile> {
  return parseConfig(path, await readFile(path, 'utf8'));
}

export async function saveConfig(config: ConfigFile): Promise<void> {
  await writeFile(config.path, render(config), 'utf8');
}
