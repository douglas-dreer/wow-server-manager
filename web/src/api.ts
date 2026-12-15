export interface ConfigResponse {
  path: string;
  entries: Record<string, { key: string; value: string }>;
}

export interface ServiceStatus {
  state: 'stopped' | 'running' | 'starting';
  pid?: number;
  uptimeSeconds?: number;
}

export interface Account {
  id: number;
  username: string;
  gmlevel: number;
  last_login: string | null;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export const api = {
  getConfig: (name: string) => request<ConfigResponse>(`/api/configs/${name}`),
  saveConfig: (name: string, updates: Record<string, string>) =>
    request<{ ok: boolean }>(`/api/configs/${name}`, { method: 'PUT', body: JSON.stringify(updates) }),
  services: () => request<Record<'authserver' | 'worldserver', ServiceStatus>>('/api/services'),
  serviceAction: (name: string, action: 'start' | 'stop') =>
    request<{ ok: boolean; message: string }>(`/api/services/${name}/${action}`, { method: 'POST' }),
  accounts: () => request<Account[]>('/api/accounts'),
  createAccount: (body: { username: string; password: string; gmlevel: number }) =>
    request<{ ok: boolean }>('/api/accounts', { method: 'POST', body: JSON.stringify(body) }),
};
