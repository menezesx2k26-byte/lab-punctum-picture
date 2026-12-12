# Colagem cinematográfica do site público — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicar a identidade aprovada ao site público inteiro, preservando paleta, conteúdo administrado e colagem, com transições cinematográficas acessíveis.

**Architecture:** Evoluir o renderer React atual e compartilhar a apresentação entre as páginas públicas. Ativar estilos e cenas apenas no preset `colagem-autoral`, usando o sistema de movimento existente; os dados continuam nos loaders canônicos. Não portar a aplicação Vite do ZIP nem alterar o backend.

**Tech Stack:** React 19, TypeScript, Next/Vinext, CSS, infraestrutura atual Cloudflare e testes existentes Vitest/Playwright; versões do `package.json` do checkout de execução.

**Spec:** [Desenho da identidade](../specs/2026-12-11-colagem-cinematografica-design.md).

## Global Constraints

- Preservar os valores de cor existentes; não importar a paleta oliva do ZIP.
- Colagem: roxo `#422079`, amarelo `#ffe43b`, papel `#f7f4ef`, tinta `#18131e`.
- Fundos internos: manter os tokens existentes de `nocturne-plum`, incluindo fundo `#120a17`, superfície `#1c1024`, superfície suave `#2a1736` e lavanda `#e0c8eb`.
- Não alterar `theme.palette.id`, `theme.palette.mode` nem os valores do registro de paletas para realizar esta alteração.
- Reutilizar Syne e Figtree locais, a marca original e fotografias reais em cor natural.
- Consumir as fontes canônicas de conteúdo e mídia; não usar imagens ou fontes externas do ZIP ou do CDN empregado no protótipo.
- Manter os contratos da API, URLs, slugs, metadados, JSON-LD, conteúdo e controles do Studio.
- Sem novas dependências de animação, migrações de banco ou alterações de autenticação.
- Respeitar `prefers-reduced-motion`, a preferência persistida do visitante e a intensidade configurada no Studio.

## Review Focus

1. Preferência de movimento muda durante uma cena ou entre rotas: desativar animação e fixação sem esconder conteúdo. Testar na tarefa 1 e no navegador na tarefa 6.
2. Álbum sem capa, acervo vazio, poucas fotos ou falha da imagem: manter links e composição legível, sem foto fictícia. Testar nas tarefas 2, 3 e 6.
3. Títulos longos, texto ampliado, janela baixa e orientação alterada: ações permanecem acessíveis e a cena usa fluxo natural. Testar nas tarefas 2 e 6.
4. Troca de filtros ou navegação durante animação: preservar destinos, foco e ordem; desmontar observadores. Testar nas tarefas 3 e 6.
5. Edição no Studio ou uso de outro preset: respeitar mídia/conteúdo/ordem e não aplicar a apresentação nova a áreas privadas. Testar nas tarefas 1, 2 e 6.

## Preparação da execução

- [ ] Obter checkout real do repositório em uma branch `codex/colagem-cinematografica`, com isolamento conforme o ambiente. A pasta local deste plano contém apenas `.git` sem commits/remoto; não é uma cópia da aplicação.
- [ ] Ler os `AGENTS.md` presentes no checkout e comparar a base `f3554b90430d6a0fa7a82b08cf476daea967db01` com o HEAD; ajustar referências se houver evolução.
- [ ] Levar este plano e a especificação ao checkout. Registrar o desenho junto à documentação; não inicializar uma história Git desconectada da aplicação para isso.
- [ ] Instalar com `npm ci`; registrar baseline de `npm run typecheck`, `npm run lint`, `npm test`, `npx vitest run --config vitest.collage.config.ts`, `npm run build` e `npm run test:e2e`. Seguir `scripts/e2e/README.md` para o navegador isolado.
- [ ] Capturar baseline das páginas públicas, preferência de movimento, LCP e CLS no mesmo cenário que será usado ao final. Registrar falhas preexistentes sem atribuí-las à mudança.

