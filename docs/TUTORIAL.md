# 🔔 Word Alert — Tutorial Completo de Instalação e Uso (versão 3.0)

Guia passo a passo para instalar a extensão no Google Chrome, cadastrar palavras-chave, importar planilhas Excel e configurar alertas.

## Sumário

- 1. Instalando a extensão no Chrome
- 2. Visão geral da interface
- 3. Aba Palavras — cadastro manual
- 4. Modo Automático vs. Modo Manual
- 5. Aba Excel — importação em massa
- 6. Aba Config — personalizando cores e comportamento
- 7. Vendo o alerta funcionando em uma página real
- 8. Ativando e desativando a extensão
- 9. Perguntas frequentes

## 1. Instalando a extensão no Chrome

Como esta extensão não está publicada na Chrome Web Store, ela precisa ser carregada manualmente em modo de desenvolvedor. O processo leva menos de um minuto.

**Passo 1: Baixe o projeto**

Baixe este repositório (botão verde **Code → Download ZIP**) e extraia a pasta, ou clone com `git clone https://github.com/RASources/word-alert.git`. Não delete nem mova essa pasta depois de instalada — o Chrome lê a extensão diretamente dela.

**Passo 2: Abra a página de extensões do Chrome**

Abra o Google Chrome e digite o seguinte endereço na barra de navegação:

```
chrome://extensions
```

**Passo 3: Ative o Modo do desenvolvedor**

No canto superior direito da página, ative a chave "Modo do desenvolvedor". Isso vai liberar os botões de carregamento manual de extensões.

**Passo 4: Clique em "Carregar sem compactação"**

Uma janela do explorador de arquivos vai abrir. Navegue até a pasta do projeto e selecione-a. Clique em "Selecionar pasta".

**Passo 5: Confirme que a extensão foi instalada**

Se o cartão da extensão "Word Alert @Rafonts_" aparecer na lista com a chave ativada (azul), a instalação foi concluída com sucesso.

> 💡 **Dica:** fixe a extensão na barra de ferramentas do Chrome clicando no ícone de peça de quebra-cabeça 🧩 ao lado da barra de endereço e depois no alfinete 📌 ao lado de "Word Alert". Assim você terá acesso rápido sempre que precisar.

## 2. Visão geral da interface

Ao clicar no ícone da extensão na barra de ferramentas do Chrome, um pequeno painel (popup) será aberto. Ele é dividido em três abas principais:

- 📋 **Palavras** — cadastro manual de palavras e suas mensagens de alerta
- 📊 **Excel** — importação em massa de mapeamentos via planilha
- ⚙️ **Config** — personalização visual e comportamento dos alertas

No topo, a chave "Ativo" liga ou desliga toda a extensão de uma vez, independente da aba em que você está.

## 3. Aba Palavras — cadastro manual

Esta é a forma mais simples de cadastrar uma regra: você digita a palavra ou expressão que deseja monitorar e a mensagem que deve aparecer quando ela for encontrada na página.

**Passo 1: Digite a palavra a buscar**

No campo da esquerda ("Palavra a buscar…"), digite o texto exato que a extensão deve procurar nas páginas. Pode ser uma palavra única ou uma expressão com várias palavras.

**Passo 2: Digite a mensagem de alerta**

No campo da direita ("Mensagem ao encontrar…"), digite o texto que vai aparecer dentro do alerta quando a palavra for localizada.

Exemplo de preenchimento: a palavra `PRAZO` vai disparar a mensagem `Confirmar a data de entrega`.

**Passo 3: Clique no botão (+) para adicionar**

Ao clicar no botão roxo com o símbolo (+), o par palavra → mensagem é salvo e aparece na lista abaixo dos campos. Você pode adicionar quantos pares quiser, um por vez.

Para remover uma palavra específica, clique no **×** ao lado direito do item. Para remover todas de uma vez, use o ícone de lixeira 🗑️ ao lado do botão "Escanear Página".

> 💡 **Dica:** a busca por padrão não diferencia maiúsculas de minúsculas. Se você quiser que "PRAZO" e "prazo" sejam tratados de forma diferente, ative a opção "Case sensitive" na aba Config.

## 4. Modo Automático vs. Modo Manual

No topo da aba Palavras, dois botões controlam quando a extensão verifica a página em busca das palavras cadastradas:

### ⚡ Modo Automático

A extensão verifica a página automaticamente sempre que ela carrega, e continua observando alterações dinâmicas no conteúdo (como sistemas que atualizam dados sem recarregar a página). É o modo recomendado para uso no dia a dia.

### 🔍 Modo Manual

A extensão não verifica nada automaticamente. Você decide quando quer escanear, clicando no botão "Escanear Página". Útil quando você quer mais controle sobre quando os alertas aparecem, ou em páginas muito pesadas onde a verificação automática poderia deixar a navegação mais lenta.

> 💡 **Dica:** alternar entre os modos não apaga suas palavras cadastradas — a lista permanece intacta, apenas o comportamento de verificação muda.

## 5. Aba Excel — importação em massa

Se você tem muitas palavras para cadastrar, a aba Excel permite importar uma planilha inteira de uma só vez, em vez de digitar cada par manualmente.

**Passo 1: Prepare sua planilha**

Crie um arquivo `.xlsx` ou `.xls` com duas colunas:

- Coluna A: a palavra ou texto a buscar
- Coluna B: a mensagem a exibir quando essa palavra for encontrada

