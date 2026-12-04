# Uso local do Planner

O Planner e a Academia têm repositórios e rotinas separados. O Planner permanece
em `E:\trabalhos\ToDoList`; a Academia é acessada pelo endereço publicado indicado
em [C-J8/gym-tracker](https://github.com/C-J8/gym-tracker).

## No dia a dia

**Abrir Planner.cmd** verifica Docker e PostgreSQL, prepara a versão se o código
mudou e abre o navegador. **Parar Planner.cmd** encerra os processos do Planner
sem apagar dados nem desligar o PostgreSQL. Fechar o navegador não para o app.

O início é manual após reiniciar o computador. Não é preciso abrir o editor nem
deixar um terminal visível. Uma segunda abertura reutiliza os servidores existentes.
Os atalhos não iniciam a Academia nem importadores de mensagens.

## Primeira instalação

Instale Node.js compatível e Docker Desktop. Na pasta do repositório:

```powershell
npm.cmd ci
# Somente se .env ainda não existir:
Copy-Item .env.example .env
npm.cmd run shortcuts
```

Configure a conexão local em `.env`. Preserve um arquivo existente. O primeiro
preparo faz backup, gera Prisma, aplica migrations e compila. Não faz seed nem
baixa código ou dependências automaticamente. Desenvolvimento usa os dados reais;
testes de integração usam bancos isolados. Nunca use o banco pessoal para testes.

Após editar código, finalize formulários e abra o Planner novamente para preparar
a nova versão. Documentação, testes e backups não causam recompilação.

## Status e manutenção

O menu **Status** reúne banco, histórico Chess e último backup do Planner. Consulta
a cada 30 segundos enquanto a página estiver visível. Não busca partidas nem cria
backups. A conferência de arquivos não substitui testar uma restauração.

```powershell
npm.cmd run planner:status
npm.cmd run backup
npm.cmd run planner:prepare
npm.cmd run planner:dev
```

Se não abrir, confira Docker e `.planner/daily.log` ou `.planner/dev.log`. Em falhas
de backup, confira espaço, permissões e a conexão local. Arquivos `.partial` não
são cópias completas. Espere o preparo ou backup terminar antes de repetir.

O PostgreSQL pessoal pode conter bancos antigos preservados da Academia; não
remova seu volume. Parar Docker interrompe o Planner local, mas a Academia na
nuvem continua funcionando. Veja [backup e restauração](backup.md).
