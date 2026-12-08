// ─── STATE ───────────────────────────────────────────────────────────────────
let pendingMappings = [];

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setupTabs();
  setupModeButtons();
  setupWordPanel();
  setupExcelPanel();
  setupColorBuilder();
  setupSettings();
  setupScanButton();
  setupMasterToggle();
});

// ─── LOAD STATE ───────────────────────────────────────────────────────────────
function loadState() {
  chrome.storage.local.get(
    ['wordMappings', 'mode', 'enabled', 'position', 'duration',
     'highlightRgb', 'rainbowMode', 'sound', 'caseSensitive'],
    (data) => {
      document.getElementById('masterToggle').checked = data.enabled !== false;

      const mode = data.mode || 'auto';
      setActiveMode(mode);

      renderWordList(data.wordMappings || []);

      // settings
      if (data.position)         document.getElementById('positionSelect').value = data.position;
      if (data.duration != null) document.getElementById('durationSelect').value = String(data.duration);
      document.getElementById('soundToggle').checked   = !!data.sound;
      document.getElementById('caseSensitive').checked = !!data.caseSensitive;

      // rainbow
      const rainbow = !!data.rainbowMode;
      document.getElementById('rainbowMode').checked = rainbow;
      if (rainbow) document.getElementById('rainbowIcon').classList.add('spin');
      setColorBuilderDisabled(rainbow);

      // RGB restore
      if (data.highlightRgb) {
        const { r, g, b, a } = data.highlightRgb;
        document.getElementById('rgbR').value = r;
        document.getElementById('rgbG').value = g;
        document.getElementById('rgbB').value = b;
        document.getElementById('rgbA').value = a;
      }
      updateColorPreview();
    }
  );
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
function setupTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
  });
}

// ─── MASTER TOGGLE ────────────────────────────────────────────────────────────
function setupMasterToggle() {
  document.getElementById('masterToggle').addEventListener('change', (e) => {
    chrome.storage.local.set({ enabled: e.target.checked });
    sendToContent({ action: 'setEnabled', enabled: e.target.checked });
  });
}

// ─── MODE BUTTONS ─────────────────────────────────────────────────────────────
function setupModeButtons() {
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setActiveMode(btn.dataset.mode);
      chrome.storage.local.set({ mode: btn.dataset.mode });
      sendToContent({ action: 'setMode', mode: btn.dataset.mode });
    });
  });
}

function setActiveMode(mode) {
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  const btn = document.querySelector(`.mode-btn[data-mode="${mode}"]`);
  if (btn) btn.classList.add('active');
}

// ─── WORD PANEL ───────────────────────────────────────────────────────────────
function setupWordPanel() {
  const wordInput = document.getElementById('wordInput');
  const msgInput  = document.getElementById('msgInput');
  const addBtn    = document.getElementById('addBtn');
  const clearAll  = document.getElementById('clearAllBtn');

  addBtn.addEventListener('click', addWordMapping);
  wordInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') msgInput.focus(); });
  msgInput.addEventListener('keydown',  (e) => { if (e.key === 'Enter') addWordMapping(); });

  clearAll.addEventListener('click', () => {
    if (confirm('Remover todos os mapeamentos?')) {
      chrome.storage.local.set({ wordMappings: [] });
      renderWordList([]);
      sendToContent({ action: 'updateMappings', mappings: [] });
    }
  });
}

function addWordMapping() {
  const word = document.getElementById('wordInput').value.trim();
  const msg  = document.getElementById('msgInput').value.trim();
  if (!word) return;

  chrome.storage.local.get(['wordMappings'], (data) => {
    const list = data.wordMappings || [];
    if (list.find(m => m.word.toLowerCase() === word.toLowerCase())) {
      flashInput('wordInput', '#5a2222');
      return;
    }
    list.push({ word, msg: msg || '' });
    chrome.storage.local.set({ wordMappings: list });
    renderWordList(list);
    sendToContent({ action: 'updateMappings', mappings: list });
    document.getElementById('wordInput').value = '';
    document.getElementById('msgInput').value  = '';
    document.getElementById('wordInput').focus();
  });
}

function flashInput(id, color) {
  const el = document.getElementById(id);
  el.style.borderColor = color;
  setTimeout(() => { el.style.borderColor = ''; }, 800);
}

