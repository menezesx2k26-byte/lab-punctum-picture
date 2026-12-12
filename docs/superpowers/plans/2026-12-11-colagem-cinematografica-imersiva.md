# Plano incremental — colagem cinematográfica imersiva

GOAL PUNCTUM-PICTURE-IMMERSIVE-CINEMA-002. Branch codex/colagem-cinematografica; base b6b7452. Consolidação retrospectiva das tarefas em andamento, com interfaces, testes e critérios rastreáveis. Executar no worktree existente. Sem dependências novas, alterações de produção ou merge.

| Tarefa | Arquivos e interface | Verificação / aceite |
|---|---|---|
| T1. Recuperar referências e base | especificação anterior, ZIP, registros e licença React Bits; git status, git rev-parse HEAD | identificar causas da abertura de baixa intensidade, preservar conteúdo e paleta; documentar alternativas |
| T2. Coreografia reversível | app/components/visual/cinema-timeline.ts, useSceneProgress.ts, CinematicScene.tsx, app/public-cinema.css; cinemaTimeline(progress,intensity) | RED/GREEN em tests/unit/public-cinema.spec.ts; início, expansão, hold, corte, reversão, intensidade zero |
| T3. Proporções e carregamento | shared/public-content.ts, shared/static-photo-dimensions.json, scripts/static-photo-dimensions.mjs, app/lib/album-artwork.ts, ResponsivePhoto.tsx | dimensões DB ou catálogo, autoOrient, DTO sem chaves; node scripts/static-photo-dimensions.mjs --check; tests/integration/worker.spec.ts e testes frontend |
| T4. Portfólio e ensaio | EssayLink.tsx, LiveAlbum.tsx, PhotoCarousel.tsx, app/lib/portfolio.ts, app/public.css e public-cinema.css | fotos inteiras, capas proporcionais, DPR1 sheet/DPR2 gallery, fallback, eager/lazy, reel teclado e toque; SSR e tests/unit/portfolio.spec.ts |
| T5. Regressão pública e mobile | scripts/e2e/public-cinema-evidence.mjs e scripts/e2e/punctum-browser.mjs | 18 rotas concretas, 320/390/768/1024/1440, CTA, sequência, formulário erro/sucesso sem envio real, reduzido/persistido/SSR, fallback e zoom real; suite privada/admin/Studio |
| T6. Medições e evidências | work/cinema/metrics.mjs, outputs/public-cinema-immersive, outputs/browser-e2e; docs/visual-qa/2026-12-11-colagem-cinematografica-imersiva.md | 3 amostras por rota com condições equivalentes, registrar LCP/CLS, tamanhos e limitações; revisão independente e verificação da prévia |
| T7. Fechamento | git diff --check, git status, commits locais e relatório de QA | npm run test, npm run lint, npm run typecheck, npm run build, npm run test:e2e; npx vitest run --config vitest.collage.config.ts; nenhuma publicação |

T2 e T3 são independentes até integração com T4. T5 depende de T2–T4; T6 mede o build validado, evitando concorrência com browser pesado. T7 depende de evidência, revisão e auditoria integral do GOAL. A prévia local em http://localhost:3000/ é a entrega para avaliação humana.
