# Peba Chess — Royal Edition

Versão 0.1.0, branch teste. Node.js 22+.

```sh
npm install
npm test
npm run build
npm start
```

Abra http://localhost:5173. Outros dispositivos na rede podem acessar pelo IP do PC (porta 5173, firewall permitido). Nesta versão cada navegador joga independentemente; salas sincronizadas ainda não implementadas. Duelo no mesmo dispositivo e adversário heurístico experimental, não Stockfish. Gráficos 2D com glifos, temas e animação básica, não modelos 3D definitivos. Veja docs/ROADMAP.md.

Dependências: chess.js (BSD-2-Clause), Vite (MIT), Express (MIT), Socket.IO (MIT, reservado para próxima etapa). Nenhum modelo externo incorporado.