## Mapa dos arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `app/public-cinema.css` (novo) | Tokens de colagem, materiais e layouts públicos, sempre com escopo explícito. |
| `app/components/SiteThemeRoot.tsx` | Ativação opt-in e um provedor/controle de movimento por experiência. |
| `app/components/visual/CinematicScene.tsx` (novo) | Invólucro de cena progressiva usando `useSceneProgress`. |
| `app/components/visual/CollagePrint.tsx` (novo) | Fotografia com dimensões, papel e legenda opcional. |
| `app/components/visual/CinematicCollageHero.tsx` (novo) | Abertura da home. |
| `app/components/visual/CinematicAlbumHero.tsx` (novo) | Abertura do ensaio a partir do álbum real. |
| `app/components/HomeExperience.tsx`, `app/sections/home/HomeRenderer.tsx`, `app/sections/home/HomeHeroSection.tsx` | Integrar identidade sem alterar as variantes de configuração. |
| `app/components/LiveAlbum.tsx`, `PortfolioGrid.tsx`, `EssayLink.tsx`, `ArchiveGrid.tsx`, `SiteChrome.tsx` | Aplicação aos componentes públicos existentes. |
| Páginas em `app/portfolio`, `app/ensaios/[slug]`, `app/contato`, `app/arquivo`, `app/servicos`, `app/fotografia` | Ativar apresentação e composições por rota, preservando loaders. |
| `app/collage-home.css` | Remover apenas tokens/regras que forem substituídos, preservando estilos ainda usados. |
| `tests/unit/public-cinema-frontend.spec.tsx` (novo), `vitest.collage.config.ts` | Contratos do HTML inicial; incluir explicitamente o novo teste TSX na configuração Node. |
| `scripts/e2e/public-cinema-evidence.mjs` (novo), `scripts/e2e/punctum-browser.mjs` | Homologação da experiência no navegador isolado atual. |

Não modificar `shared/config/immersive-policy.ts` ou schemas para obter o novo visual. Alterações em `useSceneProgress.ts` só para corrigir limites de cena, limpeza ou adaptação; preservar o contrato das cenas existentes.

## Tarefa 1: Fundação pública e movimento compartilhado

**Arquivos:** `SiteThemeRoot.tsx`, `HomeExperience.tsx`, `SiteChrome.tsx`, `app/public-cinema.css`, `app/collage-home.css`, `motion-preference.tsx` se necessário; teste novo TSX e `vitest.collage.config.ts`.

**Interfaces:** acrescentar `presentation?: "default" | "collage-cinema"` a `SiteThemeRoot`, padrão `default`. Emitir `data-public-experience="collage-cinema"` somente quando a opção estiver ativa e o preset resolvido for `colagem-autoral`. Reutilizar as assinaturas existentes de `StudioMotionProvider`, `MotionControl` e `useReducedMotion`.

- [ ] Criar testes SSR com `renderToStaticMarkup`: configuração de colagem + opt-in emite o marcador; configuração de outro preset ou apresentação padrão não emite; conteúdo e link de pular navegação continuam no HTML. Testar também que a ativação não muda os valores resolvidos da paleta recebida.
- [ ] Executar `npx vitest run --config vitest.collage.config.ts`; confirmar falha pelos contratos novos antes de implementar.
- [ ] Implementar a opção, os tokens compartilhados e o provedor único. Home deixa de criar um provedor e controle adicionais. Não aplicar o novo escopo em layouts administrativos ou privados.
- [ ] Integrar cabeçalho/rodapé com os materiais e fontes existentes. Reservar espaço para navegação, controles e WhatsApp, sem remover links atuais.
- [ ] Executar a suite TSX e `npm run typecheck`; verificar no navegador que alternar movimento não muda a paleta e que a preferência do sistema bloqueia a animação.
- [ ] Commit: `feat: add scoped public collage cinema foundation`.

## Tarefa 2: Home cinematográfica em colagem

**Arquivos:** novos `CinematicScene.tsx`, `CollagePrint.tsx`, `CinematicCollageHero.tsx`; `HomeExperience.tsx`, `HomeRenderer.tsx`, `HomeHeroSection.tsx`, CSS e teste TSX.

**Interfaces propostas:**

```ts
type CinemaHeroImage = { src: string; alt: string; width: number; height: number };
CinematicScene(props: { children: ReactNode; className?: string; label: string }): ReactNode;
CollagePrint(props: { image: CinemaHeroImage; caption?: string; decorative?: boolean; className?: string }): ReactNode;
CinematicCollageHero(props: {
  copy: EditorialConfig["home"]["hero"];
  section: HomeSectionConfig;
  hero: CinemaHeroImage;
  images: readonly CarouselImage[];
}): ReactNode;
```

Adicionar `visualIdentity?: string` a `HomeHeroSection`; `HomeRenderer` passa `config.identity.sourcePresetId`. Em `cinematic` + `colagem-autoral`, usar a nova abertura; demais casos mantêm `LensHero` e as variantes existentes. A imagem `hero` respeita o resolvedor atual e a precedência explícita do Studio. Sem `heroMedia` ou `appearance.backgroundImageId`, preservar o fallback cinematográfico existente `getPublicVisualAsset("cinematicHero")`, a fotografia da vela; não trocar implicitamente pela imagem de retrato usada como fallback de outras variantes.