function renderWordList(list) {
  const container = document.getElementById('wordList');
  if (!list || list.length === 0) {
    container.innerHTML = '<div class="empty-state">Nenhuma palavra cadastrada</div>';
    return;
  }
  container.innerHTML = list.map((m, i) => `
    <div class="word-item">
      <div class="word-item-left">
        <span class="word-badge" title="${escHtml(m.word)}">${escHtml(m.word)}</span>
        <span class="word-arrow">→</span>
        <span class="word-msg" title="${escHtml(m.msg || '(sem mensagem)')}">${escHtml(m.msg || '<em style="color:#444">sem mensagem</em>')}</span>
      </div>
      <button class="remove-btn" data-index="${i}" title="Remover">×</button>
    </div>
  `).join('');

  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      chrome.storage.local.get(['wordMappings'], (data) => {
        const list = data.wordMappings || [];
        list.splice(parseInt(btn.dataset.index), 1);
        chrome.storage.local.set({ wordMappings: list });
        renderWordList(list);
        sendToContent({ action: 'updateMappings', mappings: list });
      });
    });
  });
}

// ─── EXCEL PANEL ──────────────────────────────────────────────────────────────
function setupExcelPanel() {
  const dropArea  = document.getElementById('dropArea');
  const fileInput = document.getElementById('fileInput');
  const importBtn = document.getElementById('importBtn');
  const clearBtn  = document.getElementById('clearExcelBtn');

  dropArea.addEventListener('click', () => fileInput.click());
  dropArea.addEventListener('dragover', (e) => { e.preventDefault(); dropArea.classList.add('drag-over'); });
  dropArea.addEventListener('dragleave', () => dropArea.classList.remove('drag-over'));
  dropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    dropArea.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) handleExcelFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) handleExcelFile(e.target.files[0]);
  });

  importBtn.addEventListener('click', () => {
    if (!pendingMappings.length) return;
    chrome.storage.local.get(['wordMappings'], (data) => {
      const existing = data.wordMappings || [];
      let added = 0;
      pendingMappings.forEach(pm => {
        if (!existing.find(e => e.word.toLowerCase() === pm.word.toLowerCase())) {
          existing.push(pm);
          added++;
        }
      });
      chrome.storage.local.set({ wordMappings: existing });
      renderWordList(existing);
      sendToContent({ action: 'updateMappings', mappings: existing });
      showExcelStatus(`✅ ${added} mapeamento(s) importado(s)! (${pendingMappings.length - added} duplicata(s) ignorada(s))`, 'success');
      document.getElementById('excelPreview').style.display = 'none';
      importBtn.disabled = true;
      pendingMappings = [];
      setTimeout(() => { document.querySelector('.tab[data-tab="words"]').click(); }, 1200);
    });
  });

  clearBtn.addEventListener('click', () => {
    pendingMappings = [];
    document.getElementById('excelPreview').style.display = 'none';
    document.getElementById('excelStatus').style.display  = 'none';
    importBtn.disabled = true;
    document.getElementById('fileInput').value = '';
  });
}

function handleExcelFile(file) {
  const validExt = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
  if (!validExt) { showExcelStatus('❌ Arquivo inválido. Use .xlsx ou .xls', 'error'); return; }

  showExcelStatus('⏳ Lendo arquivo…', 'info');
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);
      const wb   = XLSX.read(data, { type: 'array' });
      const ws   = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      if (!rows || rows.length < 2) { showExcelStatus('❌ Planilha vazia.', 'error'); return; }

      const firstRow = rows[0];
      const isHeader = firstRow.length >= 2 &&
        (String(firstRow[0]).toLowerCase().includes('palavra') ||
         String(firstRow[0]).toLowerCase().includes('buscar')  ||
         String(firstRow[0]).toLowerCase().includes('search')  ||
         String(firstRow[0]).toLowerCase().includes('texto'));
      const startRow = isHeader ? 1 : 0;
      const mappings = [];
      for (let i = startRow; i < rows.length; i++) {
        const word = String(rows[i][0] || '').trim();
        const msg  = String(rows[i][1] || '').trim();
        if (word) mappings.push({ word, msg });
      }
      if (!mappings.length) { showExcelStatus('❌ Nenhuma palavra na coluna A.', 'error'); return; }

      pendingMappings = mappings;
      renderExcelPreview(mappings);
      showExcelStatus(`✅ ${mappings.length} linha(s) encontrada(s). Clique em "Importar".`, 'success');
      document.getElementById('importBtn').disabled = false;
    } catch (err) {
      showExcelStatus('❌ Erro: ' + err.message, 'error');
    }
  };
  reader.readAsArrayBuffer(file);
}

