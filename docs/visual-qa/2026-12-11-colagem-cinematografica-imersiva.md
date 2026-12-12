# Colagem cinematográfica imersiva — relatório de QA

11/12/2026 · GOAL PUNCTUM-PICTURE-IMMERSIVE-CINEMA-002 · direção criativa 2 aprovada. Branch `codex/colagem-cinematografica`, base `b6b74525a82554f42e493c8ad53f4d822bd7cb99`. Escopo: prévia local.

## Experiência e arquitetura

A abertura usa quadro fixo em desktop, camadas de recortes com velocidades distintas, aceleração smoothstep, aproximação e expansão da fotografia principal, sustentação e corte de papel. A rolagem pode ser revertida. Em telas pequenas e baixas, a cena se mantém no fluxo natural e o deslocamento das camadas é limitado. O portfólio combina impressões assimétricas com proporções originais, reel horizontal e perspectiva. Ensaios mantêm a ordem das imagens e alternam escalas. Arquivo, contato, serviços e cidades recebem revelações locais. As escolhas do Studio, filtros, rotas, formulário e SEO permanecem nos contratos existentes.

A paleta mantém roxo `#422079`, amarelo `#ffe43b`, papel `#f7f4ef`, tinta `#18131e` e tokens nocturne-plum existentes. A nova apresentação permanece restrita ao preset Colagem Autoral. A composição usa fotografias do acervo. React Bits e o ZIP Shutter Roll foram estudados como referências. A adaptação usa CSS, rAF e componentes existentes, sem código de terceiros copiado e sem dependências novas. Consulte a [especificação](../superpowers/specs/2026-12-11-colagem-cinematografica-imersiva-design.md) e o [plano](../superpowers/plans/2026-12-11-colagem-cinematografica-imersiva.md).

## Otimização e regressões

- `ResponsivePhoto` escolhe a variante sheet de até 640 px para quadros compatíveis em DPR 1 e gallery de até 1600 px para DPR 2 ou quadros maiores. A capa expansiva mantém gallery. O servidor já negocia AVIF/WebP/JPEG com cache/Vary.
- O recorte das fotografias auxiliares só recebe sheet quando suas dimensões reais suportam pelo menos 245 × 270 px em telas até 700 px. Proporções extremas e dimensões desconhecidas recebem gallery. Nas demais impressões o limite considera a largura do quadro e da variante sem corte.
- A prioridade é seletiva, com lazy loading e decodificação assíncrona nas fotografias não essenciais. Fallback sheet → gallery → placeholder acessível mantém a proporção. O catálogo de 113 originais legados é verificado com Sharp e `autoOrient`; dimensões válidas do banco prevalecem. Sem migração ou alteração de originais.
- A preferência do visitante, o sistema e a intensidade do Studio regem o movimento. HTML inicial mantém conteúdo e navegação; sem JS o quadro volta ao fluxo normal. A renderização dos demais presets não adota o novo componente responsivo.

## Verificações

| Verificação | Evidência |
| --- | --- |
| Suite dirigida `npx vitest run --config vitest.collage.config.ts` | 30/30, quatro arquivos; repetida nesta retomada, incluindo proporções, fallback e compatibilidade fora do preset |
| `npm run typecheck` | exit 0 após a última mudança de código |
| `npm run build` | exit 0; Vinext reporta rotas cuja classificação estática é desconhecida |
| `npm run test:e2e` | repetido na retomada com o Chrome instalado: exit 0, 36 verificações, PASS_LOCAL, zero erros de página/console/servidor; relatório atual em `outputs/browser-e2e/report.json` |
| `npm test -- --maxWorkers=1 --testTimeout=60000` | 397/397, 71 arquivos, na retomada; logs de desconexão do workerd durante a suite, sem falha de teste |
| `npm run lint` | exit 0; 26 avisos, nenhum erro |
| Catálogo de dimensões | verificação de 113 arquivos com `node scripts/static-photo-dimensions.mjs --check` |

O runner E2E usa D1/R2 locais com dados fictícios. A tentativa inicial sem `CHROMIUM_EXECUTABLE` terminou antes de abrir o navegador porque o Chromium distribuído pelo Playwright não estava instalado. A repetição com o executável existente passou, sem alterar asserções. Cobertura de 18 rotas concretas em 320/390/768/1024/1440 px, cenas, teclado, mídia indisponível, contato com envio simulado, zoom nativo de 200% em cinco telas, Studio, isolamento privado, persistência e rollback local. `productionTouched=false`. O relatório registra `checkoutDirtyAtRun=true` porque o build inclui as alterações de trabalho em revisão.

## Evidências e prévia

