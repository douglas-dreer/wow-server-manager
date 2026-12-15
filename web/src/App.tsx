import { useCallback, useEffect, useState } from 'react';

import { api, type Account, type ServiceStatus } from './api';
import { filterEditable, formatUptime } from './lib';

type Tab = 'config' | 'services' | 'accounts';

const CONFIG_NAMES = ['worldserver', 'authserver'] as const;

export default function App() {
  const [tab, setTab] = useState<Tab>('config');
  const [configName, setConfigName] = useState<(typeof CONFIG_NAMES)[number]>('worldserver');
  const [entries, setEntries] = useState<Array<{ key: string; value: string }>>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [services, setServices] = useState<Record<string, ServiceStatus>>({});
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [newAccount, setNewAccount] = useState({ username: '', password: '', gmlevel: 0 });
  const [message, setMessage] = useState('');

  const loadConfig = useCallback(async () => {
    try {
      const config = await api.getConfig(configName);
      setEntries(filterEditable(config.entries));
      setDraft({});
    } catch (error) {
      setMessage((error as Error).message);
    }
  }, [configName]);

  const loadServices = useCallback(async () => {
    try {
      setServices(await api.services());
    } catch (error) {
      setMessage((error as Error).message);
    }
  }, []);

  const loadAccounts = useCallback(async () => {
    try {
      setAccounts(await api.accounts());
    } catch (error) {
      setMessage((error as Error).message);
    }
  }, []);

  useEffect(() => {
    if (tab === 'config') void loadConfig();
    if (tab === 'services') void loadServices();
    if (tab === 'accounts') void loadAccounts();
  }, [tab, loadConfig, loadServices, loadAccounts]);

  async function save() {
    try {
      await api.saveConfig(configName, draft);
      setMessage(`${Object.keys(draft).length} opcao(oes) salvas em ${configName}.conf`);
      await loadConfig();
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function serviceAction(name: string, action: 'start' | 'stop') {
    try {
      const result = await api.serviceAction(name, action);
      setMessage(result.message);
      await loadServices();
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function createAccount() {
    try {
      await api.createAccount(newAccount);
      setMessage(`Conta ${newAccount.username} criada.`);
      setNewAccount({ username: '', password: '', gmlevel: 0 });
      await loadAccounts();
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <div className="app">
      <header>
        <h1>WoW Server Manager</h1>
        <nav>
          <button className={tab === 'config' ? 'active' : ''} onClick={() => setTab('config')}>Configuração</button>
          <button className={tab === 'services' ? 'active' : ''} onClick={() => setTab('services')}>Servidores</button>
          <button className={tab === 'accounts' ? 'active' : ''} onClick={() => setTab('accounts')}>Contas</button>
        </nav>
      </header>

      {message && <p className="message">{message}</p>}

      {tab === 'config' && (
        <section>
          <select value={configName} onChange={(e) => setConfigName(e.target.value as typeof configName)}>
            {CONFIG_NAMES.map((name) => <option key={name} value={name}>{name}.conf</option>)}
          </select>

          <table>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.key}>
                  <td>{entry.key}</td>
                  <td>
                    <input
                      value={draft[entry.key] ?? entry.value}
                      onChange={(e) => setDraft({ ...draft, [entry.key]: e.target.value })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button disabled={Object.keys(draft).length === 0} onClick={() => void save()}>Salvar</button>
        </section>
      )}

      {tab === 'services' && (
        <section>
          {['authserver', 'worldserver'].map((name) => {
            const status = services[name];
            return (
              <div className="card" key={name}>
                <h2>{name}</h2>
                <p>estado: <strong>{status?.state ?? '-'}</strong> {status?.pid ? `(pid ${status.pid})` : ''}</p>
                <p>uptime: {formatUptime(status?.uptimeSeconds)}</p>
                <button onClick={() => void serviceAction(name, 'start')}>Iniciar</button>
                <button onClick={() => void serviceAction(name, 'stop')}>Parar</button>
              </div>
            );
          })}
          <button onClick={() => void loadServices()}>Atualizar</button>
        </section>
      )}

      {tab === 'accounts' && (
        <section>
          <table>
            <thead><tr><th>ID</th><th>Usuário</th><th>GM</th><th>Último login</th></tr></thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td>{account.id}</td>
                  <td>{account.username}</td>
                  <td>{account.gmlevel}</td>
                  <td>{account.last_login ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Nova conta</h2>
          <input placeholder="usuário" value={newAccount.username} onChange={(e) => setNewAccount({ ...newAccount, username: e.target.value })} />
          <input placeholder="senha" type="password" value={newAccount.password} onChange={(e) => setNewAccount({ ...newAccount, password: e.target.value })} />
          <input placeholder="GM level" type="number" value={newAccount.gmlevel} onChange={(e) => setNewAccount({ ...newAccount, gmlevel: Number(e.target.value) })} />
          <button onClick={() => void createAccount()}>Criar</button>
        </section>
      )}
    </div>
  );
}
