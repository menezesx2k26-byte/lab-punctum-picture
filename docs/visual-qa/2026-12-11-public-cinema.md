# Colagem cinematográfica — entrega e validação

11/12/2026. Implementação local concluída para revisão visual. **Não houve push, merge, deploy ou publicação.**

Prévia da aplicação: http://localhost:3000/

Ensaio para revisão: http://localhost:3000/ensaios/ritos-de-luz

Branch: `codex/colagem-cinematografica`. Revisão da aplicação testada: `dc193a748a3cde7afe4cd1a6512060708eba438a`, sobre a base `f3554b90430d6a0fa7a82b08cf476daea967db01`. Os commits seguintes de documentação não alteram o bundle testado.

## O que foi aplicado

Home e ensaios compartilham cenas de rolagem nativa: recortes fotográficos se aproximam e revelam a imagem principal. Portfólio, arquivo, contato, serviços e cidades usam os mesmos papéis, molduras, rotações, títulos e entradas curtas. A home mantém o carrossel e o conteúdo editável do Studio; o formulário permanece estável durante a digitação.

A paleta de colagem mantém exatamente `#422079`, `#ffe43b`, `#f7f4ef` e `#18131e`; fundos internos continuam usando os tokens ameixa/lavanda existentes. O registro de paletas, schemas, migrations, backend, autenticação e galerias privadas não foram modificados. Sem novas dependências, fontes externas ou imagens do ZIP.

A apresentação é ativada explicitamente nas rotas públicas e somente no preset `colagem-autoral`. Outros presets preservam a abertura anterior. Há um controle de movimento por página; preferência do visitante, preferência do sistema e intensidade do Studio são respeitadas. Sem JavaScript, os títulos, fotografias e links continuam disponíveis em fluxo normal.

