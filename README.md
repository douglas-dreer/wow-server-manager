# wow-server-manager

Interface gráfica de configuração e administração do servidor World of Warcraft
(AzerothCore, WotLK 3.3.5a).

## Recursos

- Editar `worldserver.conf` / `authserver.conf` com formulário (rates, MOTD, realmlist...).
- Iniciar/parar/monitorar `worldserver` e `authserver`.
- Gerenciar contas (criar, listar, definir GM level) via MySQL.
- Tudo em uma GUI web local (acessível pela rede, se desejar).

## Arquitetura

```
wow-server-manager/
├── server/   # API Node.js + TypeScript (Express)
└── web/      # GUI React + TypeScript (Vite)
```

## Desenvolvimento

```bash
npm install
npm run build
npm test
npm run dev
```

## Licença

GPL-2.0 (ver `LICENSE`).
