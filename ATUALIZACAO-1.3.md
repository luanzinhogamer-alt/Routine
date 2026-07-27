# ROTINA 1.3 — correção de refeições com vários alimentos

Esta versão corrige o fluxo de registro de refeições e adiciona o histórico detalhado dos alimentos.

## O que foi corrigido

- Pressionar Enter durante a pesquisa não salva mais a refeição antes da hora.
- Cada alimento adicionado permanece visível no construtor da refeição.
- O botão final informa quantos alimentos serão salvos.
- Todos os itens são gravados juntos, com gramas, calorias, proteína, carboidrato e gordura.
- O histórico de refeições agora possui o botão **Ver alimentos**.
- Ao abrir uma refeição, aparecem todos os alimentos registrados e os totais.
- Refeições antigas que já possuíam itens detalhados são migradas e preservadas.

## Como atualizar manualmente no GitHub

Antes da atualização, abra o ROTINA e use **Mais → Configurações → Exportar arquivo**.

Na raiz do repositório, substitua:

- `app.js`
- `styles.css`
- `index.html`
- `sw.js`

Envie também este arquivo `ATUALIZACAO-1.3.md`.

Depois que o GitHub Pages concluir a publicação:

1. Abra o endereço no Safari.
2. Atualize a página duas vezes.
3. Feche completamente o ROTINA instalado.
4. Abra novamente pelo ícone da tela inicial.

## Observação sobre refeições já registradas

Se uma refeição antiga realmente foi salva contendo apenas um alimento, os itens que não chegaram a ser gravados não podem ser reconstruídos automaticamente. A partir da versão 1.3, o aplicativo mostra a quantidade exata de alimentos antes de salvar para evitar esse problema.
