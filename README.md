# Planejador semanal

Planejamento pessoal por dia, semana e mês, biblioteca de atividades,
indicadores de rotina e evolução no Chess.com.

Este repositório contém somente o Planner. A Academia tem seu próprio código,
testes, publicação e backup em [C-J8/gym-tracker](https://github.com/C-J8/gym-tracker).
Abrir, parar ou fazer backup do Planner não controla a Academia.

## Uso local

Use Node.js 22 e Docker Desktop. No PowerShell, prefira `npm.cmd`.

```sh
npm ci
# Somente se .env ainda não existir: copie .env.example para .env.
npm run db:generate
npm run planner:open
```

Os atalhos **Abrir Planner** e **Parar Planner** continuam disponíveis. O primeiro
prepara a versão de uso quando necessário; o segundo preserva o banco e os dados.
Para desenvolver, use `npm run planner:dev` ou `npm run dev`.

O projeto Docker continua se chamando `projeto-planejador`, usando o mesmo volume
e a porta 5434 da instalação existente. Não use `docker compose down -v`.

## Verificações

```sh
npm run typecheck
npm run lint
npm run format:check
npm test
```

Os testes de integração usam PostgreSQL descartável na porta 5435. O comando
`npm run backup` copia somente o banco local do Planner. `backup:restore` sempre
cria outro banco, preservando o original. Consulte [backup](docs/backup.md).

Configurações, dumps e dados pessoais permanecem fora do Git. O histórico anterior
à separação foi preservado em arquivos privados de recuperação; os dados pessoais
de treinos foram retirados das branches. Caches e referências antigas de pull requests podem preservar commits anteriores e depender de análise do suporte do GitHub para remoção. Veja as [limitações da limpeza de histórico](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

Para editar, abra `Planner.code-workspace`. Consulte [arquitetura](docs/arquitetura.md),
[funcionalidades](docs/funcionalidades.md) e [manutenção](docs/manutencao.md).
