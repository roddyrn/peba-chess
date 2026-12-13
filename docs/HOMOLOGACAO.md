# Homologação Peba Chess

- quick: build público, integridade da distribuição e publicação de prévia.
- selective: testes unitários e grupo de navegador selecionado (navigation, engine, visuals), além do build público.
- full: todos os testes, regras Firebase, laboratórios, Chromium e WebKit, publicação.

Disparo manual em Actions → Build and Pages → Run workflow (branch teste). Disparo por commit: primeira linha de `.github/homologation.txt`: `mode=quick`, `mode=selective:navigation`, `mode=selective:engine`, `mode=selective:visuals` ou `mode=full`. Valores desconhecidos usam full. Alterar o marcador para cada rodada. A seleção por push permanece até alteração do marcador; escolha explicitamente a modalidade em cada rodada.

A publicação rápida não equivale a homologação completa. Antes de promover para main, exigir Action full bem-sucedida para o SHA exato de teste; não aceitar apenas uma Action quick/selective. Mudanças em Firebase, autenticação, Elo, regras do jogo e transporte offline exigem full. Não há alteração automática de main.
