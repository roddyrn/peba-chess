# Peba Chess — Royal Edition 0.1.4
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

## Segurança 0.1.3
Novo namespace gamesV2, histórico append-only, bloqueio do namespace antigo, validação de número/ordem/autor do lance. Execute npm run test:rules (Java 21) exclusivamente no emulador demo-peba-chess. Regras antigas e novas não são compatíveis. Após CI aprovado, substituir integralmente as regras na console. Não há validação autoritativa da legalidade enxadrística; clientes detectam lances ilegais. Presença por conexão, diagnóstico e cópia de convite. Salas abertas expiram para ingresso em 24h; registros não são removidos automaticamente. Lobby público e WebRTC ainda pendentes.

## Lobby 0.1.4
Salas privadas continuam compatíveis com regras 0.1.3. Para descoberta pública, publicar regras 0.1.4 somente após CI aprovado. Anúncios opt-in, validade de 2 minutos, renovação a cada 45s, remoção ao sair/ingresso e onDisconnect. A lista é limitada a 50 e não equivale a uma lista de todos os jogadores online. Links e QR são gerados localmente. Não há identificação automática da mesma rede Wi-Fi; descoberta via internet. WebRTC pendente.

## 0.1.5 — correção do lobby
Consulta autenticada por expiresAt limitada a 50 registros; expiração filtrada no cliente. Não depende de relógio do cliente para autorizar leitura. WebRTC adiado. GitHub Pages publica branch teste para homologação temporária; main permanece intacta. Não usar para partidas competitivas.

## 0.2.0 — reforma visual
Home separada, configuração antes de partida, menu contextual, lobby separado, escolha de cor, três tabuleiros e dois acabamentos de peças SVG originais. Arte vetorial 2D, não modelos 3D profissionais. Regras Firebase inalteradas. Academia ainda não disponível. Homologação visual no iPhone necessária.

## 0.2.1
Corrige handlers antigos que iniciavam lógica sem abrir a tela. Publicação exige testes Playwright no build estático, Chromium desktop e WebKit com emulação iPhone 13. Testes de lobby verificam navegação, não a conectividade real. Firebase inalterado.

## 0.3.0 — Royal Studio 3D
Three.js, 12 imported mesh variants (Poly Haven CC0, pinned source), studio environment lighting, physical materials, top/perspective camera, capture animation and particles, knight arc, advice arrow. Original texture maps not included; board uses real geometry with solid physical materials. Binary downloaded at build from pinned commit. 2D fallback. Actual iOS GPU performance and artistic quality require physical device validation. Existing Firebase rules unchanged.

## 0.3.1
Fix diagnostic model count on host, actual renderer triangle assertion, camera readiness and animation completion checks, target-square picking when selected, coordinated castling, delayed AI response and explicit fallback error. Screenshots from actual Chromium rendering before and after capture. WebKit 3D physical device still not verified. No Firebase changes.

## Estúdio experimental 01
Página independente lab.html: iluminação reduzida, madeira procedural (não fotográfica), mesa, câmera orbitável, aproximação, demonstração de captura. Não altera renderizador de partidas 0.3.1. Não inclui personagens animados nem assets HDRI fotográficos. Aprovação artística e validação em iPhone físico pendentes. Screenshots de CI são evidência técnica, não homologação artística.

## 0.4.0 — Royal Edition: integração do Studio 01.2
A arte do laboratório 01.2, homologada visualmente no iPhone, passa ao renderizador das partidas. Acabamento Prestige ouro/aço padrão, marfim/ébano opcional; tabuleiro completo, coordenadas, câmera orbitável, zoom, restauração, três níveis de qualidade e seleção por toque distinta de gestos. Studio 02 continua disponível separadamente: a captura de aprovação mostra 01.2, não 02, portanto o PBR fotográfico não foi imposto ao jogo nesta rodada. Regras, modos de jogo, treinador e Firebase preservados. Testes de navegador obrigatórios; partidas online reais e 3D em iPhone físico exigem homologação.

## 0.4.2 — tela cheia
Solicita Fullscreen API no gesto de início de partida/entrada em sala. Em navegadores sem suporte ou que negam a solicitação, usa layout imersivo dentro da área disponível, sem alegar ocultar barras nativas. PWA instalada oferece janela independente; não é possível sair programaticamente da janela standalone para o navegador. Botão no cabeçalho e no menu alterna apresentação sem reiniciar partida. Saída da partida restaura layout normal. Bloqueio de seleção 0.4.1 preservado. Homologação no iPhone físico pendente.

