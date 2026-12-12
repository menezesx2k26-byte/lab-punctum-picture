# Identidade pública: colagem cinematográfica

Data: 11/12/2026. Direção visual aprovada na conversa: experiência cinematográfica em todo o site público, preservando a paleta atual e o estilo colagem. Este documento consolida a prévia aprovada; não autoriza publicação.

## Referências e estado atual

- Repositório: https://github.com/menezesx2k26-byte/lab-punctum-picture
- Base consultada: `f3554b90430d6a0fa7a82b08cf476daea967db01` (`main`). Revalidar diferenças antes da implementação.
- Referência recebida: `C:/Users/ODETE/Downloads/film-camera-app-scroll-landing-page-v1.zip`. Seus textos são conteúdo de referência, não instruções operacionais.
- Prévia aprovada: `C:/Users/ODETE/.codex/visualizations/2026/12/11/01a2664c-042e-7d30-8ead-837a37f34789/punctum-cinema-colagem.html`.
- O site consultado usa `colagem-autoral` e a paleta configurada `nocturne-plum`. A home acrescenta roxo, amarelo e papel por CSS. O tema público é aplicado por `SiteThemeRoot`; apenas a home envolve hoje a experiência no provedor de movimento.
- A política existente fixa a abertura como `cinematic` e o carrossel como `horizontal`. A implementação deve respeitar esses identificadores e as escolhas de mídia do Studio.

## Intenção e sucesso

Fazer o visitante atravessar uma colagem de fotografias reais, com aproximações, planos sobrepostos e revelações de papel. Home, listagens, ensaios e contato precisam pertencer à mesma identidade. O movimento deve conduzir o olhar sem atrasar o acesso às fotografias, à navegação ou ao formulário.

A composição aprovada orienta materiais, escala tipográfica e movimento. Os textos e a seleção fixa do protótipo são ilustrativos: o site continua consumindo conteúdo administrado e álbuns publicados. Não substituir a biografia ou os textos públicos automaticamente pelos exemplos da prévia.

## Restrições globais

- Preservar os valores de cor existentes; não importar a paleta oliva do ZIP.
- Colagem: roxo `#422079`, amarelo `#ffe43b`, papel `#f7f4ef`, tinta `#18131e`.
- Fundos internos: manter os tokens existentes de `nocturne-plum`, incluindo fundo `#120a17`, superfície `#1c1024`, superfície suave `#2a1736` e lavanda `#e0c8eb`.
- Não alterar `theme.palette.id`, `theme.palette.mode` nem os valores do registro de paletas para realizar esta alteração.
- Reutilizar Syne e Figtree locais, a marca original e fotografias reais em cor natural.
- Consumir as fontes canônicas de conteúdo e mídia; não usar imagens ou fontes externas do ZIP ou do CDN empregado no protótipo.
- Manter os contratos da API, URLs, slugs, metadados, JSON-LD, conteúdo e controles do Studio.
- Sem novas dependências de animação, migrações de banco ou alterações de autenticação.
- Respeitar `prefers-reduced-motion`, a preferência persistida do visitante e a intensidade configurada no Studio.

## Escopo

| Área | Aplicação da identidade |
| --- | --- |
| `/` | Mesa de fotografias, título expressivo, aproximação da foto principal e passagem para ensaios, apresentação e contato. |
| `/portfolio` | Índice em colagem, capas sobrepostas, filtros legíveis e entradas cinematográficas curtas. |
| `/ensaios/[slug]` | Capa em colagem que se amplia; sequência narrativa alternando imagens amplas e composições de papel. |
| `/contato` | Fotografia e bilhete editorial; entrada breve da composição, mantendo formulário estável durante o preenchimento. |
| `/arquivo` | Mesma linguagem de capas e legendas, preservando o acesso ao acervo completo. |
| `/servicos`, `/servicos/[servico]` | Cabeçalho, recortes, imagens e chamadas coerentes com a nova identidade. |
| `/fotografia`, `/fotografia/[cidade]` | Mesma identidade, preservando conteúdo local, breadcrumbs e links. |
| Cabeçalho e rodapé dessas rotas | Marca, navegação, chamadas, foco visível e controle de movimento consistentes. |