- [ ] Acrescentar testes SSR: um H1 com texto administrado; CTA com destino real; mídia selecionada prevalece; lista auxiliar vazia não inventa fotos; imagens decorativas não criam nomes/focos duplicados; renderização com título longo preserva o texto integral.
- [ ] Rodar a suite TSX e confirmar falhas relevantes.
- [ ] Implementar componentes e estilos da abertura. Reaproveitar o hook de progresso; preservar conteúdo no HTML e renderização estática antes da hidratação. Não adicionar preloader ou scroll controlado por JavaScript.
- [ ] Preservar o carrossel e as seções configuradas; encaixar revelações de papel sem trocar IDs ou destinos. Ativar `presentation` em `HomeExperience`, inclusive no uso pelo preview existente do Studio.
- [ ] Verificar mídia do Studio, zero/uma/poucas fotos, título longo, janela baixa, sem JavaScript e movimento reduzido. Comparar início/meio/fim com a prévia aprovada.
- [ ] Rodar suite TSX, `npm test -- tests/unit/immersive-policy.spec.ts tests/unit/home-render-plan.spec.ts tests/unit/studio-hero-media.spec.ts tests/unit/collage-theme.spec.ts` e `npm run typecheck`.
- [ ] Commit: `feat: build cinematic collage home using managed content`.

## Tarefa 3: Portfólio, arquivo e ensaios

**Arquivos:** `app/portfolio/page.tsx`, `app/arquivo/page.tsx`, `app/ensaios/[slug]/page.tsx`, `LiveAlbum.tsx`, `PortfolioGrid.tsx`, `EssayLink.tsx`, `ArchiveGrid.tsx`, novo `CinematicAlbumHero.tsx`, CSS e teste TSX.

**Interfaces:** `CinematicAlbumHero({ album }: { album: PublicAlbum }): ReactNode`. Acrescentar `presentation?: "default" | "collage-cinema"` a `LiveAlbum`; padrão mantém compatibilidade. `LiveAlbum` seleciona a abertura e preserva a sequência canônica. `PortfolioGrid({ albums })` e os destinos de `EssayLink` não mudam.

- [ ] Criar testes SSR para ensaio sem capa, título integral, descrição ausente, imagens verticais/horizontais e ordem original. Usar fixture publicada sintética, sem conteúdo real privado. Verificar que capas diferentes apontam para slugs diferentes e que não surgem capítulos/localizações inventados.
- [ ] Rodar a suite TSX e confirmar falhas pelos novos componentes/contratos.
- [ ] Ativar apresentação nas três rotas e implementar abertura e sequência em colagem. Cobrir ausência de capa com composição editorial, sem recurso externo.
- [ ] Aplicar organização determinística às listagens, mantendo filtros, estado vazio e acervo completo. A decoração não reduz a área clicável nem sobrepõe o seletor móvel.
- [ ] Verificar filtros, voltar/avançar do navegador, navegação durante a cena e links após reorganização. Não alterar a semântica de 404 ou publicação dos álbuns.
- [ ] Executar suite TSX, `npm test -- tests/unit/portfolio.spec.ts tests/unit/public-content.spec.ts tests/unit/album-artwork.spec.ts` e `npm run typecheck`.
- [ ] Commit: `feat: extend cinematic collage to portfolio archive and essays`.

## Tarefa 4: Contato estável e integrado

**Arquivos:** `app/contato/page.tsx`, CSS; `ContactForm.tsx` apenas se for necessário acrescentar marcação visual, mantendo submissão e estado.

**Interfaces:** preservar `ContactForm({ site?, whatsappLabel? })`, nomes dos campos e POST `/api/public/inquiries`.

- [ ] Estender a homologação de navegador com teste de preencher campos, percorrer a página e verificar que os valores e o foco permanecem. Simular envio com fixtures locais para sucesso, validação e falha, sem enviar mensagens reais.
- [ ] Executar o cenário antes da mudança visual e registrar a falha apenas da expectativa visual nova; não forçar falha de um comportamento já correto.
- [ ] Criar composição de fotografia/bilhete e entrada curta; ativar apresentação na rota. Manter o formulário em fluxo estável, sem transformações no campo ativo.
- [ ] Verificar teclado, erro/sucesso visíveis, botão durante envio e WhatsApp somente quando configurado.
- [ ] Executar `npm run typecheck`, `npm run lint` e os cenários de contato da homologação.
- [ ] Commit: `feat: apply collage cinema styling to public contact`.

## Tarefa 5: Serviços, cidades e consistência pública

**Arquivos:** `app/servicos/page.tsx`, `app/servicos/[servico]/page.tsx`, `app/fotografia/page.tsx`, `app/fotografia/[cidade]/page.tsx`, CSS e homologação.

