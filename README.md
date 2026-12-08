# 🔔 Word Alert

Extensão para Google Chrome que monitora palavras em páginas web e mostra alertas personalizados quando elas aparecem — com destaque no texto, importação de regras via Excel e várias opções de personalização.

> **Versão:** 3.0 · **Manifest:** V3 · **Navegador:** Google Chrome

## O que ela faz

- **Monitora palavras-chave** em qualquer página que você visita
- **Mostra um alerta flutuante** com uma mensagem que você definiu para cada palavra
- **Destaca a palavra** diretamente no texto da página (cor personalizável ou modo arco-íris)
- **Importa regras em massa** de uma planilha Excel (coluna A: palavra, coluna B: mensagem)
- **Modo automático ou manual** de verificação da página
- **Tudo local:** nenhuma informação sai do seu navegador

## Instalação

A extensão não está publicada na Chrome Web Store, então ela é instalada manualmente em modo de desenvolvedor. Leva menos de um minuto:

1. Baixe este repositório (botão verde **Code → Download ZIP**) e extraia a pasta, ou clone com `git clone https://github.com/RASources/word-alert.git`
2. No Chrome, abra `chrome://extensions`
3. Ative o **Modo do desenvolvedor** (canto superior direito)
4. Clique em **Carregar sem compactação** e selecione a pasta do projeto
5. Pronto! O cartão "Word Alert @Rafonts_" aparece na lista de extensões

> Não delete nem mova a pasta depois de instalada — o Chrome lê a extensão diretamente dela. Para acesso rápido, fixe a extensão na barra de ferramentas clicando no ícone de quebra-cabeça 🧩 ao lado da barra de endereço e depois no alfinete 📌.

## Como usar

### 📋 Aba Palavras

Digite a palavra a buscar e a mensagem que deve aparecer quando ela for encontrada, e clique no botão **(+)**. Exemplo:

- Palavra: `PRAZO`
- Mensagem: `Confirmar a data de entrega`

Clique no **×** ao lado de um item para removê-lo, ou na lixeira 🗑️ para remover todos de uma vez.

### ⚡ Modo Automático vs. 🔍 Modo Manual

- **Automático (recomendado):** a extensão verifica a página sempre que ela carrega e continua observando mudanças dinâmicas no conteúdo.
- **Manual:** nada é verificado automaticamente — clique em **Escanear Página** quando quiser verificar.

### 📊 Aba Excel

Prepare uma planilha `.xlsx` ou `.xls` com duas colunas (A: palavra, B: mensagem). A primeira linha pode ser um cabeçalho — a extensão detecta e ignora. Arraste o arquivo para a área indicada, confira a pré-visualização e clique em **Importar Mapeamentos**. Palavras duplicadas são ignoradas.

### ⚙️ Aba Config

- **Posição e duração** do alerta (cantos da tela ou centro; tempo visível ou "∞ Não fechar")
- **Cor de destaque** (RGB + opacidade) para as palavras encontradas
- **Modo arco-íris:** as palavras piscam percorrendo todas as cores do espectro
- **Som de notificação** ao encontrar uma palavra
- **Case sensitive:** diferencia maiúsculas de minúsculas na busca (padrão: desativado)

Clique em **Salvar Configurações** para gravar. As configurações valem para todas as páginas.

## Privacidade

Toda a leitura de páginas, busca de palavras e processamento de planilhas acontece **localmente, no seu navegador**. Nenhum dado é enviado para nenhum servidor. As palavras e configurações ficam salvas no armazenamento local da extensão (`chrome.storage.local`).

## Por que a extensão pede acesso a todos os sites?

Para monitorar palavras, a extensão precisa ler o texto das páginas que você visita — por isso o Chrome mostra o aviso de acesso a todos os sites. Ela só lê o texto visível da página e nunca envia esse conteúdo para lugar nenhum.

## Estrutura do projeto

```
word-alert/
├── manifest.json          # Configuração da extensão (Manifest V3)
├── background.js          # Service worker (inicializa as configurações)
├── content.js             # Lê a página, destaca palavras e mostra os alertas
├── popup.html / popup.js  # Painel da extensão (Palavras, Excel, Config)
├── libs/
│   └── xlsx.mini.min.js   # SheetJS — leitura de planilhas Excel
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Tutorial completo

O guia passo a passo de instalação e uso está em [docs/TUTORIAL.md](docs/TUTORIAL.md).

## Feito com

Este projeto foi desenvolvido por Rafael Correia (@Rafonts_) com a ajuda do Claude (assistente de IA da Anthropic) — da ideia ao código, passando pelos testes e pela documentação.

## Licença

Este projeto está sob a licença MIT — veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## English summary

**Word Alert** is a Chrome extension (Manifest V3) that watches web pages for keywords you define and shows a floating alert with a custom message whenever one is found, highlighting the word on the page. Rules can be added manually or imported in bulk from an Excel spreadsheet (column A: word, column B: message). It supports auto/manual scan modes, customizable alert position, duration, highlight color (or rainbow mode), notification sound, and case-sensitive matching. Everything runs locally in the browser — no data ever leaves your computer.