## Verificações executadas

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` | Passou |
| `npm run lint` | 0 erros; 26 avisos no log, incluindo código existente e ferramentas locais ignoradas pelo Git |
| `npm test -- --maxWorkers=1 --testTimeout=60000` | 393/393 testes, 71/71 arquivos |
| `npx vitest run --config vitest.collage.config.ts` | 20/20 testes de renderização e limites de apresentação |
| Testes Node de evidência/lançamento do zoom | 3/3 testes; zoom real de 200%, sem CSS zoom ou pinch |
| `npm run build` | Passou |
| `npm run test:e2e`, com Chrome local | `PASS_LOCAL`; 36 verificações; 0 erros de página, console ou respostas 5xx inesperadas |
| axe-core WCAG 2.1 A/AA nas nove rotas públicas | 0 violações automáticas em cada rota |
| Revisão independente do código | Um problema importante corrigido e verificado; nenhum item menor adiado |

A suíte de integração precisou de um worker e timeout de 60 segundos nesta máquina; os timeouts iniciais também ocorriam na base. Não foram alteradas as expectativas dos testes para compensar a execução local.

O runner do build verifica também isolamento de clientes, mídia privada, upload, publicação **local** do Studio, seleção de capa, persistência após restart, rollback local, logout e cinco telas em zoom real de 200%. Não utiliza contas, bancos ou buckets de produção.

## Cobertura visual e funcional

As rotas `/`, `/portfolio`, `/ensaios/[slug]`, `/contato`, `/arquivo`, `/servicos`, `/servicos/[servico]`, `/fotografia` e `/fotografia/[cidade]` foram verificadas em 320, 390, 768, 1024 e 1440 px. A suite anterior mantém verificações adicionais em 360, 375, 430 e 640 px. Nenhum overflow horizontal foi detectado nesses cenários.

Foram exercitados: clique real no CTA da home; início, meio e fim das cenas; redução de movimento durante a cena e entre páginas; fotografia indisponível; filtros e destinos distintos de ensaios; preservação de valores e foco do formulário durante rolagem; erro e sucesso simulados de envio; HTML com JavaScript desativado. Nenhuma mensagem real de contato foi enviada.

Evidências:

- [Relatório do build no navegador](../../outputs/browser-e2e/report.json)
- [Cenas e navegação do build](../../outputs/browser-e2e/public-cinema/public-cinema.json)
- [Prévia com fotografias do acervo local](../../outputs/public-cinema-dev/public-cinema.json)
- [Home — composição inicial](../../outputs/public-cinema-dev/home-start.png)
- [Home — aproximação](../../outputs/public-cinema-dev/home-middle.png)
- [Ensaio — composição inicial](../../outputs/public-cinema-dev/essay-start.png)
- [Ensaio — aproximação completa](../../outputs/public-cinema-dev/essay-end.png)
- [Acessibilidade das nove rotas](../../work/cinema/public-accessibility.json)

As imagens dos testes do build são fixtures sintéticas; as capturas da prévia de desenvolvimento usam uma seleção real e pública do repositório. A prévia local não copia os dados privados ou todo o acervo remoto atual.

## Desempenho observado

Cenário: bundle de produção em workerd local no Windows, Chrome, viewport 1440×1000, sem limitação artificial de rede/CPU, página nova por amostra e três execuções por rota. Mesma seleção local de fotografias e infraestrutura para base e candidato. Valores abaixo são medianas; carga da máquina e emulação de imagens introduzem variação. Não são métricas de campo.

| Página | LCP base | LCP candidato | CLS base | CLS candidato |
| --- | ---: | ---: | ---: | ---: |
| Home | 876 ms | 656 ms | 0,000437 | 0,000994 |
| Portfólio | 14.376 ms | 9.392 ms | 0,000829 | 0,000553 |
| Fé e Tradição | 9.584 ms | 7.284 ms | 0,000491 | 0,000255 |
| Contato | 736 ms | 332 ms | 0,002091 | 0,001994 |

CLS ficou abaixo da meta de 0,1 em todas as páginas medidas. **A meta absoluta de LCP de 2,5 segundos não foi atingida no portfólio e no ensaio no emulador local**, embora as medianas tenham diminuído em relação à base. O maior atraso observado acompanha a entrega/transformação local das imagens. A equivalência com o provedor real não foi estabelecida; validar o orçamento de carregamento no ambiente de homologação real antes de tratar o desempenho como aprovado para publicação. Não foi alterado o pipeline de imagens ou o backend como parte da reformulação visual.

- [Amostras da base](../../work/cinema/metrics-baseline.json)
- [Amostras finais](../../work/cinema/metrics-candidate.json)

## Revisão e correções comprovadas

- Uma barra transparente herdada interceptava os botões da abertura. Teste de alvo e clique físico falhou antes da correção e passou após restringir a área interativa e reservar espaço para as ações.
- O rodapé escuro herdava tinta escura de uma regra `!important` anterior. A regra antiga foi excluída apenas da nova apresentação; auditoria de contraste passou depois.
- A ativação da altura da cena após hidratação causava CLS de aproximadamente 0,343. A geometria é agora reservada desde o primeiro paint, com fallback `noscript`; o teste local passou com CLS de aproximadamente 0,001.
- A evidência antiga de zoom confundia largura externa da janela com viewport nativo no Windows. O teste agora relaciona zoom lido do CDP, largura CSS, largura nativa e pixels da captura. Continua exigindo zoom real 2, escala de pinch 1 e captura completa; os testes de navegador passaram.

## Decisões de execução e limites

- Tarefas de shell, cenas e estilos foram agrupadas em um commit coerente, pois compartilham os mesmos contratos. Isso torna cherry-pick por página menos conveniente, sem mudar o escopo.
- O contrato canônico de publicação continua recusando álbuns sem capa pronta. O fallback sem capa é defensivo no componente; a reformulação não torna álbuns incompletos publicamente acessíveis.
- Evidências e ledger ficaram em `work/cinema`, já ignorado pelo Git, com ferramentas PowerShell no lugar dos auxiliares de shell que pressupõem títulos de tarefas em inglês. Isso não altera a aplicação.
- A adaptação do teste de zoom mede o viewport do navegador, preservando as verificações de zoom e de captura completa. Não simula um dispositivo nem modifica configurações do usuário.
- A revisão independente não repetiu todos os fluxos de Studio/área privada: eles foram executados pelo runner local do build. Build e métricas finais foram verificados pelo executor.
- Sem testes em aparelhos físicos, leitor de tela ou WebKit nesta entrega. Candidatos manuais do axe não equivalem a violações confirmadas nem a uma certificação completa de acessibilidade.
- Nenhum item menor de revisão foi adiado. A ressalva de desempenho acima permanece aberta para homologação real.

## Próximo passo

Revisar a aplicação em http://localhost:3000/ e o ensaio de referência. A branch e o worktree permanecem preservados. Publicação e integração com a branch principal dependem de uma instrução posterior do usuário, após a revisão visual e a avaliação da ressalva de carregamento de imagens.
