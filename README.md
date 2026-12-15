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

## Uso

1. Backend aponta para a instalação do AzerothCore via `WOW_SERVER_ROOT`
   (default: `/home/soejin/azerothcore/env/dist`).
2. Variáveis: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`,
   `SOAP_URL`, `SOAP_USER`, `SOAP_PASSWORD`, `PORT` (default 4000).
3. `npm run dev` sobe API (4000) + GUI (5173). A GUI abre em `http://localhost:5173`.

## Aviso

O cliente e os dados do jogo são propriedade da Blizzard. Este projeto apenas
administra um servidor privado para uso pessoal/estudo.