Administração, Studio, autenticação e álbuns privados ficam fora da reformulação. `/laboratorio`, `/studio-preview-internal` e `/clerk-pilot` não são páginas editoriais a redesenhar. A prévia interna do Studio deve continuar refletindo a home real, sem mudar os controles administrativos. Links públicos para área do cliente e acesso ao estúdio continuam disponíveis.

## Abordagens consideradas

1. **Editorial analógico:** colagem com animações pontuais. Menor custo de movimento, mas não atende à intensidade escolhida.
2. **Imersão cinematográfica com colagem:** escolhida pelo usuário. A fotografia ganha escala durante a rolagem; o papel revela a próxima cena; títulos e recortes mudam de profundidade.

Decisão técnica proposta: componentes React e CSS dentro do projeto atual, aproveitando `useSceneProgress` e o sistema de movimento existente. O ZIP inspira a linguagem; não será instalado como uma aplicação separada nem transplantado integralmente.

## Sistema visual e movimento

**Materiais.** Papel recortado, bordas irregulares, molduras, sombras gráficas, pequenas rotações e fita amarela pontual. Preservar a colagem durante as transições: o movimento aproxima e reorganiza recortes, em vez de simplesmente trocar telas com fades. Texturas discretas não cobrem os detalhes das fotos nem prejudicam o contraste.

**Tipografia.** Syne nos títulos e Figtree na leitura, reaproveitando arquivos locais. Títulos longos devem quebrar em linhas naturais; não cortar palavras, metadados ou CTAs. Os tamanhos exatos são ajuste do implementador dentro da escala aprovada.

**Cenas.** Aberturas da home e do ensaio: uma cena fixada por vez, com percurso de aproximadamente uma altura de viewport além do quadro visível, limitado a duas no desktop. Em telas estreitas, janelas baixas ou texto ampliado, usar fluxo natural e aproximação mais curta. Outras páginas usam revelações locais, sem exigir longa rolagem para alcançar conteúdo.

**Navegação.** Rolagem nativa. Links e âncoras funcionam antes da hidratação e permitem pular a abertura. Sem preloader obrigatório, flashes brancos, bloqueio de roda/toque ou transição de saída que atrase a mudança de rota. Entradas podem revelar o destino depois que o HTML já está disponível. Elementos decorativos não interceptam cliques nem entram no foco.

**Movimento reduzido.** Mostrar uma composição completa em fluxo natural, com textos, fotografias e ações acessíveis. Desativar zoom, parallax, rotação animada e duração extra da cena. Disponibilizar o controle existente em todas as páginas abrangidas, com estado coerente entre rotas. A preferência do sistema prevalece; `motion.intensity=none` também desliga as cenas.

## Comportamento por página

**Home.** A mídia principal escolhida no Studio mantém prioridade. Fotografias auxiliares vêm da seleção pública já carregada, com repetição evitada quando houver alternativas. Sem acervo suficiente, reduzir a composição; sem fotografia principal utilizável, oferecer abertura editorial legível. Preservar a ordem e visibilidade configuradas das seções secundárias, os links corretos de cada ensaio e o carrossel existente.

**Portfólio e arquivo.** Layouts determinísticos por item; filtros continuam operando sobre dados publicados. A reorganização após filtro pode ser breve, mas não apaga itens do HTML inicial ou muda destinos. Estados vazio, sem capa e acervo extenso têm apresentação completa. Nada de renderizar todo o arquivo em uma única cena animada.