## 0.4.3 — atualização pelo endereço permanente
A raiz consulta a publicação mais recente com cache no-store; release.json gerado pelo build identifica a revisão e os assets. Service worker consulta a rede primeiro para navegações, mantém fallback offline e usa cache para assets com hash. A home verifica a revisão e usa parâmetro temporário automático se necessário; remove-o após carregar a versão correspondente. Não recarrega partidas em andamento. O GitHub Pages/CDN pode levar tempo para propagar uma publicação; offline permanece a última revisão em cache. A primeira migração de clientes antigos pode exigir recarregar a página uma vez. Branch teste permanece a origem da publicação.

## 0.4.4 — diagnóstico de lobby público
O cliente usa consulta limitada a 50 registros por expiresAt, sem startAt, e filtra expiração localmente. Teste do emulador agora cobre a consulta exata do cliente. Diagnóstico distingue erro de permissão, autenticação/conexão e leitura do lobby. Regras do repositório permanecem 0.1.5; não há acesso administrativo ao Firebase de produção por este workflow. Em caso de PERMISSION_DENIED após autenticação, comparar as regras realmente publicadas com database.rules.json e confirmar a instância configurada. Não abrir leitura/escrita global.

## 0.4.5 — seleção WebKit
O CI 0.4.4 confirmou que a consulta exata do lobby passa no emulador e que todos os testes Chromium passam. WebKit retornou user-select:auto no rótulo PRETAS, embora os eventos estivessem bloqueados. A regra CSS agora se aplica diretamente aos descendentes de main, preservando campos editáveis. Teste original mantido. Diagnóstico do lobby de produção permanece necessário.

## 0.5.0 — Royal Battle rehearsal
Independent battle.html camera rehearsal using approved chess meshes and a legal composed knight mate. Start/skip/reset controls. No humanoid models, horse rigs, transformation or combat animation yet. Candidate CC0 Quaternius assets are stylized and not approved for final art. No changes to gameplay or Firebase rules. Production-quality character acquisition remains a separate task.

Royal Battle 01 correction: replace black rook on g8 with black knight to avoid initial check on white king g6; retain d6-f7 mate and test legality before playback. No game or Firebase changes.

## 0.5.1 — interação em xeque
Prioriza destinos legais no raycast da superfície, mantém a seleção ao tocar novamente na peça sugerida, destaca seta acima da geometria, limita zoom máximo e disponibiliza botões explícitos de destinos legais e execução da sugestão. Teste de regressão com Bb5+ e c6. A posição da captura do usuário não foi reproduzida integralmente; correção física em iPhone ainda requer homologação. Royal Battle 01 permanece intacto.

## 0.5.2 — finalização de partidas
Conecta xeque-mate real à câmera cinematográfica das peças físicas, com foco no atacante efetivo e rei derrotado, opção de pular e resultado modal. Empate/2D/reduced motion mostram resultado direto. Não captura rei, não altera FEN, não inclui guerreiros articulados. Teste de mate real em 2D; validação cinematográfica em dispositivo físico pendente.

## 0.5.3 — enquadramento adaptativo
A câmera ortográfica calcula a projeção dos limites do tabuleiro e altura máxima das peças em função da orientação e proporção do canvas, sem incluir a mesa decorativa. Enquadramento inicial mais elevado, margens móveis reduzidas, restauração ao iniciar nova partida. Zoom manual pode ampliar além dos limites. Teste verifica quatro cantos visíveis e ocupação horizontal superior a 83% nas câmeras padrão. Cinemática, Firebase e laboratórios preservados.

## 0.5.4 — teste direto do mate e heurística de finais
Home oferece cenário legal de mate em um dentro do jogo real, sem Firebase. Botão executa lance pelo mesmo fluxo da partida e dispara resultado/câmera conforme configuração. Heurística adicional incentiva encurralar rei isolado e aproximar o rei atacante, penaliza revisitas em posições vantajosas. Não substitui Stockfish nem garante mate ótimo. Teste de resultado 2D incluído; animação física requer homologação.

## 0.5.5 — verificação cinematográfica real
Teste direto seleciona 3D e habilita cinematografia explicitamente. Aguarda preparação do renderizador, câmera e último lance. Motivos de fallback são exibidos em vez de ignorar silenciosamente a cena. Teste Chromium exige frames cinematográficos antes do modal. Partidas normais continuam respeitando redução de movimento. Personagens articulados ainda não integrados. Validação no iPhone pendente.

