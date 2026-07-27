# ROTINA 1.5

Aplicativo pessoal mobile-first para rotina, tarefas, alimentação, água, projetos, academia, devocional e finanças separadas.

## O que já funciona

- PWA instalável no iPhone, Android e computador.
- Uso offline depois do primeiro carregamento.
- PIN local de 4 ou 6 dígitos.
- Tela Hoje com tarefa atual e próximas três atividades.
- Rotina-base preenchida com Trendwear, japonês, igreja, academia, refeições, sono e organização.
- Tarefas com importância, energia, prazo, pausa, reagendamento e detecção de engavetamento.
- Regra especial no segundo reagendamento.
- Modo de foco persistente: o cronômetro continua ao fechar a janela, trocar de tela ou reabrir o aplicativo.
- Faixa de foco visível em todas as telas enquanto houver uma sessão ativa.
- Expediente da Trendwear tratado como contexto contínuo, com painel de mini tarefas e revisão de pendências.
- Botão de ajuda que copia o contexto e abre o ChatGPT.
- Água em copos de 250 ml e meta ajustável.
- Alimentação com pesquisa por nome, cálculo automático por gramas, calorias, proteínas, carboidratos e gorduras.
- Base local de alimentos comuns, histórico dos alimentos usados e pesquisa online de produtos e marcas via Open Food Facts.
- Inventário de alimentos, receitas simples e lista de compras.
- Controle semanal de peso e registro de academia.
- Devocional, gratidão, oração e revisão noturna/semanal.
- Projetos Trendwear e Quadro Já, com linha do tempo do lançamento.
- Finanças manuais separadas entre Pessoal, Trendwear CNPJ e Quadro Já.
- Carimbo, som, vibração, XP e progresso sem zerar após um dia ruim.
- Exportação e importação de backup em JSON.


## Atualização 1.5

Esta versão transforma o histórico de alimentação em uma área realmente editável. Cada refeição pode ser aberta, consultada, alterada ou excluída. Também é possível corrigir a gramagem ou remover um alimento individualmente, com recálculo automático dos totais. Consulte `ATUALIZACAO-1.5.md`.

## Atualização 1.4

Esta versão adiciona um bloco de notas rápido sempre acessível. As anotações podem ser editadas, fixadas, excluídas ou transformadas em tarefas. Para atualizar um repositório existente, substitua `app.js`, `styles.css`, `index.html` e `sw.js`. Consulte `ATUALIZACAO-1.4.md`.

## Atualização 1.3

Esta versão corrige o salvamento de refeições com vários alimentos e adiciona a visualização detalhada dos itens. Para atualizar um repositório existente, substitua `app.js`, `styles.css`, `index.html` e `sw.js`. Consulte `ATUALIZACAO-1.3.md`.

## Limitações desta entrega

- Despertador e QR Code estão desativados, conforme solicitado.
- Os dados ficam neste aparelho. Para usar exatamente os mesmos dados em iPhone e PC, exporte o backup em um aparelho e importe no outro.
- Notificações de navegador no iPhone possuem limitações. Elas funcionam melhor com a PWA instalada e, mesmo assim, o sistema pode restringir processos em segundo plano.
- A leitura por foto e código de barras ainda não está ativa. A pesquisa por nome e a inclusão manual já funcionam.
- Não há conexão bancária, calendário externo nem API paga.

## Testar no Windows

1. Extraia a pasta.
2. Dê dois cliques em `INICIAR-WINDOWS.bat`.
3. O navegador abrirá em `http://localhost:8080`.
4. Na primeira abertura, crie seu PIN.

Não abra apenas o arquivo `index.html` diretamente, porque instalação PWA e funcionamento offline exigem um servidor local ou hospedagem HTTPS.

## Instalar no iPhone para usar amanhã

A forma mais rápida é publicar a pasta em uma hospedagem estática HTTPS.

### Opção simples: Netlify Drop

1. Entre no painel do Netlify pelo computador.
2. Abra a área de publicação manual por arrastar e soltar.
3. Arraste a pasta `ROTINA` inteira ou o ZIP descompactado.
4. Abra o endereço HTTPS gerado no Safari do iPhone.
5. Toque em Compartilhar.
6. Escolha **Adicionar à Tela de Início**.
7. Abra o ícone ROTINA e crie seu PIN.

### Uso somente no PC

Execute `INICIAR-WINDOWS.bat`. Os dados ficam salvos no navegador usado.

## Backup

No aplicativo:

1. Abra **Mais**.
2. Entre em **Configurações**.
3. Toque em **Exportar arquivo**.
4. Guarde o JSON em um lugar seguro.

Para levar os dados a outro aparelho, use **Importar arquivo**.

## Estrutura

- `index.html`: entrada do aplicativo.
- `styles.css`: interface mobile e desktop.
- `app.js`: lógica, dados, agenda, tarefas e módulos.
- `manifest.webmanifest`: instalação PWA.
- `sw.js`: cache e uso offline.
- `assets/icons`: ícones do aplicativo.

## Privacidade

Tarefas, finanças, refeições registradas e demais dados pessoais permanecem no armazenamento local do navegador. Ao pesquisar um produto de marca, apenas o texto digitado na busca é enviado à API pública do Open Food Facts para localizar informações nutricionais. O botão do ChatGPT apenas copia um texto para a área de transferência e abre o site do ChatGPT; você decide quando colar e enviar.

Dados de produtos: [Open Food Facts](https://world.openfoodfacts.org/), disponibilizados sob a licença ODbL.

---

## Publicação no GitHub Pages

Este pacote já inclui `.nojekyll` e o fluxo `.github/workflows/pages.yml`.
Consulte `PUBLICAR-NO-GITHUB.md` para publicar e instalar no iPhone.


## Novidades da versão 1.6

- Modos Normal, Sobrecarregado, Crise e Retomada.
- Tarefas ocultas pelo modo ficam protegidas, sem penalização ou engavetamento automático.
- A primeira conclusão em Retomada recebe uma celebração especial de retorno.
- Problema crítico da inscrição estadual com próximas ações e histórico.
- Possibilidade de preparar o modo de hoje ou de amanhã.
- Pausas e reagendamentos em Crise ou Retomada não aumentam os contadores de procrastinação.