A primeira linha pode conter um cabeçalho (como "Palavra" e "Mensagem") — a extensão detecta isso automaticamente e ignora a primeira linha nesse caso.

**Passo 2: Arraste o arquivo ou clique para selecionar**

Arraste o arquivo da planilha diretamente para a área pontilhada, ou clique nela para abrir o seletor de arquivos.

**Passo 3: Confira a pré-visualização**

A extensão vai ler o arquivo e mostrar uma pré-visualização das primeiras linhas encontradas, junto com a contagem total de pares lidos.

**Passo 4: Clique em "Importar Mapeamentos"**

Ao confirmar a importação, todos os pares da planilha são adicionados à sua lista de palavras (na aba Palavras). Caso uma palavra já exista na lista, ela não será duplicada — apenas as novas são adicionadas.

> 💡 **Dica:** para limpar uma importação antes de confirmar, use o ícone de lixeira 🗑️ ao lado do botão "Importar Mapeamentos". Isso não afeta as palavras já salvas, apenas descarta o arquivo carregado.

## 6. Aba Config — personalizando cores e comportamento

A aba Config permite ajustar como os alertas aparecem na tela e como as palavras são destacadas no conteúdo da página.

### Posição e duração do alerta

Escolha em qual canto da tela o alerta vai aparecer (topo direita, topo esquerda, base direita, base esquerda ou centro), e por quantos segundos ele permanece visível antes de desaparecer automaticamente. Selecionando "∞ Não fechar", o alerta só será removido se você clicar no × manualmente.

### Cor de destaque (RGB personalizado)

Os campos R, G, B e Opac. permitem definir exatamente a cor usada para destacar (highlight) as palavras encontradas no texto da página. O quadrado ao lado mostra uma pré-visualização em tempo real da cor escolhida, já considerando a opacidade.

Exemplo de cor personalizada: verde (R:0, G:230, B:120) com 40% de opacidade.

### Modo Arco-íris

Ao ativar esta opção, as palavras encontradas piscam continuamente percorrendo todas as cores do espectro (vermelho, laranja, amarelo, verde, azul, violeta) em um efeito contínuo de arco-íris, em vez de usar a cor RGB fixa configurada acima.

### Som de notificação e Case sensitive

- **Som de notificação:** toca um som sempre que uma palavra é encontrada, além do alerta visual.
- **Case sensitive:** quando ativado, a extensão diferencia maiúsculas de minúsculas na busca. Quando desativado (padrão), a busca ignora essa diferença.

### Salvando as configurações

Depois de ajustar as opções desejadas, clique no botão roxo "Salvar Configurações" no final da aba. O botão muda temporariamente para "✅ Salvo!" confirmando que tudo foi gravado.

> 💡 **Dica:** as configurações salvas valem para todas as páginas que você visitar — não é necessário configurar novamente em cada site.

## 7. Vendo o alerta funcionando em uma página real

Depois de cadastrar suas palavras (manualmente ou via Excel) e estando no Modo Automático, basta navegar normalmente. No momento em que a extensão encontrar uma palavra cadastrada no texto da página, dois efeitos acontecem simultaneamente:

1. A palavra é destacada (highlight) diretamente no texto da página, na cor configurada.
2. Um alerta flutuante aparece no canto da tela configurado, mostrando a palavra encontrada e a mensagem associada a ela.

Exemplo: a extensão encontrou `PRAZO` no texto da página, destacou a palavra e exibiu o alerta com a mensagem `Confirmar a data de entrega`.

O alerta pode ser fechado manualmente clicando no × no canto superior direito dele, ou desaparece automaticamente após o tempo configurado na aba Config (caso não esteja definido como "∞ Não fechar").

## 8. Ativando e desativando a extensão

Caso você precise pausar temporariamente todos os alertas — por exemplo, durante uma apresentação ou para evitar distrações — use a chave "Ativo" no topo do painel, ao lado do nome da extensão.

Essa configuração afeta a extensão como um todo, em todas as abas e janelas do navegador, até que você a ligue novamente.

## 9. Perguntas frequentes

### A extensão funciona em qualquer site?

Sim. Ela analisa o texto visível de qualquer página que você visitar no Chrome, desde que esteja ativada e no Modo Automático (ou que você use o escaneamento manual).

### Posso cadastrar a mesma palavra duas vezes com mensagens diferentes?

Não. Cada palavra (sem diferenciar maiúsculas/minúsculas, a menos que "Case sensitive" esteja ativado) só pode ter uma mensagem associada. Tentar cadastrar uma palavra duplicada faz o campo piscar em vermelho, sinalizando que ela já existe.

### O que acontece se eu importar uma planilha com palavras que já tenho cadastradas?

A extensão ignora automaticamente as duplicatas e importa apenas os pares novos, informando quantos foram adicionados e quantos foram ignorados por já existirem.

### Minhas palavras e configurações ficam salvas se eu fechar o Chrome?

Sim. Tudo é salvo localmente no armazenamento da extensão e permanece disponível mesmo depois de reiniciar o computador ou o navegador.

### Posso usar a extensão em mais de um computador?

Sim, mas as configurações não se sincronizam automaticamente entre instalações diferentes. Você precisará importar a mesma planilha Excel (ou recadastrar as palavras manualmente) em cada computador onde a extensão for instalada.

### A extensão envia meus dados para algum servidor?

Não. Toda a leitura de páginas, busca de palavras e processamento de planilhas Excel acontece localmente, no seu navegador. Nenhum dado é enviado para fora do seu computador.

---

Word Alert v3.0 — @Rafonts_