function renderExcelPreview(mappings) {
  const preview = document.getElementById('excelPreview');
  const max = Math.min(mappings.length, 8);
  let html = '';
  for (let i = 0; i < max; i++) {
    const m = mappings[i];
    html += `<div class="preview-row">
      <span class="preview-search">${escHtml(m.word)}</span>
      <span class="preview-arrow">→</span>
      <span class="preview-msg">${escHtml(m.msg || '(sem mensagem)')}</span>
    </div>`;
  }
  if (mappings.length > max)
    html += `<div style="text-align:center;color:#555;font-size:11px;padding:4px">… e mais ${mappings.length - max} linha(s)</div>`;
  preview.innerHTML = html;
  preview.style.display = 'block';
}

function showExcelStatus(msg, type) {
  const el = document.getElementById('excelStatus');
  el.textContent = msg;
  el.className   = 'excel-status ' + type;
}

// ─── COLOR BUILDER ────────────────────────────────────────────────────────────
function setupColorBuilder() {
  ['rgbR', 'rgbG', 'rgbB', 'rgbA'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      clampRgbInput(id);
      updateColorPreview();
    });
  });

  document.getElementById('rainbowMode').addEventListener('change', (e) => {
    const on = e.target.checked;
    document.getElementById('rainbowIcon').classList.toggle('spin', on);
    setColorBuilderDisabled(on);
  });
}

function clampRgbInput(id) {
  const el  = document.getElementById(id);
  const max = id === 'rgbA' ? 100 : 255;
  let v = parseInt(el.value) || 0;
  if (v < 0)   v = 0;
  if (v > max) v = max;
  el.value = v;
}

function updateColorPreview() {
  const r = parseInt(document.getElementById('rgbR').value) || 0;
  const g = parseInt(document.getElementById('rgbG').value) || 0;
  const b = parseInt(document.getElementById('rgbB').value) || 0;
  const a = parseInt(document.getElementById('rgbA').value) || 25;

  const alphaDecimal = a / 100;

  // update the fill div directly — no pseudo-elements involved
  const fill = document.getElementById('colorPreviewFill');
  if (fill) fill.style.background = `rgba(${r},${g},${b},${alphaDecimal})`;

  // update hex label (without alpha, for readability)
  const hexR = r.toString(16).padStart(2, '0');
  const hexG = g.toString(16).padStart(2, '0');
  const hexB = b.toString(16).padStart(2, '0');
  document.getElementById('colorHexDisplay').textContent = `#${hexR}${hexG}${hexB}`;
}

function getRgbaString() {
  const r = parseInt(document.getElementById('rgbR').value) || 0;
  const g = parseInt(document.getElementById('rgbG').value) || 0;
  const b = parseInt(document.getElementById('rgbB').value) || 0;
  const a = parseInt(document.getElementById('rgbA').value) || 25;
  return `rgba(${r},${g},${b},${(a / 100).toFixed(2)})`;
}

function setColorBuilderDisabled(disabled) {
  ['rgbR', 'rgbG', 'rgbB', 'rgbA'].forEach(id => {
    document.getElementById(id).disabled = disabled;
    document.getElementById(id).style.opacity = disabled ? '0.35' : '1';
  });
  document.getElementById('colorBuilder').style.opacity = disabled ? '0.45' : '1';
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
function setupSettings() {
  document.getElementById('saveSettings').addEventListener('click', () => {
    const r = parseInt(document.getElementById('rgbR').value) || 0;
    const g = parseInt(document.getElementById('rgbG').value) || 0;
    const b = parseInt(document.getElementById('rgbB').value) || 0;
    const a = parseInt(document.getElementById('rgbA').value) || 25;
    const rainbow = document.getElementById('rainbowMode').checked;

    const settings = {
      position:      document.getElementById('positionSelect').value,
      duration:      parseInt(document.getElementById('durationSelect').value),
      highlightColor: getRgbaString(),
      highlightRgb:  { r, g, b, a },
      rainbowMode:   rainbow,
      sound:         document.getElementById('soundToggle').checked,
      caseSensitive: document.getElementById('caseSensitive').checked,
    };
    chrome.storage.local.set(settings);
    sendToContent({ action: 'updateSettings', settings });

    const btn = document.getElementById('saveSettings');
    btn.textContent = '✅ Salvo!';
    setTimeout(() => { btn.textContent = '💾 Salvar Configurações'; }, 1500);
  });
}

// ─── SCAN BUTTON ──────────────────────────────────────────────────────────────
function setupScanButton() {
  document.getElementById('scanBtn').addEventListener('click', () => {
    sendToContent({ action: 'scanNow' });
    window.close();
  });
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function sendToContent(msg) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, msg, () => {
        if (chrome.runtime.lastError) {}
      });
    }
  });
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
