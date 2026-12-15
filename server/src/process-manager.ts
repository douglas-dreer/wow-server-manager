import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

export type ServiceName = 'authserver' | 'worldserver';
export type ServiceState = 'stopped' | 'running' | 'starting';

interface Managed {
  child?: ChildProcess;
  state: ServiceState;
  startedAt?: number;
}

export interface ProcessManagerOptions {
  binDir: string;
  confDir?: string;
}

export class ProcessManager {
  private readonly services = new Map<ServiceName, Managed>();
  private readonly binDir: string;
  private readonly confDir?: string;

  constructor(options: ProcessManagerOptions) {
    this.binDir = options.binDir;
    this.confDir = options.confDir;
    for (const name of ['authserver', 'worldserver'] as const) {
      this.services.set(name, { state: 'stopped' });
    }
  }

  executable(name: ServiceName): string {
    return path.join(this.binDir, process.platform === 'win32' ? `${name}.exe` : name);
  }

  status(name: ServiceName): { state: ServiceState; pid?: number; uptimeSeconds?: number } {
    const service = this.services.get(name)!;
    return {
      state: service.state,
      pid: service.child?.pid,
      uptimeSeconds: service.startedAt ? Math.round((Date.now() - service.startedAt) / 1000) : undefined,
    };
  }

  start(name: ServiceName): { ok: boolean; message: string } {
    const service = this.services.get(name)!;
    if (service.state === 'running') return { ok: false, message: `${name} ja esta rodando` };

    const executable = this.executable(name);
    if (!existsSync(executable)) return { ok: false, message: `binario nao encontrado: ${executable}` };

    const args = this.confDir ? ['-c', path.join(this.confDir, `${name}.conf`)] : [];
    const child = spawn(executable, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    service.child = child;
    service.state = 'starting';
    service.startedAt = Date.now();

    child.once('spawn', () => {
      service.state = 'running';
    });
    child.once('exit', () => {
      service.state = 'stopped';
      service.child = undefined;
      service.startedAt = undefined;
    });

    return { ok: true, message: `${name} iniciado (pid ${child.pid ?? '-'})` };
  }

  stop(name: ServiceName): { ok: boolean; message: string } {
    const service = this.services.get(name)!;
    if (!service.child) return { ok: false, message: `${name} nao esta rodando` };
    service.child.kill();
    service.state = 'stopped';
    service.child = undefined;
    return { ok: true, message: `${name} parado` };
  }
}