A prévia de desenvolvimento usa `npm run dev` no worktree, com dados locais previamente semeados. Abrir [home](http://localhost:3000/), [portfólio](http://localhost:3000/portfolio), [Ritos de luz](http://localhost:3000/ensaios/ritos-de-luz), [arquivo](http://localhost:3000/arquivo) e [contato](http://localhost:3000/contato). Em desktop, rolar lentamente pela abertura, sustentar a foto expandida e retornar à composição. No mobile, conferir o fluxo natural, navegação por toque e o controle de movimento reduzido.

Evidências disponíveis no worktree (diretórios locais ignorados pelo Git):

- `outputs/browser-e2e/report.json` — resultado do build isolado.
- `outputs/public-cinema-immersive/visual-contact-sheet.png` — montagem de capturas reais de home, ensaio, portfólio, contato e mobile. Sete estágios de rolagem da home e de Ritos de luz em `home-1440-*.png`, `home-390-*.png` e `ensaios-ritos-de-luz-*.png`.
- `outputs/public-cinema-immersive/all-routes.json` — rodada anterior à última correção de variantes; 30 rotas reais em 1440/390 px, 13 ensaios e seus totais de fotografias. Nova rodada a registrar.
- `outputs/public-cinema-media-final/portfolio-media.json` — seleção de variante DPR1/DPR2 em 390 px e gallery em 1024 px, 13 proporções e fallback; servidor de desenvolvimento devolveu arquivos originais aos pedidos das variantes. Confirmação da dimensão real do build local pendente.
- `outputs/browser-e2e-baseline/` e `work/cinema/metrics-baseline.json` — evidência anterior às alterações.

## Desempenho

A referência de comparação é o workerd local, Chromium 1440 × 1000, sem limitação artificial, três páginas novas por rota, `networkidle`, fontes prontas e 1,2 s adicionais. Medianas de rodadas anteriores à última revisão de mídia (ms):

| Rota | LCP base | LCP primeira versão | LCP imersiva anterior | CLS imersiva anterior |
| --- | ---: | ---: | ---: | ---: |
| Home | 876 | 656 | 688 | 0,002355 |
| Portfólio | 14376 | 9392 | 11008 | 0,000553 |
| Ritos de luz | 9584 | 7284 | 7668 | 0,014410 |
| Contato | 736 | 332 | 344 | 0,001994 |

A versão imersiva anterior reduziu LCP frente à base, mas portfólio e ensaio continuam acima de 2500 ms no laboratório local e pioraram frente à primeira versão. A nova rodada deverá substituir a comparação parcial. A compressão AVIF local mostrou custo de processamento superior ao WebP, sobretudo para gallery; o Hostinger já prefere WebP. As métricas de laboratório não representam campo. INP de campo não está disponível; a medição de eventos reais no laboratório e a fluidez da rolagem devem ser registradas separadamente.

## Estado de fechamento

Retomada em 11/12/2026 no chat “Ajustar responsividade”, após confirmação de que o usuário quer tanto o layout responsivo quanto o movimento durante a rolagem. O trabalho anterior foi localizado no worktree `punctum-cinema` e preservado; a cópia iniciada em `punctum-responsivo` foi abandonada sem integração.

Nova conferência de navegador em `work/cinema/responsiveness-browser.log`: nove rotas em 1440 × 1000 e 390 × 844, sem overflow horizontal; home e ensaio com expansão superior a duas vezes, corte de papel e reversão, além de parallax móvel em fluxo natural. Capturas atualizadas em `outputs/public-cinema-immersive/`. Tipagem, build, 397 testes gerais, 30 testes dirigidos e verificação das 113 dimensões passaram. Logs em `work/cinema/responsiveness-*`.

O teste integrado repetido terminou com exit 0: 36 verificações, 18 rotas em cinco larguras, 12 amostras de cenas, dois fallbacks panorâmicos com geometria preservada, preferências de movimento, contato com envio simulado, Studio, galerias privadas, persistência e zoom nativo de 200%. Relatório `PASS_LOCAL`, sem erros de página, console ou servidor; `productionTouched=false`. Avisos de purge remoto não confirmado são esperados no ambiente local e não indicam publicação em produção.

Revisão independente solicitada nesta retomada não produziu resultado porque o agente revisor atingiu o limite de uso. Foi feita autorrevisão do diff: preferência de movimento, cleanup, escopo por preset, proporções e fallback, filtros, links e preservação dos contratos públicos. Uma autorrevisão é mais limitada que uma segunda revisão independente. Nenhum achado adicional foi corrigido nesta retomada.

Medição local já disponível após as correções de mídia: medianas LCP home 708 ms, portfólio 9680 ms, ensaio 7448 ms e contato 464 ms; CLS máximo observado por essas rotas entre 0,000553 e 0,014411. Portfólio e ensaio ainda excedem a meta de 2500 ms neste laboratório; não considerar o desempenho homologado em produção. As dimensões das variantes do build foram confirmadas no relatório `work/cinema/final-immersive-production-media.log` (sheet em DPR 1 e gallery em DPR 2).

Sem homologação em dispositivos físicos, leitor de tela ou WebKit. A avaliação integral do objetivo anterior de 18 seções não faz parte da confirmação restrita desta retomada. Nenhum deploy, merge, push ou publicação efetuados. Prévia para avaliação: http://localhost:3000/.