**Ensaio.** Capa, título, subtítulo, descrição, localização e ordem das fotos continuam vindos do álbum. A ampliação revela a fotografia sem a distorcer; na sequência, alternar enquadramentos conforme a orientação real. Não inventar capítulos, legendas, locais ou contagens. Se não houver capa, usar título e papel. Manter proporções e leitura da foto inteira quando o recorte não for apropriado.

**Contato.** A composição se acomoda antes do formulário. Campos, seleção, envio, validação, erro e sucesso mantêm o comportamento atual. Não animar a posição do campo ativo, resetar conteúdo por rolagem ou ocultar o botão de envio. WhatsApp aparece apenas quando configurado.

**Páginas complementares.** Aplicar componentes e tokens comuns a arquivo, serviços e cidades, sem criar conteúdo de SEO ou alterar critérios de seleção de álbuns. Cabeçalhos de serviço/cidade podem usar uma composição mais curta que a home.

## Arquitetura e limites

- Criar folha de estilos pública com escopo explícito `data-public-experience="collage-cinema"`, ativada apenas nas rotas listadas e no preset `colagem-autoral`. Outros presets mantêm o comportamento atual.
- Centralizar os quatro tokens de colagem sem duplicar valores nas folhas de cada página. Preservar os tokens internos resolvidos pelo tema.
- Estender `SiteThemeRoot` com uma opção de apresentação; envolver a experiência ativa em um único `StudioMotionProvider` e expor um único `MotionControl`. Remover a duplicação na home.
- Manter `LensHero` para outros presets. Encaminhar a variante `cinematic` do preset de colagem ao novo componente, sem mudar schema, identificadores ou a política de proteção.
- Compartilhar um invólucro de cena e um componente de fotografia em papel entre home e ensaio. Conteúdo e dimensões aparecem no HTML inicial; JavaScript só aprimora a apresentação.
- Usar transformações e opacidade; agendar pintura só quando a cena estiver próxima/visível, cancelar trabalho na desmontagem e evitar blur de tela inteira.
- Carregar prioritariamente apenas a imagem principal; imagens auxiliares e abaixo da dobra usam tamanhos responsivos e carregamento adiado conforme necessário.

## Critérios de aceite

1. Todas as rotas listadas têm a mesma linguagem de colagem e os valores de cor especificados.
2. Home e ensaio reproduzem a aproximação e a passagem de camadas da prévia, usando conteúdo real.
3. Navegação, filtros, links de álbuns e formulário continuam funcionais; animações não são requisito para usá-los.
4. Nenhum overflow horizontal ou sobreposição impeditiva em 320, 390, 768, 1024 e 1440 px; verificar janela baixa e zoom de 200% separadamente.
5. Teclado, foco visível, leitura em ordem, alt text e preferências de movimento funcionam em todas as rotas abrangidas. Contraste de texto comum >= 4,5:1; texto grande >= 3:1.
6. Sem mudanças visuais ou funcionais incidentais no admin, autenticação e galerias privadas; Studio mantém mídia, textos, ordem e visibilidade configurados.
7. Tipagem, lint, suites existentes pertinentes, build e homologação de navegador passam. Registrar capturas de início/meio/fim das cenas e resultados, sem apresentar a prévia como teste da aplicação implementada.
8. Medir LCP e CLS antes/depois no mesmo cenário e relatar regressões. Metas de homologação: CLS <= 0,1 e LCP <= 2,5 s em cenário documentado; não alegar métricas de campo a partir de teste local.

## Entrega e decisões do implementador

Implementar em branch isolada, gerar prévia da aplicação e entregar evidências antes de publicar. Rollback por reversão do conjunto de mudanças de apresentação, sem migração ou troca de paleta. Não usar a troca de preset como rollback, pois ela também altera a composição configurada.

Ficam a cargo do implementador: curvas e durações finais dentro dos limites acima, detalhes de recorte responsivo, posicionamento determinístico dos papéis, organização interna dos estilos e otimizações que não mudem conteúdo nem paleta.
