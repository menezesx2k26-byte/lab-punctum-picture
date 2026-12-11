# Colagem cinematográfica imersiva

GOAL PUNCTUM-PICTURE-IMMERSIVE-CINEMA-002 · 11/12/2026 · Direção 2 aprovada. Consolidação das decisões já implementadas na prévia local a partir de b6b7452, complementando a especificação de colagem cinematográfica anterior.

## Identidade e escopo

A colagem é um conjunto de fotografias autorais em papel, com profundidade, aproximação progressiva, expansão e corte que encaminha a próxima cena. Manter roxo #422079, amarelo #ffe43b, papel #f7f4ef, tinta #18131e, tokens nocturne-plum, tipografia, marca, conteúdos/ordem/mídia do Studio, URLs, SEO, filtros, formulário e acessibilidade. Aplicar apenas à experiência pública Colagem Autoral. Home, portfólio, ensaios, arquivo, contato, serviços e fotografia/localização compartilham materiais e ritmo. Laboratório, autenticação, administração e portal de cliente mantêm as funções existentes.

## Referências e alternativas

ZIP fornecido: Shutter Roll Template, Kedhareswer Naidu, MIT, React 18/Vite 6/Tailwind 4. Inspiração: composição, aproximação à impressão, expansão, recorte de saída. O original tem preloader, cena de 10,4 alturas de viewport e fotos de referência geradas por IA. A solução local é independente, usa fotografias do Punctum, cena de 2,8 alturas de viewport em desktop, rolagem nativa e sem preloader.

React Bits, consultado em 11/12/2026: https://reactbits.dev/get-started/index e registros TS-CSS em https://reactbits.dev/r/. Disponibilidade HTTP confirmada para ScrollExpand, ScrollReveal, AnimatedContent, CircularGallery, ImageTrail, Stack, ScrollStack, ScrollFloat, TiltedCard, PixelTransition, HalftoneReveal. Metadados do registro declaram GSAP para ScrollReveal, AnimatedContent, ImageTrail e ScrollFloat; Motion para Stack; ausência de dependência declarada nos demais não garante ausência de imports. Parallax, máscara, smooth scroll e transições de página são tratados como famílias de efeitos; não se atribui disponibilidade nominal sem verificação. Licença oficial https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md: MIT com Commons Clause 1.0, copyright 2026 David Haz, integração comercial permitida conforme licença, restrições à venda/redistribuição autônoma dos componentes. Nenhum código React Bits incorporado: adaptação independente de ideias.

Alternativas: CSS/rAF reaproveita o pipeline existente, tem SSR e fallback nativo, evita duplicar o controle de rolagem; WAAPI serviria para transições temporais, mas exigiria sincronização extra; Motion e GSAP permitiriam coreografias prontas com custo de dependência e novo gerenciamento de ciclo de vida; galeria circular/WebGL conflitaria com layout editorial, teclado e leitura das imagens. Decisão: CSS + rAF + funções puras e galeria horizontal nativa; sem dependências novas.

## Movimento

CinematicScene e useSceneProgress compartilham cinemaTimeline: aproximação 0,04–0,34; expansão 0,34–0,68; sustentação até 0,82; corte 0,82–1. As camadas foreground/middle/background recebem intervalos e intensidade distintos. Interpolação smoothstep reversível. Aberturas desktop com quadro sticky, perspectiva, corte de papel e foto principal crescente; telas baixas/estreitas/zoom usam fluxo natural. Entrada de cartões por CSS view timeline onde disponível. Controles/links continuam em HTML. none, subtle e expressive respeitam Studio, sistema e preferência persistida do visitante. Sem JS a composição permanece legível.

## Fotografia e páginas

Home e ensaio usam cena comum e fotos existentes. Ensaios preservam sequência e proporções; composição defensiva sem capa, mas a publicação canônica de ensaio exige capa pronta. Portfólio usa impressões assimétricas e dimensões reais; reel usa navegação horizontal e perspectiva progressiva. Arquivo, contato, serviços e localização recebem revelações locais e mantêm contratos funcionais. Contato conserva campos e foco, inclusive durante validação.

ResponsivePhoto seleciona sheet 640 quando o quadro permite (1x), gallery 1600 em DPR 2 ou quadro maior, preserva a proporção e decodifica async. Primeira foto prioritária; demais lazy. Fallback sheet → gallery → placeholder acessível. O backend existente negocia AVIF/WebP/JPEG e Vary/cache, sem alterar originais ou rotas. Dimensões de banco válidas prevalecem; catálogo verificado por Sharp com autoOrient cobre 113 originais estáticos legados. DTO público não expõe chaves privadas. Sem migração. Hero mantém a estratégia anterior. Preload adicional foi evitado para não competir com a imagem essencial.

## Aceitação

Prévia navegável, expansão mensurável, retorno reversível, corte que revela próxima cena, cinco larguras e 200% de zoom, teclado, movimento reduzido, falhas de mídia, filtros, formulário e regressão Studio/privado. Evidências e limitações no relatório visual correspondente. Revisão independente e homologação de desempenho são verificações explícitas, não presumidas. Publicação exige autorização posterior.