**Interfaces:** as rotas passam `presentation="collage-cinema"` ao shell; loaders, modelos e funções `generateMetadata`/JSON-LD mantêm assinaturas e resultados.

- [ ] Acrescentar à homologação uma página de serviço e uma cidade reais das fixtures, mais seus índices; verificar breadcrumbs, títulos, CTA de contato e links de ensaios corretos. Confirmar que cidade sem álbum local usa o fallback atual.
- [ ] Rodar os cenários e registrar a diferença visual esperada antes da aplicação.
- [ ] Aplicar cabeçalhos em colagem e revelações curtas; manter leitura e acesso direto ao contato, sem repetir a longa abertura da home.
- [ ] Executar `npm test -- tests/unit/local-seo.spec.ts tests/unit/service-pages.spec.ts tests/unit/service-seo.spec.ts`, suite TSX e `npm run typecheck`.
- [ ] Commit: `feat: unify public service and location page identity`.

## Tarefa 6: Homologação e entrega para publicação

**Arquivos:** novo `scripts/e2e/public-cinema-evidence.mjs`, `scripts/e2e/punctum-browser.mjs`, documentação de QA e evidências ignoradas em `outputs/browser-e2e/`.

**Interface:** exportar `verifyPublicCinema(page, { origin, outputDir, albumSlug }): Promise<void>`; usar a página Playwright e o álbum publicado da fixture do runner existente. Lançar erro nas asserções falhas e gravar evidências sanitizadas; não abrir outro ambiente ou usar recursos remotos de produção.

- [ ] Integrar os cenários das tarefas 1–5 ao runner. Exercitar mudança de preferência no meio da cena, navegação durante movimento, título longo, ausência de capa, poucas fotos e imagem indisponível. Asserções funcionais precedem capturas.
- [ ] Verificar home, portfólio, ensaio, contato, arquivo, índices e detalhes de serviço/cidade em 320, 390, 768, 1024 e 1440 px. Capturar início/meio/fim das aberturas. Verificar janela baixa, orientação e zoom real de 200% conforme infraestrutura existente.
- [ ] Verificar HTML inicial com JavaScript desativado, foco/teclado, ordem de leitura, alt text, contraste e todos os modos de movimento. Nenhuma ação essencial deve depender de hover.
- [ ] Verificar que `LensHero` continua funcionando em outro preset e que admin, login e galerias privadas não recebem o escopo novo. Testar publicação local no Studio sem perder textos, mídia, ordem ou visibilidade.
- [ ] Executar `npm run typecheck`, `npm run lint`, `npm test`, `npx vitest run --config vitest.collage.config.ts`, `npm run build` e `npm run test:e2e`; todos precisam terminar sem novos erros.
- [ ] Comparar LCP/CLS com baseline no mesmo dispositivo/rede/perfil. Documentar cenário e limitações; resolver regressões antes de entregar, com metas da especificação e sem prometer desempenho de campo.
- [ ] Revisar diff para confirmar ausência de mudança de paleta, banco, autenticação, fontes externas, conteúdo fictício ou assets do ZIP. Registrar SHA do build e relatório de homologação.
- [ ] Entregar prévia da aplicação e capturas para revisão; preparar PR em rascunho se solicitado. Publicação é uma etapa posterior, pois não foi solicitada nesta fase de planejamento.
- [ ] Commit: `test: verify public cinematic collage experience`.

## Ordem, rollback e status

Executar 1 → 2 → 3 → 4 → 5 → 6. As páginas compartilham shell, tokens e movimento; recomendo execução pelo mesmo implementador para manter continuidade visual, com revisão final independente. Se delegada, manter esses contratos e evitar edições concorrentes no CSS compartilhado.

Rollback por reversão dos commits de apresentação e validação do build anterior; sem alteração de dados e sem troca de preset. Não aplicar configuração ou deploy enquanto o trabalho for apenas este plano.

Status na elaboração: desenho e plano documentados a partir da prévia aprovada. Revisão independente do desenho concluída em 11/12/2026: nenhuma decisão importante pendente. Autorrevisão do plano conferiu cobertura de rotas, contratos dos componentes, preservação da paleta e testes para os cinco riscos listados.

Execução em 11/12/2026: implementação e verificações locais concluídas, com prévia disponível e nenhuma publicação. O [relatório de entrega](../../visual-qa/2026-12-11-public-cinema.md) registra resultados, agrupamento dos commits e a ressalva aberta de LCP no emulador de imagens. As caixas acima preservam o roteiro original; o relatório registra a execução efetiva.