## 0.5.6 — Knight Finisher prototype
Uploaded CC0 ZIP extracted during assets build (requires unzip). Two independently skinned instances of the actual AnyMove warrior, tinted for teams; Idle, Run, Attack, Hit clips; physical chess pieces hidden during transformation and restored after the sequence. On-foot prototype, no horse or distinct king model. Knight mate only; other mates retain camera finale. GLB loaded on demand. Physical iPhone performance and visual direction pending. No Firebase changes.

0.5.6 correction: CI rendered warriors but missed transient charge state; use capped frame-based cinematic clock and retain ordered evidence only after renderer.render. Assert all six rendered phases, not instantaneous polling. Slow software WebGL may lengthen playback. No asset or Firebase change.

## 0.5.7 — direção cinematográfica
Close lateral explícito com frustum próprio, transição de escala simultânea peça/personagem e iluminação dinâmica, ataque e reação com duração baseada nos clips originais. Queda separada do golpe. Preserva seis fases verificadas. Não é morph geométrico real; modelo a pé e adversário reutilizado. Homologação visual pendente.

## 0.5.8 — Royal King
Independent character registry (n and k), distinct articulated king model, dual GLB loading with no duplicate-warrior fallback, independent model normalization and team tint. Armored King by [Calviking073](https://sketchfab.com/Calviking073), [source](https://sketchfab.com/3d-models/armored-king-e3978fb660cf47278485d44eeba488ef), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original GLB retained; runtime scaling, tint, procedural recoil and fall. Native king combat idle, walk and run; no native hit/fall clip. Knight-only character finale retained until other attackers have dedicated profiles. Both model identities required by browser test. Visual orientation and physical iPhone performance pending homologation.

## 0.5.9 — Action direction
Camera blends from actual board view into a moving lateral two-shot, progressively closes in for strike, then pulls out for defeat. Dynamic orthographic framing includes both actors; hide non-participating chess pieces and board marks during battle and restore afterward. Keep original skeletal attack, add procedural windup/lunge timed to impact and stronger king recoil. Dedicated fill light. Automated tests require multiple active strike/impact frames plus zoom/orbit changes. King hit/fall remain procedural; actual artistic quality and physical iPhone performance need review.

## 0.5.10 — Battle preload
Start fetching and decoding both battle GLBs once the 3D board is available with cinematics enabled; reuse the single in-flight/resolved promise when mate occurs. No preload on the home screen or ordinary 2D view. Retry on load failure, preserve final result fallback. Cache battle GLBs within current release in service worker; no forced install-time download. Record preload state and model wait time; browser test requires assets ready before mate and less than 1s model wait after ready. Actual first-render texture/shader GPU preparation and short games on slow networks may still add latency. 0.5.9 action/zoom retained. Independent battle lab test timeout expanded due to run 35 timeout; assertions retained.

## 0.5.11 — Predictive battle preparation
Prepare king and supported checking or mating attackers based on current position and legal checking moves. Detect discovered and double checks, reuse cached promises, leave unsupported attackers on camera-only finale. No GPU precompile or memory eviction yet. Tests cover prediction and pre-mate readiness.

## 0.5.12 — Candidate audit and rehearsal stabilization
GLB candidates are inspected in prebuild with a JSON report in the CI artifact character-model-audit. New assets remain outside Pages deployment until provenance and licensing are verified. The independent rehearsal avoids continuous redraw of a static camera shot; its test exercises skip atomically and separately verifies natural completion. Existing real-game battle, prediction, board and Firebase unchanged. Physical device and CI validation pending.

## 0.5.13 — Royal Character Studio
Independent characters.html with live king/knight, candidate inventory, local GLB import, native clip playback, orbit, lighting, scale/orientation/height, team tint, manual accessory placement and JSON diagnostic export. Candidate binaries remain outside Pages pending license verification. Local import does not upload files. Manual mitre placement is not bone attachment. No changes to match or Firebase. CI and physical device validation pending.

## 0.5.14 — Universal combat rehearsal
Six provisional combat profiles share synchronized phases with distinct motion coefficients. Existing knight match uses the same preserved root-motion coefficients. Character Studio can rehearse native or experimental procedural attacks on local candidates; conservative upper-arm mapping skips ambiguous rigs and reports mapped count. No retargeting or verified weapon contact yet; single-actor rehearsal, not a duel. Candidate binaries remain outside Pages until license verification. Full match activation of new actors is deferred until visual validation and licensing.

## 0.5.15 — Predictive GPU preparation
Serialize shader compilation and tiny offscreen render for predicted published actors, reusing decoded GLB promises. No visible warm-up, no blocking mate on GPU preparation, no new candidate binaries. Track per-type GPU status/load time and readiness at mate; release temporary render targets, cloned materials and skeletons. GPU warm-up is best-effort; offscreen lighting/material variants and browser behavior may still require first-frame work. No LOD or full asset eviction yet; decoded cache currently bounded by the two published models. Physical iPhone benchmarks and CI pending.

## 0.5.16 — Royal Battle Arena
Independent two-actor arena with six selectable profiles per role; published knight/king loaded directly, other candidates opened locally. Native/procedural attack, timed defender recoil/defeat, camera close-up, adjustable distance/reach/scale/orientation, quality, pause/reset and JSON diagnostics. Collision/weapon contact is not physically validated. Accessory composition remains in Character Studio. No match or Firebase changes. Tests added; CI and physical device validation pending.

## 0.6.0 — Royal Battle integration candidate
Five legal direct mate scenarios (knight, queen, rook, bishop, pawn). King cannot legally deliver a direct check. Actual match engine accepts audited candidate GLBs imported locally for the current page session; SHA-256 must match inventory. No candidate binary is published. Missing candidates retain physical-piece cinematic. Native attack where available, otherwise experimental procedural strike with conservative arm mapping. Provenance verification, actual candidate browser validation, accessory binding, and physical iPhone approval remain release gates. Not a fully homologated release.

## 0.6.1 — WebGL lifecycle stabilization
Mobile conservative framebuffer and shadow budget; skip optional offscreen GPU warm-up on mobile while retaining GLB preload. Explicit scene resource disposal on leaving play; stale initialization guard; restart mate test recovers from context-loss fallback. GPU resource counters and repeated mate/context-loss regression test. Physical device validation pending; root cause of iPhone context loss not confirmed.

## 0.6.2 — Character facing calibration
Correct king authored forward axis by 180 degrees based on physical-device screenshot; shared directional facing helper for real matches and arena, preserving strike yaw and defeat choreography. Other candidate offsets remain provisional. Physical visual validation pending.

## 0.6.4 — Automatic candidate loading for homologation
The game loads selected original candidate GLBs on demand from the existing repository commit, verifying size and SHA-256. In mate-test mode only king and selected attacker are preloaded. Normal matches preload only published king/knight, other attackers load at mate. Leaving play releases decoded remote candidates. No new binary copies in Pages; license verification remains outstanding. Knight/king choreography unchanged. Actual candidate browser tests added.

## 0.6.4 — Stockfish 19
Pinned npm 19.0.2 Lite single-thread WASM, dedicated classic Worker, seven strength/time profiles (not calibrated Elo), 16 MB hash, lazy initialization, UCI game history, stale result cancellation and chess.js legality checks. Engine errors are explicit and retryable; no random fallback. Trainer hint uses same engine. Stockfish GPLv3 notices and corresponding source links are shipped in engine/. Cinematics unchanged.

## 0.6.5 — Consolidated update
Manual workflow dispatch to avoid repeated CI usage. New rook asset from previous commit. Pawn hides explicitly named pedestal meshes and measures visible bounds; combined geometry requires model-specific repair. Stockfish evaluation uses last completed search (clearly marked if previous position); post-game review analyzes at most 40 individual half-moves sequentially, cancellable. Move quality thresholds are approximate, not full engine classification. Knight choreography unchanged.

### Consolidated online profile/rating extension (0.6.5)
Capture material uses conventional 1/3/3/5/9 values (not FIDE game points). Firebase anonymous UID persisted in browser storage; clearing data or changing browser can create new identity. Profile name owner-writable, ratings/results server-only. Cloud Function independently replays legal moves, rates completed online games once, initial Elo 1200 K32. Requires separate authorized Firebase deployment of database rules and functions, Blaze plan and correct RTDB instance/region; Pages alone does not activate it. No anti-collusion or engine cheating detection. Rankings are internal, not official FIDE. No CI dispatch for this commit.

### Free-only ranking architecture (supersedes Cloud Functions proposal)
No Cloud Functions, Blaze, paid API or billing dependency. Firebase Spark Authentication and RTDB only. Participants independently replay legal game, hash UCI move history and confirm result; rules require matching immutable confirmations and participant identity for one immutable ledger entry per game. Elo is derived locally, chronological order with ID tie-break, from latest 500 confirmed games (rolling window, not lifetime). This is recreational: rules cannot independently verify chess legality, collusion or premature confirmation by a malicious participant; no paid server authority. Deploy only database rules to existing Firebase project using authenticated owner CLI `firebase deploy --only database`. No functions deployment. No Action dispatched.

### 0.6.5 physical-device corrections (pending next homologation)
Pawn GLB audited node 82 / mesh 4 `Cylinder001__0` removed from visibility and bounds in gameplay and arena. Other pawn accessories preserved: no evidence they are display supports. Rook authored forward corrected by PI; actual GLB only has Idle, so a procedural gait uses named thigh and lower-leg bones, with pose restoration before mixer update. Physical device verification still required. No workflow trigger modified.

### 0.6.6 cinematic package (not yet homologated)
Compressed reveal/approach with shared canonical timeline, earlier strike, tighter camera, short-distance reach protection, distance-dependent rook gait, one-shot arena attacks/reactions, and corrected rook fixture routing. Existing pawn/rook adjustments retained. Workflow live version assertions remain at 0.6.5 deliberately until the next authorized homologation trigger; update them to 0.6.6 before that run. No trigger file touched.

### 0.6.7 combat refinement (pending homologation)
Six procedural strike signatures, shared strength-dependent defender recoil, reusable 24-point impact effect and dynamic fill light in game, arena GPU resource counters, corrected one-shot arena animation flags and reach clamp. Existing 0.6.6 timing and pawn/rook changes preserved. Workflow version must be updated to 0.6.7 when homologation is authorized; no trigger touched. No physical-device validation yet.

### 0.6.8 presentation package (pending homologation)
Portrait-aware cinematic orbit and framing margin, expanded actor framing envelope, mobile alternate-frame shadow refresh during finale, synthesized character-dependent Web Audio cues on canonical battle timeline, and reduced-motion-aware result dialog transition. Audio uses existing sound preference and an unlocked AudioContext; no external sound assets. Workflow version assertions remain unchanged until authorized homologation. No trigger file touched. Build and device validation pending.

### 0.6.9 homologation
Online lobby separates identity, nickname editing, ranking and matchmaking; profile/rating reads are independent, with explicit save feedback. Mate finale preloads immediate mating candidates and attempts board cinematic if character loading fails. Production database rules reported published by owner; deployment not performed by this workflow. Physical validation pending.

### Next homologation: preserve board during mate cinematic
All non-combatant pieces remain visible and stationary in their final board positions, including natural foreground occlusion. Only the two transforming pieces shrink/hide as their warrior models appear. Added visibility counters and regression coverage. No workflow trigger changed.

### Firebase web key rotation
Set VITE_FIREBASE_API_KEY in GitHub Actions repository variables before publishing; for local development use .env.local (ignored by Git). No hardcoded fallback key. Firebase Web keys remain visible in compiled browser JavaScript; restrict API and website access, and enforce database rules. Test anonymous login, profile persistence and multiplayer with the new key before revoking the old key. Existing Git history may contain the revoked key. Keep the same Firebase project.

### Account recovery (next homologation)
Enable Email/Password provider in Firebase Authentication. Anonymous players may link email/password with linkWithCredential, preserving their UID and ledger-derived Elo. Existing accounts sign in explicitly; no client-side merging or score transfer. Password reset and email verification use Firebase Auth. Account switching is blocked in active rooms; passwords are never stored in RTDB. Physical and end-to-end authentication testing pending. Historical unlinked accounts cannot be recovered by nickname alone.

### 0.6.12 visitor identity
Publish database.rules.json before visitor lobby/ranking validation. Only bounded public lobby and result queries and individual nickname profiles become publicly readable; no email or password is stored in those paths. All writes remain authenticated. Guest account created only on explicit room creation/join, not browsing or nickname save. Local preview at 127.0.0.1:4173 targets demo Firebase emulators; npm run test:e2e starts both emulators. No automatic cleanup; before launch export Authentication users and RTDB, identify test UIDs and dependent records, and delete only approved test data using console/Admin SDK in a trusted environment. Never delete real ranked guests automatically.

### Player preferences
Explicit changes to board, pieces, 2D/3D, camera, graphics quality, cinematic, sound, computer level, side and coach are saved in versioned localStorage and restored on startup without Firebase. Diagnostic mate tests do not overwrite saved values. Restore defaults from settings. Preferences are per browser/device, not synchronized across devices.
