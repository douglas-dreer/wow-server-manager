export function formatUptime(seconds?: number): string {
  if (seconds === undefined || seconds < 0) return '-';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

const EDITABLE_PREFIXES = ['Rate.', 'Motd', 'RealmID', 'WorldServerPort', 'MaxPlayerLevel'];

export function isEditableKey(key: string): boolean {
  return EDITABLE_PREFIXES.some((prefix) => key.toLowerCase().startsWith(prefix.toLowerCase()));
}

export function filterEditable(entries: Record<string, { value: string }>): Array<{ key: string; value: string }> {
  return Object.entries(entries)
    .filter(([key]) => isEditableKey(key))
    .map(([key, entry]) => ({ key, value: entry.value }))
    .sort((a, b) => a.key.localeCompare(b.key));
}
