/* Logger simples para coletar erros e eventos de diagnóstico.
   Usa localStorage (chave: meufin_logs) para armazenamento local.
   Exporta funções para adicionar/listar/limpar logs e instala handlers globais.
*/

const LOG_KEY = 'meufin_logs';

function nowISO() {
  return new Date().toISOString();
}

function readAll() {
  try {
    const raw = localStorage.getItem(LOG_KEY) || '[]';
    return JSON.parse(raw);
  } catch (e) {
    // se parcel de parse falhar, resetar
    localStorage.setItem(LOG_KEY, '[]');
    return [];
  }
}

function writeAll(arr) {
  localStorage.setItem(LOG_KEY, JSON.stringify(arr.slice(-1000))); // limitar histórico
}

export function addLog({ level = 'error', message = '', stack = '', context = null } = {}) {
  const logs = readAll();
  logs.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 8), ts: nowISO(), level, message, stack, context });
  writeAll(logs);
  // também mostra no console para devs
  try { console[level] ? console[level](message, context || '') : console.log(message); } catch (e) {}
}

export function listLogs({ limit = 100 } = {}) {
  const logs = readAll();
  if (limit) return logs.slice(-limit).reverse();
  return logs.reverse();
}

export function clearLogs() {
  localStorage.removeItem(LOG_KEY);
}

// Instala handlers globais de captura de erro
function initGlobalHandlers() {
  if (window.__meufin_logger_installed) return;
  window.__meufin_logger_installed = true;

  window.addEventListener('error', (evt) => {
    try {
      addLog({ level: 'error', message: evt.message || 'Error', stack: evt.error?.stack || evt.filename + ':' + evt.lineno + ':' + evt.colno, context: { type: 'error' } });
    } catch (e) { /* swallow */ }
  });

  window.addEventListener('unhandledrejection', (evt) => {
    try {
      const reason = evt.reason;
      addLog({ level: 'error', message: reason?.message || String(reason) || 'Unhandled Rejection', stack: reason?.stack || '', context: { type: 'unhandledrejection' } });
    } catch (e) { /* swallow */ }
  });

  // interceptar console.error para armazenar também
  const origConsoleError = console.error.bind(console);
  console.error = function (...args) {
    try {
      addLog({ level: 'error', message: args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '), context: { type: 'console.error' } });
    } catch (e) {}
    origConsoleError(...args);
  };
}

// Auto-init se importado
initGlobalHandlers();

// Fornecer função global conveniente
window.meufinLogger = {
  addLog,
  listLogs,
  clearLogs,
};

export default { addLog, listLogs, clearLogs };
