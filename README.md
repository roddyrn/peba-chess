# Peba Chess — Royal Edition 0.1.2
Aplicação estática, sem servidor de aplicação próprio. Node 22 apenas para desenvolvimento/compilação.
```sh
npm install
npm test
npm run build
npm run preview
```
Ou npm start para desenvolvimento. Publicar dist em HTTPS. GitHub Pages: Settings > Pages > GitHub Actions; publicação somente main. Branch teste executa build/test.
## Firebase
Crie projeto Spark, registre app Web, habilite Authentication anônimo e Realtime Database em modo bloqueado. A configuração pública do projeto peba-chess está em src/firebase-config.js; .env.local é opcional para ambientes alternativos. Publique database.rules.json na aba Rules do Realtime Database após revisão e testes no Emulator. Não use chaves de conta de serviço. Variáveis do GitHub Actions são opcionais para substituir os valores padrão. O jogo local funciona mesmo com o banco bloqueado.
## Multiplayer
Primeira implementação: sala privada por UUID, autenticação anônima, sincronização de movimentos pelo RTDB, transação por turno e número do lance, replay e validação Chess.js no cliente, presença por onDisconnect. O código da sala é um convite; não há lobby público. Sem ranking, sem WebRTC, sem limpeza automática das salas, sem validação autoritativa de xadrez. Regras iniciais não são garantia antitrapaça; não usar para competição ou exposição pública antes de testes de segurança. O modo online depende de internet. PWA inicial com cache de shell e assets em produção HTTPS; instalação e offline em iOS/Android ainda não homologados.
## Gráficos
Preservados da versão anterior: temas 2D, glifos, movimentos animados, áudio sintetizado, motor heurístico. Modelos 3D e Stockfish pendentes.
