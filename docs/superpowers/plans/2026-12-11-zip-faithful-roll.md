# Punctum — composição e rolagem do ZIP

**Pedido vinculante:** refazer seguindo a composição e a sequência reais do ZIP, usando fotos, textos e cores do Punctum, em celular e desktop. Substitui a decisão anterior de apenas adaptar o zoom à composição existente.

**Arquitetura:** nova abertura isolada da home; os ensaios e demais rotas conservam seus componentes. Reutilizar o conteúdo administrado e a preferência de movimento. Adaptar a geometria e os tempos do Shutter Roll (MIT), preservando sua licença. Nenhum asset, fonte, texto ou filtro fotográfico da demonstração entra no produto.

1. Capturar o ZIP executado em 1440/390 px: mesa, mergulho, quadro inteiro, dobra para celular, quatro conjuntos e papel que sobe. Concluído em `outputs/zip-match/reference-*`.
2. Testes RED/GREEN da sequência: 0,15–2,2 mergulho; 2,2–2,6 quadro inteiro; 2,6–3,6 dobra; uma tela por conjunto; 8,4–9,4 ejeção e subida do papel. Número de conjuntos adapta-se ao acervo, sem inventar imagens.
3. `ShutterRollHero`, hook e CSS próprios: reproduzir coordenadas relativas das impressões, câmera amarela em CSS, luz/textura em roxo, título inclinado embaixo à esquerda e cartão embaixo à direita; móvel empilha apenas título/cartão dentro do quadro, mantendo a mesa e a mesma coreografia.
4. Integrar `CinematicCollageHero` como encaminhador para a nova abertura. Foto principal do Studio prevalece; títulos laterais e celular mostram ensaios reais com destinos reais; papel final usa o texto administrado da seção seguinte e fotos do mesmo acervo. Conteúdo configurado das demais seções permanece na ordem existente.
5. Verificar no navegador os dois tamanhos em cada etapa, reversão, navegação por toque/teclado, reduções de movimento e mudança de orientação; imagens indisponíveis e pouco acervo. Comparar visualmente às capturas do ZIP, além de verificar dimensões/estados. Executar tipagem, lint, suite dirigida, suite geral, build e E2E pertinentes. Registrar prévia e capturas, sem publicar.

**Limites:** o celular apresenta fotografias e ensaios reais; não simula um aplicativo funcional de câmera nem inventa filmes, QR de compartilhamento ou número de participantes. A forma do celular e a posição das palavras seguem a referência. Sistema/visitante/Studio podem desligar a coreografia; fluxo natural em janela baixa e texto ampliado.
