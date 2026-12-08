// Word Alert — Background Service Worker
// Garante que o content script seja re-injetado quando necessário.

chrome.runtime.onInstalled.addListener(() => {
  // Inicializar storage com defaults se ainda não existir
  chrome.storage.local.get(['wordMappings'], (data) => {
    if (!data.wordMappings) {
      chrome.storage.local.set({
        wordMappings: [],
        mode: 'auto',
        enabled: true,
        position: 'top-right',
        duration: 5,
        highlightColor: '#6c63ff40',
        sound: false,
        caseSensitive: false,
      });
    }
  });
});
