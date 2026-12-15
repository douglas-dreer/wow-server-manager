import mysql, { type Pool } from 'mysql2/promise';

export interface AccountRow {
  id: number;
  username: string;
  gmlevel: number;
  last_login: string | null;
}

export interface AccountServiceOptions {
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
  soapUrl?: string;
  soapUser?: string;
  soapPassword?: string;
}

// Consulta contas no acore_auth e cria/altera via SOAP do worldserver
// (mesma via dos comandos administrativos, mantendo o hash SRP6 correto).
export class AccountService {
  private readonly pool: Pool;
  private readonly soapUrl: string;
  private readonly soapUser: string;
  private readonly soapPassword: string;

  constructor(options: AccountServiceOptions = {}) {
    this.pool = mysql.createPool({
      host: options.host ?? '127.0.0.1',
      port: options.port ?? 3306,
      user: options.user ?? 'acore',
      password: options.password ?? 'acore',
      database: options.database ?? 'acore_auth',
      connectionLimit: 4,
    });
    this.soapUrl = options.soapUrl ?? 'http://127.0.0.1:7878/';
    this.soapUser = options.soapUser ?? 'admin';
    this.soapPassword = options.soapPassword ?? 'admin';
  }

  async list(): Promise<AccountRow[]> {
    const [rows] = await this.pool.query(
      `SELECT a.id, a.username, COALESCE(MAX(g.SecurityLevel), 0) AS gmlevel, a.last_login
       FROM account a
       LEFT JOIN account_access g ON g.AccountID = a.id
       GROUP BY a.id, a.username, a.last_login
       ORDER BY a.id`
    );
    return (rows as Array<Record<string, unknown>>).map((row) => ({
      id: Number(row.id),
      username: String(row.username),
      gmlevel: Number(row.gmlevel),
      last_login: row.last_login ? String(row.last_login) : null,
    }));
  }

  async execute(command: string): Promise<string> {
    const body = `<?xml version="1.0" encoding="utf-8"?>
<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns1="urn:AC">
  <SOAP-ENV:Body>
    <ns1:executeCommand><command>${escapeXml(command)}</command></ns1:executeCommand>
  </SOAP-ENV:Body>
</SOAP-ENV:Envelope>`;

    const response = await fetch(this.soapUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        Authorization: `Basic ${Buffer.from(`${this.soapUser}:${this.soapPassword}`).toString('base64')}`,
      },
      body,
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`SOAP ${response.status}: ${text.slice(0, 200)}`);
    return text;
  }

  async create(username: string, password: string, gmlevel = 0): Promise<void> {
    if (!/^[A-Za-z0-9_]{3,32}$/.test(username)) throw new Error('usuario invalido');
    if (password.length < 6) throw new Error('senha muito curta (minimo 6)');
    await this.execute(`account create ${username} ${password}`);
    if (gmlevel > 0) await this.execute(`account set gmlevel ${username} ${gmlevel} -1`);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      default: return '&quot;';
    }
  });
}
