# Punctum — composição e rolagem do ZIP

Pedido: refazer a composição e a sequência reais de `film-camera-app-scroll-landing-page-v1.zip`, mantendo fotos, textos e cores do Punctum em celular e desktop. Esta entrega substitui a abertura anterior de texto à esquerda e fotografias grandes à direita.

## Resultado e referência

O ZIP foi executado e capturado em 1440 × 900 e 390 × 900. A abertura reutiliza as coordenadas proporcionais da mesa, a escala geométrica do mergulho e os marcos de rolagem: 0,15–2,2 telas de aproximação; 2,2–2,6 para a fotografia inteira; 2,6–3,6 para a dobra ao celular; uma tela por conjunto; 8,4–9,4 de ejeção e subida do papel quando há quatro conjuntos. O percurso é reversível. As fotografias pequenas mantêm a distribuição, inclinações e molduras da referência. Título inclinado inferior e cartão inferior direito; no celular, o cartão fica abaixo do título e a mesa continua vista de cima.

As imagens vêm do acervo público já carregado. A foto principal continua respeitando o Studio. Os títulos do celular e os destinos vêm de ensaios reais; sem fotos suficientes, a sequência é menor, sem inventar itens. Sem filtros de cor sobre as fotografias. Roxo, amarelo, papel, tinta e tokens existentes do Punctum permanecem. Câmera e rolos decorativos são desenhados em CSS. Fontes locais do Punctum. A licença MIT e a atribuição da geometria original estão em `THIRD_PARTY_NOTICES.md`.

O papel que sobe contém os textos administrados de destaque, uma folha de contato do acervo e links reais. As demais seções configuradas da home continuam disponíveis na ordem existente; não são telas de um aplicativo fictício.

## Evidências

- Prévia: http://localhost:3000/.
- `outputs/zip-match/comparison.html`: comparação interativa de seis etapas entre ZIP e Punctum, em desktop e celular.
- `outputs/zip-match/reference-*`: capturas da aplicação original do ZIP.
- `outputs/zip-match/verified/punctum-*`: capturas após os ajustes de revisão.
- `outputs/zip-match/verified/shutter-roll.json`: cinco larguras, posições geométricas, enquadramento, reversão, ações e modos estáticos.
- `scripts/e2e/shutter-roll-evidence.mjs`: verificação rastreável incorporada à homologação da aplicação.

## Revisão e verificações

Os testes de sequência foram escritos antes da implementação e passaram após ela. A revisão independente apontou três problemas: interferência de `.cinema-satellite` nas coordenadas e rotações da mesa; controle de movimento cobrindo a seta anterior móvel; foco de teclado nos controles encobertos pelo papel. Foram corrigidos removendo a classe legada, reservando espaço vertical para o seletor e tornando telefone/seletor inertes fora da etapa visível. O navegador verificou centros das impressões, clique nas duas setas e estado inerte durante a subida do papel. Nenhum achado menor informado.

Suite dirigida após as correções: 33/33, cinco arquivos. Navegador em 320/390/768/1024/1440 px: sem overflow; CTA alcançável; mesa, mergulho, quadro inteiro, celular, ensaios, papel e reversão em 1440/390; ações dentro do telefone, menu móvel, orientação horizontal baixa, título longo e preferências de movimento verificadas. Fonte maior/título sem espaço suficiente usa texto legível e fluxo natural. Sem JS, texto e links essenciais permanecem no HTML e a cena não exige rolagem prolongada.

O Codex reiniciou durante a primeira rodada de validação. A suite geral executada simultaneamente ao build ficou sem progresso após desconexões do workerd e foi interrompida para repetição serial. A primeira integração também identificou um problema no teste: o verificador da abertura deixava o viewport móvel para a verificação desktop do ensaio; o runner agora restaura explicitamente o tamanho. Esses resultados não foram contados como passagem.

Tipos após a revisão: exit 0. Lint: exit 0, 26 avisos preexistentes e nenhum erro. Suite geral repetida em série: 400/400, 72 arquivos, exit 0; log `work/cinema/zip-tests-serial.log`. Suite visual: 33/33. Regressão de isolamento das impressões RED→GREEN em `zip-isolation-red.log` e `zip-review-green.log`; navegador após as três correções em `zip-review-browser.log`, com capturas e relatório atualizados em `outputs/zip-match/verified/`.

Build revisado: exit 0. Integração: exit 0, 36 verificações, `PASS_LOCAL`, 18 rotas em cinco larguras, ações, preferências de movimento, formulário simulado, Studio, galerias privadas, persistência, rollback local e zoom real de 200%; sem erros de página, console ou servidor. Logs `work/cinema/zip-build-reviewed.log` e `work/cinema/zip-e2e-reviewed.log`, relatório `outputs/browser-e2e/report.json`.

Após essa compilação, um teste adicional em 390 × 667 demonstrou sobreposição do título inferior do ensaio com o seletor. Uma regra CSS específica para telas móveis entre 560 e 740 px de altura reduz o celular e separa os títulos; observado RED (overlap=true) → GREEN (overlap=false). Evidência `work/cinema/zip-short-phone-final.log` e `outputs/zip-match/verified/punctum-390x667-collection.png`; asserção incorporada ao verificador rastreável. O build foi repetido em `zip-build-final.log`. A integração completa corresponde à compilação anterior a esse ajuste de CSS, validado separadamente no navegador; não foi apresentada como uma nova rodada completa da última compilação.

A revisão independente foi feita pelo agente Locke. Nenhum achado Critical ou Minor; os três Important foram corrigidos. A revisão não julgou fluidez contínua, comportamento de aparelhos específicos ou prontidão de produção apenas por fonte/capturas. As evidências de navegador são locais em Chromium; não representam teste em aparelhos físicos ou WebKit. Sem deploy, push ou merge. Branch local para avaliação visual.
