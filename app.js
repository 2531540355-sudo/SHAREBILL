/* =========================================================
   PAWSBILL — Logic Trang Chủ (kèm QR Chung), Duyệt 2 Bước,
   Tự Cộng Biểu Thức, Dán Ảnh Bill (Ctrl+V), OCR & Xuất Hóa Đơn
   ========================================================= */

const STORAGE_TRIPS = 'petbill_trips_v1';
const STORAGE_ACTIVE = 'petbill_active_trip_id_v1';
const STORAGE_BANK = 'petbill_bank_v1';
const STORAGE_HOST = 'petbill_host_profile_v1';
const STORAGE_DRAFTS = 'petbill_expense_drafts_v1';

const DEFAULT_HOST_LABEL = 'Chủ quản';

const PET_LIST = [
  { id: 'cat', label: 'Mèo Bông' },
  { id: 'dog', label: 'Cún Mochi' },
  { id: 'capy', label: 'Capybara' },
  { id: 'bunny', label: 'Thỏ Dâu' },
  { id: 'frog', label: 'Ếch Cốm' },
];

const BANK_LIST = [
  { code: 'MB', name: 'MB Bank (Quân Đội)' },
  { code: 'VCB', name: 'Vietcombank' },
  { code: 'TCB', name: 'Techcombank' },
  { code: 'ACB', name: 'ACB' },
  { code: 'BIDV', name: 'BIDV' },
  { code: 'ICB', name: 'VietinBank' },
  { code: 'TPB', name: 'TPBank' },
  { code: 'VPB', name: 'VPBank' },
  { code: 'STB', name: 'Sacombank' },
  { code: 'VBA', name: 'Agribank' },
  { code: 'HDB', name: 'HDBank' },
  { code: 'VIB', name: 'VIB' },
  { code: 'SHB', name: 'SHB' },
  { code: 'OCB', name: 'OCB' },
  { code: 'MSB', name: 'MSB' },
  { code: 'LPB', name: 'LPBank' },
  { code: 'CAKE', name: 'Cake by VPBank' },
  { code: 'TIMO', name: 'Timo' },
  { code: 'CUSTOM', name: 'Ngân hàng khác / Ví MoMo, ZaloPay' },
];

/* ---------- DOM HELPER AN TOÀN (KHÔNG BAO GIỜ CRASH NẾU THIẾU ID) ---------- */
function $(id) {
  return document.getElementById(id);
}

function on(id, evt, handler) {
  const el = $(id);
  if (el) el.addEventListener(evt, handler);
  return el;
}

function setText(id, val) {
  const el = $(id);
  if (el) el.textContent = val;
}

function setHtml(id, val) {
  const el = $(id);
  if (el) el.innerHTML = val;
}

function setVal(id, val) {
  const el = $(id);
  if (el) el.value = val;
}

function getVal(id, fallback = '') {
  const el = $(id);
  return el ? el.value : fallback;
}

function toggleClass(id, cls, force) {
  const el = $(id);
  if (el) el.classList.toggle(cls, force);
}

function addClass(id, cls) {
  const el = $(id);
  if (el) el.classList.add(cls);
}

function removeClass(id, cls) {
  const el = $(id);
  if (el) el.classList.remove(cls);
}

function ensureTextMoneyInput(el) {
  if (!el) return;
  try {
    if (el.type === 'number') el.type = 'text';
  } catch (e) {}
  el.setAttribute('inputmode', 'text');
  el.setAttribute('autocomplete', 'off');
}

/* ---------- TỰ CHÈN STYLE CHO NÚT DÁN ẢNH, PREVIEW BILL & TỰ CỘNG ---------- */
function injectEnhancementStyles() {
  if ($('pawsbillAutoPatchStyles')) return;
  const style = document.createElement('style');
  style.id = 'pawsbillAutoPatchStyles';
  style.textContent = `
    .pb-bill-attach-box {
      margin: 12px 0;
      padding: 12px;
      border: 1.5px dashed #d9c8bf;
      border-radius: 14px;
      background: #fcf9f7;
      transition: border-color .18s, background .18s;
    }
    .pb-bill-attach-box.pb-dragover,
    .pb-bill-attach-box:focus-within {
      border-color: var(--accent, #e06b83);
      background: #fff4f6;
    }
    .pb-bill-attach-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 8px;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--text, #453531);
    }
    .pb-bill-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
    }
    .pb-paste-zone {
      flex: 1;
      min-width: 190px;
      padding: 7px 11px;
      border: 1px dashed #cbb7ad;
      border-radius: 10px;
      background: #fff;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted, #786660);
      cursor: text;
      outline: none;
      text-align: center;
    }
    .pb-paste-zone:focus {
      border-color: var(--accent, #e06b83);
      color: var(--accent, #e06b83);
      background: #fff8fa;
    }
    .pb-receipt-preview-row {
      margin-top: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      padding: 8px;
      border-radius: 10px;
      background: #fff;
      border: 1px solid #eadfd9;
    }
    .pb-receipt-thumb {
      width: 64px;
      height: 64px;
      object-fit: cover;
      border-radius: 9px;
      border: 1px solid #e0d3cc;
      cursor: zoom-in;
      flex-shrink: 0;
    }
    .pb-receipt-meta {
      flex: 1;
      min-width: 160px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .pb-receipt-status {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted, #786660);
    }
    .pb-ocr-paste-bar {
      display: flex;
      gap: 8px;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 8px;
    }
    .pb-live-delta {
      margin-top: 4px;
      font-size: 0.75rem;
      font-weight: 700;
      color: #c24c66;
      line-height: 1.3;
    }
    .pb-formula-tag {
      display: inline-block;
      margin-left: 6px;
      padding: 1px 7px;
      border-radius: 999px;
      background: #edf7f2;
      color: #2d7a59;
      border: 1px solid #b8dfcb;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .pb-pp-live {
      font-size: 0.73rem;
      font-weight: 700;
      color: #2d7a59;
      grid-column: 1 / -1;
      margin-top: -2px;
      padding-left: 4px;
    }
    .pb-proof-inline-group {
      display: inline-flex;
      gap: 4px;
      align-items: center;
      flex-wrap: wrap;
    }
    .pb-exp-thumb {
      width: 44px;
      height: 44px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid #e0d3cc;
      cursor: zoom-in;
      margin-top: 4px;
    }
    .pb-overlay-modal {
      position: fixed;
      inset: 0;
      background: rgba(45, 35, 31, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 9999;
    }
    .pb-overlay-modal.hidden { display: none !important; }
    .pb-overlay-card {
      background: #fff;
      border-radius: 16px;
      padding: 16px 18px;
      max-width: 92vw;
      width: 460px;
      box-shadow: 0 12px 36px rgba(45, 35, 31, 0.25);
      text-align: center;
    }
    .pb-overlay-card.wide { width: auto; max-width: 94vw; }
    .pb-overlay-card img {
      max-width: 88vw;
      max-height: 76vh;
      border-radius: 10px;
      display: block;
      margin: 10px auto;
    }
    .pb-paste-target-box {
      margin: 12px 0;
      padding: 20px 14px;
      border: 2px dashed var(--accent, #e06b83);
      border-radius: 12px;
      background: #fff6f8;
      font-weight: 700;
      color: #453531;
      outline: none;
    }
    .pb-btn-inline {
      border: 1px solid #e0d3cc;
      background: #f5efeb;
      color: #453531;
      border-radius: 9px;
      padding: 6px 11px;
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .pb-btn-inline:hover { background: #ede3dd; }
    .pb-btn-inline.accent {
      background: #fdf0f3;
      border-color: #f2ccd5;
      color: #c24c66;
    }
    .pb-btn-inline.ok {
      background: #edf7f2;
      border-color: #b8dfcb;
      color: #2d7a59;
    }
  `;
  document.head.appendChild(style);
}

/* ---------- SVG THÚ CƯNG CHIBI DỊU MẮT ---------- */
function getPetSvg(type = 'cat', size = 56) {
  const svgs = {
    cat: `<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="22,44 28,16 48,31" fill="#fdf0f3" stroke="#6d5650" stroke-width="3.5" stroke-linejoin="round"/><polygon points="78,44 72,16 52,31" fill="#fdf0f3" stroke="#6d5650" stroke-width="3.5" stroke-linejoin="round"/><polygon points="29,39 32,24 43,32" fill="#f2b8c6"/><polygon points="71,39 68,24 57,32" fill="#f2b8c6"/><ellipse cx="50" cy="57" rx="33" ry="27" fill="#fffaf8" stroke="#6d5650" stroke-width="3.5"/><circle cx="37" cy="55" r="4.5" fill="#453531"/><circle cx="35.8" cy="53.6" r="1.5" fill="#fff"/><circle cx="63" cy="55" r="4.5" fill="#453531"/><circle cx="61.8" cy="53.6" r="1.5" fill="#fff"/><ellipse cx="27" cy="63" rx="6" ry="3.5" fill="#f4c2ce" opacity="0.7"/><ellipse cx="73" cy="63" rx="6" ry="3.5" fill="#f4c2ce" opacity="0.7"/><path d="M46 61 Q50 64 54 61" fill="none" stroke="#453531" stroke-width="2.5" stroke-linecap="round"/><path d="M45 65 Q47.5 68 50 65 Q52.5 68 55 65" fill="none" stroke="#453531" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    dog: `<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="22" cy="54" rx="11" ry="18" transform="rotate(18 22 54)" fill="#ddb892" stroke="#6d5650" stroke-width="3.5"/><ellipse cx="78" cy="54" rx="11" ry="18" transform="rotate(-18 78 54)" fill="#ddb892" stroke="#6d5650" stroke-width="3.5"/><ellipse cx="50" cy="55" rx="32" ry="28" fill="#f3dfc9" stroke="#6d5650" stroke-width="3.5"/><ellipse cx="50" cy="63" rx="20" ry="14" fill="#fffaf5"/><circle cx="37" cy="51" r="4.5" fill="#453531"/><circle cx="35.8" cy="49.6" r="1.5" fill="#fff"/><circle cx="63" cy="51" r="4.5" fill="#453531"/><circle cx="61.8" cy="49.6" r="1.5" fill="#fff"/><ellipse cx="50" cy="58" rx="5" ry="3.5" fill="#453531"/><path d="M45 65 Q50 70 55 65" fill="none" stroke="#453531" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    capy: `<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="28" cy="38" r="7" fill="#b8926e" stroke="#624a3e" stroke-width="3.5"/><circle cx="72" cy="38" r="7" fill="#b8926e" stroke="#624a3e" stroke-width="3.5"/><ellipse cx="50" cy="58" rx="33" ry="25" fill="#cfa987" stroke="#624a3e" stroke-width="3.5"/><ellipse cx="50" cy="64" rx="16" ry="11" fill="#b08866"/><ellipse cx="35" cy="53" rx="4.5" ry="2.6" fill="#4a372f"/><ellipse cx="65" cy="53" rx="4.5" ry="2.6" fill="#4a372f"/><path d="M46 61 L50 64 L54 61 M50 64 L50 69" fill="none" stroke="#4a372f" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="27" r="9" fill="#ebb05b" stroke="#624a3e" stroke-width="2.8"/><path d="M50 18 Q56 13 59 19 Q54 21 50 18 Z" fill="#68aa84" stroke="#624a3e" stroke-width="2"/></svg>`,
    bunny: `<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="35" cy="25" rx="9" ry="18" transform="rotate(-7 35 25)" fill="#fff8fa" stroke="#6d5650" stroke-width="3.5"/><ellipse cx="65" cy="25" rx="9" ry="18" transform="rotate(7 65 25)" fill="#fff8fa" stroke="#6d5650" stroke-width="3.5"/><ellipse cx="35" cy="26" rx="4.5" ry="11" transform="rotate(-7 35 26)" fill="#f2c4cf"/><ellipse cx="65" cy="26" rx="4.5" ry="11" transform="rotate(7 65 26)" fill="#f2c4cf"/><ellipse cx="50" cy="60" rx="31" ry="25" fill="#fffaf9" stroke="#6d5650" stroke-width="3.5"/><circle cx="38" cy="58" r="4.5" fill="#453531"/><circle cx="36.8" cy="56.6" r="1.5" fill="#fff"/><circle cx="62" cy="58" r="4.5" fill="#453531"/><circle cx="60.8" cy="56.6" r="1.5" fill="#fff"/><circle cx="50" cy="63" r="2.8" fill="#e06b83"/><path d="M45 68 Q50 71 55 68" fill="none" stroke="#453531" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    frog: `<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="38" r="13" fill="#b7dec6" stroke="#4f6e5c" stroke-width="3.5"/><circle cx="68" cy="38" r="13" fill="#b7dec6" stroke="#4f6e5c" stroke-width="3.5"/><ellipse cx="50" cy="60" rx="34" ry="25" fill="#c7e8d4" stroke="#4f6e5c" stroke-width="3.5"/><ellipse cx="50" cy="69" rx="20" ry="11" fill="#f1faf5"/><circle cx="32" cy="37" r="5" fill="#3a4e42"/><circle cx="30.8" cy="35.6" r="1.5" fill="#fff"/><circle cx="68" cy="37" r="5" fill="#3a4e42"/><circle cx="66.8" cy="35.6" r="1.5" fill="#fff"/><path d="M41 61 Q50 67 59 61" fill="none" stroke="#4f6e5c" stroke-width="3" stroke-linecap="round"/></svg>`,
  };
  return svgs[type] || svgs.cat;
}

/* ---------- TIỆN ÍCH & BỘ TỰ CỘNG BIỂU THỨC TIỀN TỆ (KHÔNG DÙNG EVAL) ---------- */
function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatVND(num) {
  return Math.round(Number(num) || 0).toLocaleString('vi-VN') + 'đ';
}

function evaluateMoneyExpr(raw) {
  if (typeof raw === 'number') {
    const val = Math.max(0, Math.round(isFinite(raw) ? raw : 0));
    return { value: val, isFormula: false };
  }
  if (!raw) return { value: 0, isFormula: false };

  let s = String(raw).trim().toLowerCase();
  if (!s) return { value: 0, isFormula: false };

  s = s
    .replace(/[×]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[–—]/g, '-')
    .replace(/vnđ|vnd|đồng|dong|đ/gi, ' ');

  // Rút gọn kiểu Việt Nam: 1tr5 -> 1.5M, 1tr25 -> 1.25M, 50k5 -> 50.5K
  s = s.replace(/(\d+)(?:triệu|trieu|tr)(\d{1,6})(?!\d)/g, (_, a, b) => {
    const frac = parseInt(b, 10) / Math.pow(10, b.length);
    return `${parseInt(a, 10) + frac}M`;
  });
  s = s.replace(/(\d+)(?:nghìn|nghin|ngàn|ngan|k)(\d{1,3})(?!\d)/g, (_, a, b) => {
    const frac = parseInt(b, 10) / Math.pow(10, b.length);
    return `${parseInt(a, 10) + frac}K`;
  });

  // Quy đổi đơn vị chuẩn sang K / M
  s = s
    .replace(/triệu|trieu|tr/g, 'M')
    .replace(/nghìn|nghin|ngàn|ngan|k/g, 'K')
    .replace(/(\d)m\b/g, '$1M');

  // Cho phép viết chữ x làm dấu nhân: 45k x 3, 50000x2, 1.5M x 2
  s = s.replace(/([0-9KM)])\s*x\s*([0-9(])/gi, '$1 * $2');

  // Gom số có dấu cách hàng nghìn: 1 200 000 -> 1200000
  let prev;
  do {
    prev = s;
    s = s.replace(/(\d)\s+(\d{3})(?!\d)/g, '$1$2');
  } while (s !== prev);

  const isFormula = /[+\-*/()]/.test(s);

  let tokens = s.match(/\d+(?:[.,]\d+)*[KM]?|[+\-*/()]/g) || [];
  if (!tokens.length) return { value: 0, isFormula: false };

  // Bỏ toán tử dở dang khi người dùng đang gõ (vd: "120k +")
  while (tokens.length && ['+', '-', '*', '/', '('].includes(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  if (!tokens.length) return { value: 0, isFormula };

  // Cân bằng ngoặc
  const balanced = [];
  let depth = 0;
  for (const tok of tokens) {
    if (tok === '(') {
      depth++;
      balanced.push(tok);
    } else if (tok === ')') {
      if (depth > 0) {
        depth--;
        balanced.push(tok);
      }
    } else {
      balanced.push(tok);
    }
  }
  while (depth-- > 0) balanced.push(')');
  tokens = balanced;

  function parseNumberToken(tok, allowDecimal) {
    if (tok.endsWith('M')) {
      const n = parseFloat(tok.slice(0, -1).replace(/,/g, '.'));
      return isFinite(n) ? n * 1000000 : 0;
    }
    if (tok.endsWith('K')) {
      const n = parseFloat(tok.slice(0, -1).replace(/,/g, '.'));
      return isFinite(n) ? n * 1000 : 0;
    }
    if (allowDecimal && /^\d+[.,]\d{1,2}$/.test(tok)) {
      const n = parseFloat(tok.replace(',', '.'));
      return isFinite(n) ? n : 0;
    }
    const digits = tok.replace(/[.,]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  function parseExpr() {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm() {
    let left = parseFactor(false);
    while (peek() === '*' || peek() === '/') {
      const op = next();
      const right = parseFactor(true);
      if (op === '*') left *= right;
      else left = right !== 0 ? left / right : left;
    }
    return left;
  }

  function parseFactor(prevWasMulDiv) {
    const tok = peek();
    if (!tok) return 0;
    if (tok === '+') {
      next();
      return parseFactor(prevWasMulDiv);
    }
    if (tok === '-') {
      next();
      return -parseFactor(prevWasMulDiv);
    }
    if (tok === '(') {
      next();
      const val = parseExpr();
      if (peek() === ')') next();
      return val;
    }
    next();
    const nextIsMulDiv = peek() === '*' || peek() === '/';
    return parseNumberToken(tok, prevWasMulDiv || nextIsMulDiv);
  }

  const rawVal = parseExpr();
  const value = isFinite(rawVal) ? Math.max(0, Math.round(rawVal)) : 0;
  return { value, isFormula };
}

function parseMoney(raw) {
  return evaluateMoneyExpr(raw).value;
}

function removeVietnameseTones(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function slugifyFile(str = 'chuyen-di') {
  return removeVietnameseTones(str).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'chuyen-di';
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function timeNowShort() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function timeNowHMS() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function formatDateVN(iso) {
  if (!iso) return '';
  const p = String(iso).split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
}

function getInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '🐾';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function updateAutoSaveBadge() {
  setText('autoSaveStatus', `🟢 Tự lưu lúc ${timeNowHMS()}`);
}

function showToast(msg, type = 'info') {
  let box = $('toastContainer');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toastContainer';
    box.style.cssText = 'position:fixed;bottom:16px;right:16px;display:flex;flex-direction:column;gap:6px;z-index:10000;max-width:90vw;';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  if (!el.style.backgroundColor && !document.querySelector('style[href*="style.css"]')) {
    el.style.cssText = `padding:9px 14px;border-radius:10px;font-weight:700;font-size:0.84rem;color:#fff;background:${type === 'success' ? '#2d7a59' : '#453531'};box-shadow:0 4px 12px rgba(0,0,0,0.16);`;
  }
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

function fallbackCopy(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    const ok = document.execCommand('copy');
    showToast(ok ? successMsg : 'Không thể copy tự động, hãy bôi đen copy thủ công.', ok ? 'success' : 'info');
  } catch (e) {
    showToast('Không thể copy tự động, hãy bôi đen copy thủ công.');
  }
  ta.remove();
}

function copyText(text, successMsg = 'Đã copy!') {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast(successMsg, 'success'))
      .catch(() => fallbackCopy(text, successMsg));
  } else {
    fallbackCopy(text, successMsg);
  }
}

function triggerDownloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function openModal(id) {
  removeClass(id, 'hidden');
}

function closeModal(id) {
  addClass(id, 'hidden');
}

function fireConfetti() {
  const canvas = $('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#e06b83', '#e5b25d', '#48a27b', '#f2ccd5'];
  const pieces = Array.from({ length: 55 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 120,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 3.5,
    vy: 2.8 + Math.random() * 3.5,
    rot: Math.random() * 360,
    vr: (Math.random() - 0.5) * 8,
  }));
  let frames = 0;
  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (++frames < 110) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(step);
}

function compressImageFile(file, maxDim, quality, callback) {
  const reader = new FileReader();
  reader.onerror = () => showToast('Không đọc được file ảnh này.');
  reader.onload = () => {
    const img = new Image();
    img.onerror = () => showToast('File tải lên không phải ảnh hợp lệ.');
    img.onload = () => {
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w >= h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      callback(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ---------- CLIPBOARD ĐỌC ẢNH + MODAL CHỜ DÁN CTRL+V ---------- */
let lastPasteTarget = 'expense'; // 'expense' | 'ocr' | 'member'
let activePasteWaitTarget = null;
let currentExpenseImage = '';
let currentExpenseImageFile = null;

function ensureDynamicModals() {
  if (!$('pbZoomModal')) {
    const zoom = document.createElement('div');
    zoom.id = 'pbZoomModal';
    zoom.className = 'pb-overlay-modal hidden';
    zoom.innerHTML = `
      <div class="pb-overlay-card wide">
        <strong id="pbZoomTitle" style="font-size:1rem;">Xem ảnh hóa đơn</strong>
        <img id="pbZoomImg" alt="Ảnh phóng to" />
        <button type="button" class="pb-btn-inline" id="pbZoomCloseBtn">Đóng</button>
      </div>`;
    document.body.appendChild(zoom);
    zoom.addEventListener('click', (e) => {
      if (e.target.id === 'pbZoomModal') closeModal('pbZoomModal');
    });
    on('pbZoomCloseBtn', 'click', () => closeModal('pbZoomModal'));
  }

  if (!$('pbPasteWaitModal')) {
    const pm = document.createElement('div');
    pm.id = 'pbPasteWaitModal';
    pm.className = 'pb-overlay-modal hidden';
    pm.innerHTML = `
      <div class="pb-overlay-card">
        <strong id="pbPasteWaitTitle" style="font-size:1.02rem;">Dán ảnh bằng Ctrl+V</strong>
        <div id="pbPasteWaitBox" class="pb-paste-target-box" tabindex="0">
          Nhấn <strong>Ctrl + V</strong> (hoặc <strong>Cmd + V</strong>) ngay bây giờ để dán ảnh đã copy!
        </div>
        <div style="font-size:0.78rem;color:#786660;margin-bottom:10px;">
          Mẹo: Chụp màn hình bằng <b>Win + Shift + S</b> hoặc chuột phải ảnh Zalo → <b>Sao chép hình ảnh</b> rồi quay lại nhấn <b>Ctrl + V</b>.
        </div>
        <button type="button" class="pb-btn-inline" id="pbPasteWaitClose">Đóng</button>
      </div>`;
    document.body.appendChild(pm);
    pm.addEventListener('click', (e) => {
      if (e.target.id === 'pbPasteWaitModal') {
        activePasteWaitTarget = null;
        closeModal('pbPasteWaitModal');
      }
    });
    on('pbPasteWaitClose', 'click', () => {
      activePasteWaitTarget = null;
      closeModal('pbPasteWaitModal');
    });
  }
}

function openImageZoom(src, title = 'Xem ảnh') {
  if (!src) return;
  ensureDynamicModals();
  setText('pbZoomTitle', title);
  const img = $('pbZoomImg');
  if (img) img.src = src;
  openModal('pbZoomModal');
}

function openPasteWaitDialog(target, label = 'Dán ảnh bằng Ctrl+V') {
  ensureDynamicModals();
  activePasteWaitTarget = target;
  lastPasteTarget = target;
  setText('pbPasteWaitTitle', label);
  openModal('pbPasteWaitModal');
  setTimeout(() => {
    const box = $('pbPasteWaitBox');
    if (box) box.focus();
  }, 50);
}

async function readImageFromClipboard(target, memberId = null, label = 'Dán ảnh bằng Ctrl+V') {
  lastPasteTarget = target;
  if (memberId) pendingProofMemberId = memberId;

  if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          const ext = imgType.split('/')[1] || 'png';
          const file = new File([blob], `pasted-${Date.now()}.${ext}`, { type: imgType });
          routePastedImageFile(file, target, memberId);
          return true;
        }
      }
      showToast('Clipboard chưa có ảnh. Copy ảnh bill trước (Win+Shift+S hoặc chuột phải → Sao chép hình ảnh).');
      return false;
    } catch (e) {
      // Trên file:// hoặc khi trình duyệt chặn quyền -> mở hộp chờ nhấn Ctrl+V (luôn hoạt động!)
      openPasteWaitDialog(target, label);
      return false;
    }
  }
  openPasteWaitDialog(target, label);
  return false;
}

function routePastedImageFile(file, target, memberId = null) {
  if (!file) return;
  if (target === 'member' && (memberId || pendingProofMemberId)) {
    const mid = memberId || pendingProofMemberId;
    const modalOpen = $('proofModal') && !$('proofModal').classList.contains('hidden');
    attachProofImageToMember(mid, file, modalOpen);
  } else if (target === 'ocr') {
    handleOcrFiles([file]);
  } else {
    attachExpenseReceiptFile(file);
  }
}

function setupGlobalPasteListener() {
  document.addEventListener('paste', (e) => {
    const cd = e.clipboardData;
    if (!cd) return;

    let imageFile = null;
    if (cd.items) {
      for (let i = 0; i < cd.items.length; i++) {
        const item = cd.items[i];
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          imageFile = item.getAsFile();
          break;
        }
      }
    }
    if (!imageFile && cd.files && cd.files.length) {
      for (let i = 0; i < cd.files.length; i++) {
        if (cd.files[i].type.startsWith('image/')) {
          imageFile = cd.files[i];
          break;
        }
      }
    }
    if (!imageFile) return; // Là chữ thường -> để trình duyệt dán bình thường

    e.preventDefault();
    let target = activePasteWaitTarget || lastPasteTarget || 'expense';
    const proofOpen = $('proofModal') && !$('proofModal').classList.contains('hidden');
    if (proofOpen && pendingProofMemberId) target = 'member';

    if (activePasteWaitTarget) {
      activePasteWaitTarget = null;
      closeModal('pbPasteWaitModal');
    }
    routePastedImageFile(imageFile, target, pendingProofMemberId);
  });
}

/* ---------- HỒ SƠ CHỦ QUẢN & CHUẨN HÓA DỮ LIỆU ---------- */
function loadHost() {
  try {
    const raw = localStorage.getItem(STORAGE_HOST);
    if (raw) return { name: String(JSON.parse(raw).name || '').trim() };
  } catch (e) {}
  return { name: '' };
}

function saveHost(obj) {
  try {
    localStorage.setItem(STORAGE_HOST, JSON.stringify({ name: String(obj.name || '').trim() }));
  } catch (e) {}
}

function getEffectiveHostName(trip = null) {
  if (trip && trip.hostName && trip.hostName.trim()) return trip.hostName.trim();
  const hm = trip && (trip.members || []).find((m) => m.isHost);
  if (hm && hm.name && hm.name.trim()) return hm.name.trim();
  return loadHost().name || DEFAULT_HOST_LABEL;
}

function normalizeMember(m) {
  const isHost = Boolean(m.isHost);
  if (typeof m.hostConfirmed !== 'boolean') {
    m.hostConfirmed = Boolean(isHost || m.paidStatus);
  }
  if (typeof m.payerConfirmed !== 'boolean') {
    m.payerConfirmed = Boolean(isHost || m.paidStatus || m.hostConfirmed);
  }
  m.payerConfirmedAt = m.payerConfirmedAt || '';
  m.hostConfirmedAt = m.hostConfirmedAt || '';
  m.proofImage = m.proofImage || '';
  m.proofUploadedAt = m.proofUploadedAt || '';
  m.proofNote = m.proofNote || m.paidProofNote || '';
  return m;
}

function ensureHostOnTrip(trip) {
  if (!trip.members) trip.members = [];
  trip.members = trip.members.map(normalizeMember);
  let hostMem = trip.members.find((m) => m.isHost);
  const desired = getEffectiveHostName(trip);
  if (!hostMem) {
    hostMem = normalizeMember({
      id: uid('mem'),
      name: desired,
      isHost: true,
      extraPrepaid: 0,
      note: 'Chủ quản tạo bill',
    });
    trip.members.unshift(hostMem);
  }
  if (!trip.hostName) trip.hostName = hostMem.name || desired;
  if (!Array.isArray(trip.expenses)) trip.expenses = [];
  return trip;
}

/* ---------- BẢN NHÁP KHOẢN CHI ---------- */
function loadAllDrafts() {
  try {
    const raw = localStorage.getItem(STORAGE_DRAFTS);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveExpenseDraft() {
  const trip = getActiveTrip();
  if (!trip) return;
  if (getVal('expEditId')) return;
  const prepayments = [];
  document.querySelectorAll('#expPrepaidRows .prepaid-row').forEach((row) => {
    const pm = row.querySelector('.pp-member');
    const pa = row.querySelector('.pp-amount');
    const pn = row.querySelector('.pp-note');
    prepayments.push({
      memberId: pm ? pm.value : '',
      amount: pa ? pa.value : '',
      note: pn ? pn.value : '',
    });
  });
  const participantIds = Array.from(document.querySelectorAll('input[name="expParticipant"]:checked')).map((el) => el.value);
  const drafts = loadAllDrafts();
  drafts[trip.id] = {
    title: getVal('expTitle'),
    amount: getVal('expAmount'),
    date: getVal('expDate'),
    note: getVal('expNote'),
    participantIds,
    prepayments,
  };
  try {
    localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
    updateAutoSaveBadge();
  } catch (e) {}
}

function clearExpenseDraft(tripId) {
  const drafts = loadAllDrafts();
  delete drafts[tripId];
  try {
    localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
  } catch (e) {}
}

function applyExpenseDraft(trip) {
  const d = loadAllDrafts()[trip.id];
  const ppRows = $('expPrepaidRows');
  if (!d) {
    setVal('expTitle', '');
    setVal('expAmount', '');
    setText('expAmountPreview', '0đ');
    setVal('expDate', todayISO());
    setVal('expNote', '');
    if (ppRows) ppRows.innerHTML = '';
    renderExpenseFormMembers(trip, null);
    updateExpenseLivePreview();
    return;
  }
  setVal('expTitle', d.title || '');
  setVal('expAmount', d.amount || '');
  setVal('expDate', d.date || todayISO());
  setVal('expNote', d.note || '');
  const validIds = (d.participantIds || []).filter((id) => trip.members.some((m) => m.id === id));
  renderExpenseFormMembers(trip, validIds.length ? validIds : null);
  if (ppRows) ppRows.innerHTML = '';
  (d.prepayments || []).forEach((pp) => {
    if (trip.members.some((m) => m.id === pp.memberId)) addPrepaidRow(pp, false);
  });
  updateExpenseLivePreview();
}

/* ---------- DỮ LIỆU KHỞI TẠO & STORAGE ---------- */
function createBlankTrip(customHost = '') {
  const gHost = customHost.trim() || loadHost().name || DEFAULT_HOST_LABEL;
  return ensureHostOnTrip({
    id: uid('trip'),
    name: 'Chuyến đi mới của nhóm',
    hostName: gHost,
    date: todayISO(),
    pet: 'cat',
    note: '',
    status: 'active',
    roundUp1000: true,
    finalizedAt: null,
    members: [{ id: uid('mem'), name: gHost, isHost: true, extraPrepaid: 0, note: 'Chủ quản tạo bill' }],
    expenses: [],
  });
}

function createSampleTrips() {
  const hostName = loadHost().name || DEFAULT_HOST_LABEL;
  return [
    ensureHostOnTrip({
      id: 'trip_sample_1',
      name: 'Lẩu & Trà Sữa Tối T6',
      hostName,
      date: todayISO(),
      pet: 'cat',
      note: 'Hội bạn thân cuối tuần',
      status: 'active',
      roundUp1000: true,
      finalizedAt: null,
      members: [
        { id: 'mem_s1_host', name: hostName, isHost: true, extraPrepaid: 0, note: 'Chủ quản tạo bill' },
        { id: 'mem_s1_an', name: 'An', isHost: false, extraPrepaid: 0, note: '', payerConfirmed: true, hostConfirmed: true, payerConfirmedAt: '20:10', hostConfirmedAt: '20:15', proofNote: 'Đã nhận tiền qua MB' },
        { id: 'mem_s1_binh', name: 'Bình', isHost: false, extraPrepaid: 0, note: '', payerConfirmed: true, hostConfirmed: false, payerConfirmedAt: '20:30', proofNote: 'Bình tự báo đã chuyển' },
        { id: 'mem_s1_chi', name: 'Chi', isHost: false, extraPrepaid: 0, note: 'Cọc bàn lẩu 50k', payerConfirmed: false, hostConfirmed: false },
      ],
      expenses: [
        {
          id: 'exp_s1_1',
          title: 'Nồi lẩu Haidilao',
          amount: 600000,
          date: todayISO(),
          note: 'Chi cọc bàn trước 50k',
          participantIds: ['mem_s1_host', 'mem_s1_an', 'mem_s1_binh', 'mem_s1_chi'],
          prepayments: [{ memberId: 'mem_s1_chi', amount: 50000, note: 'Cọc bàn' }],
        },
        {
          id: 'exp_s1_2',
          title: 'Trà sữa Katinat',
          amount: 200000,
          date: todayISO(),
          note: '4 ly chia đều',
          participantIds: ['mem_s1_host', 'mem_s1_an', 'mem_s1_binh', 'mem_s1_chi'],
          prepayments: [],
        },
      ],
    }),
  ];
}

function loadTrips() {
  try {
    const raw = localStorage.getItem(STORAGE_TRIPS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed.map(ensureHostOnTrip);
    }
  } catch (e) {}
  const init = [createBlankTrip()];
  saveTrips(init);
  return init;
}

function saveTrips(list) {
  try {
    localStorage.setItem(STORAGE_TRIPS, JSON.stringify(list));
    updateAutoSaveBadge();
    return true;
  } catch (e) {
    showToast('Bộ nhớ trình duyệt gần đầy (do nhiều ảnh). Hãy xuất sao lưu hoặc xóa bớt ảnh cũ!');
    return false;
  }
}

function getActiveTripId(list) {
  const id = localStorage.getItem(STORAGE_ACTIVE);
  if (id && list.some((t) => t.id === id)) return id;
  const fallback = list[0]?.id || '';
  if (fallback) localStorage.setItem(STORAGE_ACTIVE, fallback);
  return fallback;
}

function setActiveTripId(id) {
  localStorage.setItem(STORAGE_ACTIVE, id);
}

function loadBank() {
  try {
    const raw = localStorage.getItem(STORAGE_BANK);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    bankCode: 'MB',
    customBankName: '',
    accountNo: '',
    accountName: '',
    template: 'CHIA BILL {TRIP} - {NAME}',
    qrMode: 'vietqr',
    customQrDataUrl: '',
  };
}

function saveBank(bank) {
  try {
    localStorage.setItem(STORAGE_BANK, JSON.stringify(bank));
    updateAutoSaveBadge();
    return true;
  } catch (e) {
    showToast('Ảnh QR quá lớn so với bộ nhớ trình duyệt, hãy chọn ảnh khác nhỏ hơn!');
    return false;
  }
}

/* ---------- TÍNH TOÁN CHIA BILL & DUYỆT 2 BƯỚC ---------- */
function calculateSettlement(trip) {
  const members = trip.members || [];
  const expenses = trip.expenses || [];
  const map = {};

  members.forEach((m, idx) => {
    map[m.id] = {
      member: m,
      index: idx,
      totalShare: 0,
      expensePrepaid: 0,
      extraPrepaid: Number(m.extraPrepaid) || 0,
      totalPrepaid: Number(m.extraPrepaid) || 0,
      exactNetDue: 0,
      netDue: 0,
    };
  });

  let totalBill = 0;
  expenses.forEach((exp) => {
    const amount = Math.max(0, Number(exp.amount) || 0);
    totalBill += amount;
    const valid = (exp.participantIds || []).filter((pid) => map[pid]);
    if (valid.length > 0) {
      const each = amount / valid.length;
      valid.forEach((pid) => {
        map[pid].totalShare += each;
      });
    }
    (exp.prepayments || []).forEach((pp) => {
      if (map[pp.memberId]) {
        const amt = Math.max(0, Number(pp.amount) || 0);
        map[pp.memberId].expensePrepaid += amt;
        map[pp.memberId].totalPrepaid += amt;
      }
    });
  });

  let confirmedMoney = 0;
  let pendingMoney = 0;
  let unpaidMoney = 0;
  let totalRefund = 0;
  let debtorsCount = 0;
  let confirmedCount = 0;
  let pendingCount = 0;

  const rows = members.map((m) => {
    const r = map[m.id];
    r.exactNetDue = r.totalShare - r.totalPrepaid;
    if (trip.roundUp1000 && Math.abs(r.exactNetDue) > 0.5) {
      r.netDue =
        r.exactNetDue > 0
          ? Math.ceil(r.exactNetDue / 1000) * 1000
          : -Math.round(Math.abs(r.exactNetDue) / 1000) * 1000;
    } else {
      r.netDue = Math.round(r.exactNetDue);
    }

    if (!m.isHost) {
      if (r.netDue > 0) {
        debtorsCount++;
        if (m.hostConfirmed) {
          confirmedCount++;
          confirmedMoney += r.netDue;
        } else if (m.payerConfirmed) {
          pendingCount++;
          pendingMoney += r.netDue;
        } else {
          unpaidMoney += r.netDue;
        }
      } else if (r.netDue < 0) {
        totalRefund += Math.abs(r.netDue);
      }
    }
    return r;
  });

  return {
    totalBill,
    rows,
    confirmedMoney,
    pendingMoney,
    unpaidMoney,
    totalRefund,
    netHostReceive: confirmedMoney + pendingMoney + unpaidMoney - totalRefund,
    debtorsCount,
    confirmedCount,
    pendingCount,
  };
}

function getBankDisplayName(bank) {
  if (bank.bankCode === 'CUSTOM') return bank.customBankName || 'Ngân hàng / Ví cá nhân';
  const f = BANK_LIST.find((b) => b.code === bank.bankCode);
  return f ? f.name : bank.bankCode;
}

function buildTransferContent(bank, tripName, friendName = 'TEN') {
  const tpl = bank.template || 'CHIA BILL {TRIP} - {NAME}';
  return tpl
    .replace(/\{TRIP\}/gi, removeVietnameseTones(tripName || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim())
    .replace(/\{NAME\}/gi, removeVietnameseTones(friendName || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim())
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
}

function buildSharedVietQrUrl(bank, content) {
  if (!bank.accountNo || bank.bankCode === 'CUSTOM') return '';
  const acc = encodeURIComponent(bank.accountNo.trim().replace(/\s+/g, ''));
  const info = encodeURIComponent(content || 'CHIA BILL');
  const name = encodeURIComponent(removeVietnameseTones(bank.accountName || '').toUpperCase());
  return `https://img.vietqr.io/image/${encodeURIComponent(bank.bankCode)}-${acc}-compact2.png?addInfo=${info}&accountName=${name}`;
}

function renderSharedQrInto(containerEl, bank, content) {
  if (!containerEl) return;
  const preferFixed = bank.qrMode === 'fixed';
  const vietUrl = buildSharedVietQrUrl(bank, content);

  if (preferFixed && bank.customQrDataUrl) {
    containerEl.innerHTML = '';
    const img = document.createElement('img');
    img.src = bank.customQrDataUrl;
    img.alt = 'Mã QR chung của chủ quản';
    containerEl.appendChild(img);
    return;
  }
  if (!preferFixed && vietUrl) {
    const img = document.createElement('img');
    img.src = vietUrl;
    img.alt = 'Mã VietQR chung';
    img.onerror = () => {
      if (bank.customQrDataUrl) {
        containerEl.innerHTML = '';
        const fallback = document.createElement('img');
        fallback.src = bank.customQrDataUrl;
        fallback.alt = 'Mã QR chung của chủ quản';
        containerEl.appendChild(fallback);
      } else {
        containerEl.innerHTML = `<div class="qr-placeholder">Không tải được VietQR. Kiểm tra Internet hoặc tải ảnh QR cố định lên nhé.</div>`;
      }
    };
    containerEl.innerHTML = '';
    containerEl.appendChild(img);
    return;
  }
  if (bank.customQrDataUrl) {
    containerEl.innerHTML = '';
    const img = document.createElement('img');
    img.src = bank.customQrDataUrl;
    img.alt = 'Mã QR chung của chủ quản';
    containerEl.appendChild(img);
    return;
  }
  containerEl.innerHTML = `<div class="qr-placeholder">Nhập STK hoặc tải ảnh QR cố định ở cột bên trái để tạo mã QR chung.</div>`;
}

/* ---------- PET PICKER ---------- */
let selectedModalPet = 'cat';

function renderPetPicker(containerId, activePet = 'cat') {
  selectedModalPet = activePet;
  const wrap = $(containerId);
  if (!wrap) return;
  wrap.innerHTML = PET_LIST.map(
    (p) => `
    <button type="button" class="pet-option ${p.id === activePet ? 'selected' : ''}" data-pet="${p.id}">
      ${getPetSvg(p.id, 38)}
      <span>${p.label}</span>
    </button>`
  ).join('');
  wrap.querySelectorAll('.pet-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedModalPet = btn.dataset.pet;
      wrap.querySelectorAll('.pet-option').forEach((b) => b.classList.toggle('selected', b.dataset.pet === selectedModalPet));
    });
  });
}

function setupBrandLogo() {
  setHtml('brandLogo', getPetSvg('cat', 32));
}

/* =========================================================
   TRANG CHỦ: index.html
   ========================================================= */
let trips = [];
let activeTripId = '';
let pendingProofMemberId = null;
let lastOcrMatches = [];
let workingBank = null;

function getActiveTrip() {
  return trips.find((t) => t.id === activeTripId) || trips[0];
}

function syncPrepaidRowsMembers(trip) {
  document.querySelectorAll('#expPrepaidRows .prepaid-row').forEach((row) => {
    const sel = row.querySelector('.pp-member');
    if (!sel) return;
    const prevVal = sel.value;
    sel.innerHTML = trip.members
      .map((m) => `<option value="${m.id}" ${prevVal === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`)
      .join('');
    if (!trip.members.some((m) => m.id === prevVal) && trip.members.length) {
      sel.value = trip.members[0].id;
    }
  });
}

/* ---------- TỰ CHÈN KHUNG DÁN ẢNH HÓA ĐƠN NGAY TRONG FORM ĐIỀN BILL ---------- */
function injectExpenseReceiptPasteUI() {
  const form = $('expenseForm');
  if (!form || $('pbBillAttachBox')) return;

  const box = document.createElement('div');
  box.id = 'pbBillAttachBox';
  box.className = 'pb-bill-attach-box';
  box.innerHTML = `
    <div class="pb-bill-attach-head">
      <span>📷 Ảnh hóa đơn / Bill (tùy chọn)</span>
      <span style="font-size:0.74rem;color:#786660;font-weight:600;">Dán ảnh chụp bill rồi bấm “Tự đọc số tiền” để điền nhanh</span>
    </div>
    <div class="pb-bill-actions">
      <input type="file" id="expReceiptFileInput" accept="image/*" style="display:none;" />
      <button type="button" class="pb-btn-inline" id="btnPickExpenseReceipt">📎 Chọn ảnh bill</button>
      <button type="button" class="pb-btn-inline accent" id="btnPasteExpenseReceipt">📋 Dán ảnh bill (Ctrl+V)</button>
      <div id="expReceiptPasteZone" class="pb-paste-zone" tabindex="0" title="Bấm vào đây rồi nhấn Ctrl+V để dán ảnh chụp hóa đơn">
        Hoặc bấm vào đây &amp; nhấn Ctrl+V / kéo thả ảnh
      </div>
    </div>
    <div id="expReceiptPreviewRow" class="pb-receipt-preview-row hidden" style="display:none;">
      <img id="expReceiptThumb" class="pb-receipt-thumb" alt="Ảnh bill đính kèm" title="Bấm để phóng to" />
      <div class="pb-receipt-meta">
        <div class="pb-bill-actions">
          <button type="button" class="pb-btn-inline ok" id="btnOcrExpenseReceipt">🔍 Tự đọc số tiền từ bill</button>
          <button type="button" class="pb-btn-inline" id="btnRemoveExpenseReceipt">✕ Gỡ ảnh</button>
        </div>
        <div id="expReceiptOcrStatus" class="pb-receipt-status">Đã gắn ảnh hóa đơn cho khoản chi này.</div>
      </div>
    </div>
  `;

  // Chèn ngay trước nút Submit (Cộng dồn khoản chi)
  const submitBtn = $('btnSubmitExpense') || form.querySelector('button[type="submit"]');
  if (submitBtn && submitBtn.parentElement && submitBtn.parentElement !== form) {
    form.insertBefore(box, submitBtn.parentElement);
  } else if (submitBtn) {
    form.insertBefore(box, submitBtn);
  } else {
    form.appendChild(box);
  }

  on('btnPickExpenseReceipt', 'click', () => {
    lastPasteTarget = 'expense';
    const fi = $('expReceiptFileInput');
    if (fi) fi.click();
  });

  on('expReceiptFileInput', 'change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) attachExpenseReceiptFile(file);
    e.target.value = '';
  });

  on('btnPasteExpenseReceipt', 'click', () => {
    readImageFromClipboard('expense', null, 'Dán ảnh hóa đơn vào khoản chi');
  });

  on('expReceiptPasteZone', 'focus', () => {
    lastPasteTarget = 'expense';
  });
  on('expReceiptPasteZone', 'click', () => {
    lastPasteTarget = 'expense';
    const z = $('expReceiptPasteZone');
    if (z) z.focus();
  });

  box.addEventListener('dragover', (e) => {
    e.preventDefault();
    box.classList.add('pb-dragover');
  });
  box.addEventListener('dragleave', () => box.classList.remove('pb-dragover'));
  box.addEventListener('drop', (e) => {
    e.preventDefault();
    box.classList.remove('pb-dragover');
    const file = e.dataTransfer && Array.from(e.dataTransfer.files || []).find((f) => f.type.startsWith('image/'));
    if (file) attachExpenseReceiptFile(file);
  });

  on('expReceiptThumb', 'click', () => {
    if (currentExpenseImage) openImageZoom(currentExpenseImage, 'Ảnh hóa đơn đang nhập');
  });
  on('btnRemoveExpenseReceipt', 'click', () => {
    currentExpenseImage = '';
    currentExpenseImageFile = null;
    renderExpenseReceiptPreview();
    showToast('Đã gỡ ảnh bill khỏi form.');
  });
  on('btnOcrExpenseReceipt', 'click', runExpenseReceiptOcr);
}

function attachExpenseReceiptFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('Vui lòng chọn hoặc dán đúng file ảnh.');
    return;
  }
  currentExpenseImageFile = file;
  compressImageFile(file, 760, 0.72, (dataUrl) => {
    currentExpenseImage = dataUrl;
    renderExpenseReceiptPreview('Đã gắn ảnh bill! Bấm “Tự đọc số tiền từ bill” nếu muốn tự điền.');
    showToast('Đã dán ảnh hóa đơn vào khoản chi!', 'success');
  });
}

function renderExpenseReceiptPreview(statusMsg = '') {
  const row = $('expReceiptPreviewRow');
  const thumb = $('expReceiptThumb');
  if (!row || !thumb) return;
  if (currentExpenseImage) {
    thumb.src = currentExpenseImage;
    row.classList.remove('hidden');
    row.style.display = 'flex';
    if (statusMsg) setText('expReceiptOcrStatus', statusMsg);
  } else {
    thumb.removeAttribute('src');
    row.classList.add('hidden');
    row.style.display = 'none';
  }
}

/* ---------- TỰ CHÈN NÚT DÁN ẢNH CHO KHU VỰC OCR & PROOF MODAL ---------- */
function injectOcrAndProofPasteUI() {
  const dropzone = $('ocrDropzone');
  if (dropzone && !$('btnPasteOcrImage')) {
    const bar = document.createElement('div');
    bar.className = 'pb-ocr-paste-bar';
    bar.innerHTML = `<button type="button" class="pb-btn-inline accent" id="btnPasteOcrImage">📋 Dán ảnh CK (Ctrl+V)</button>`;
    dropzone.appendChild(bar);
    on('btnPasteOcrImage', 'click', (e) => {
      e.stopPropagation();
      readImageFromClipboard('ocr', null, 'Dán ảnh chuyển khoản để quét OCR');
    });
    dropzone.addEventListener('click', () => {
      lastPasteTarget = 'ocr';
    });
  }

  const proofFile = $('proofModalFileInput');
  if (proofFile && !$('btnPasteProofModal')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnPasteProofModal';
    btn.className = 'pb-btn-inline accent';
    btn.style.marginLeft = '6px';
    btn.textContent = '📋 Dán ảnh thay thế';
    proofFile.parentElement.insertBefore(btn, proofFile.nextSibling);
    btn.addEventListener('click', () => {
      readImageFromClipboard('member', pendingProofMemberId, 'Dán ảnh biên lai thay thế');
    });
  }
}

/* ---------- ĐẢM BẢO Ô DỰ TÍNH TỔNG TIỀN & LIVE DELTA ---------- */
function ensureAmountPreviewEl() {
  if ($('expAmountPreview')) return $('expAmountPreview');
  const amtInput = $('expAmount');
  if (!amtInput) return null;
  const span = document.createElement('span');
  span.id = 'expAmountPreview';
  span.className = 'pb-formula-tag';
  span.textContent = '0đ';
  amtInput.parentElement.appendChild(span);
  return span;
}

function ensureKpiDeltaEl() {
  if ($('pbKpiLiveDelta')) return $('pbKpiLiveDelta');
  const kpi = $('kpiTotal');
  if (!kpi || !kpi.parentElement) return null;
  const div = document.createElement('div');
  div.id = 'pbKpiLiveDelta';
  div.className = 'pb-live-delta';
  div.style.display = 'none';
  kpi.parentElement.appendChild(div);
  return div;
}

function initIndexPage() {
  injectEnhancementStyles();
  ensureDynamicModals();
  setupGlobalPasteListener();

  trips = loadTrips();
  activeTripId = getActiveTripId(trips);

  // Cho phép gõ phép tính trực tiếp (120k+80k, 45k*3, ...) thay vì bị HTML chặn
  ensureTextMoneyInput($('expAmount'));
  ensureTextMoneyInput($('memExtraPrepaidInput'));

  // Chèn nút dán ảnh vào chỗ điền bill, khu OCR và proofModal
  injectExpenseReceiptPasteUI();
  injectOcrAndProofPasteUI();
  ensureAmountPreviewEl();
  ensureKpiDeltaEl();

  const hostInput = $('globalHostNameInput');
  const activeTrip = getActiveTrip();
  if (hostInput) {
    hostInput.value = loadHost().name || (activeTrip && activeTrip.hostName !== DEFAULT_HOST_LABEL ? activeTrip.hostName : '');
    hostInput.addEventListener('input', () => {
      const val = hostInput.value.trim();
      saveHost({ name: val });
      const displayName = val || DEFAULT_HOST_LABEL;
      const trip = getActiveTrip();
      if (trip) {
        trip.hostName = displayName;
        const hm = trip.members.find((m) => m.isHost);
        if (hm) {
          hm.name = displayName;
          document.querySelectorAll('.host-name-live').forEach((el) => (el.textContent = displayName));
          document.querySelectorAll('.host-avatar-live').forEach((el) => (el.textContent = getInitials(displayName)));
          syncPrepaidRowsMembers(trip);
        }
        setText('activeTripHostBadge', `👑 Chủ quản: ${displayName}`);
        saveTrips(trips);
      }
    });
  }

  on('btnApplyHostAll', 'click', () => {
    const val = (hostInput ? hostInput.value.trim() : '') || DEFAULT_HOST_LABEL;
    saveHost({ name: hostInput ? hostInput.value.trim() : '' });
    trips.forEach((t) => {
      ensureHostOnTrip(t);
      t.hostName = val;
      const hm = t.members.find((m) => m.isHost);
      if (hm) hm.name = val;
    });
    saveTrips(trips);
    renderAllIndex(false);
    showToast(`Đã đổi chủ quản "${val}" cho toàn bộ các tab!`, 'success');
  });

  on('btnLoadSampleData', 'click', () => {
    const samples = createSampleTrips().map((s) => ({ ...s, id: uid('trip') }));
    trips = [...samples, ...trips];
    activeTripId = samples[0].id;
    setActiveTripId(activeTripId);
    saveTrips(trips);
    resetExpenseForm(false);
    renderAllIndex(true);
    showToast('Đã nạp 1 chuyến đi mẫu để bạn bấm thử!', 'success');
  });

  on('btnClearAllForFresh', 'click', () => {
    const fresh = createBlankTrip(hostInput ? hostInput.value : '');
    trips.unshift(fresh);
    activeTripId = fresh.id;
    setActiveTripId(activeTripId);
    saveTrips(trips);
    resetExpenseForm(false);
    renderAllIndex(true);
    const qm = $('quickMembersInput');
    if (qm) qm.focus();
    showToast('Đã tạo bill trống mới (bill cũ vẫn lưu ở Lịch sử).', 'success');
  });

  initSharedQrHomePanel();

  on('btnOpenNewTripModal', 'click', () => openTripModal(null));
  on('btnCloseTripModal', 'click', () => closeModal('tripModal'));
  on('btnCloseMemberModal', 'click', () => closeModal('memberModal'));
  on('btnCloseProofModal', 'click', () => closeModal('proofModal'));
  on('tripForm', 'submit', handleSaveTripForm);

  on('btnEditTripInfo', 'click', () => openTripModal(getActiveTrip()));
  on('btnRoundToggle', 'click', toggleRoundUp);
  on('btnFinalizeTrip', 'click', handleFinalizeTrip);

  on('btnAddMembers', 'click', handleAddMembers);
  on('quickMembersInput', 'keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddMembers();
    }
  });

  on('memberForm', 'submit', handleSaveMemberForm);
  on('btnDeleteMemberFromModal', 'click', handleDeleteMemberFromModal);
  ['input', 'keyup', 'change', 'paste'].forEach((evt) => {
    on('memExtraPrepaidInput', evt, () => {
      setTimeout(() => {
        const res = evaluateMoneyExpr(getVal('memExtraPrepaidInput'));
        setText('memExtraPrepaidPreview', res.isFormula ? `= ${formatVND(res.value)}` : formatVND(res.value));
      }, 0);
    });
  });

  on('memberProofQuickInput', 'change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !pendingProofMemberId) return;
    attachProofImageToMember(pendingProofMemberId, file);
    e.target.value = '';
  });

  on('proofModalFileInput', 'change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !pendingProofMemberId) return;
    attachProofImageToMember(pendingProofMemberId, file, true);
    e.target.value = '';
  });

  on('btnRemoveProofModal', 'click', () => {
    if (!pendingProofMemberId) return;
    const trip = getActiveTrip();
    const m = trip.members.find((x) => x.id === pendingProofMemberId);
    if (!m) return;
    m.proofImage = '';
    m.proofUploadedAt = '';
    saveTrips(trips);
    closeModal('proofModal');
    renderAllIndex(false);
    showToast('Đã xóa ảnh biên lai.');
  });

  on('btnProofConfirmReceived', 'click', () => {
    if (!pendingProofMemberId) return;
    toggleHostConfirmed(pendingProofMemberId, true);
    closeModal('proofModal');
  });

  // Lắng nghe tự cộng ngay khi gõ / dán / đổi ô nhập liệu trong form điền bill
  const expForm = $('expenseForm');
  if (expForm) {
    expForm.addEventListener('focusin', () => {
      lastPasteTarget = 'expense';
    });
  }
  ['expTitle', 'expDate', 'expNote', 'expAmount'].forEach((id) => {
    ['input', 'keyup', 'change', 'paste'].forEach((evt) => {
      on(id, evt, () => {
        setTimeout(() => {
          saveExpenseDraft();
          updateExpenseLivePreview();
        }, 0);
      });
    });
  });

  on('btnSelectAllParticipants', 'click', () => {
    document.querySelectorAll('input[name="expParticipant"]').forEach((cb) => (cb.checked = true));
    saveExpenseDraft();
    updateExpenseLivePreview();
  });
  on('btnClearAllParticipants', 'click', () => {
    document.querySelectorAll('input[name="expParticipant"]').forEach((cb) => (cb.checked = false));
    saveExpenseDraft();
    updateExpenseLivePreview();
  });
  on('btnAddPrepaidRow', 'click', () => {
    addPrepaidRow({}, true);
    updateExpenseLivePreview();
  });
  on('expenseForm', 'submit', handleSubmitExpense);
  on('btnCancelEditExpense', 'click', () => resetExpenseForm(false));

  on('btnCopyZalo', 'click', handleCopyZaloMessage);
  on('btnCopyZaloExport', 'click', handleCopyZaloMessage);
  on('btnMarkTripDone', 'click', handleToggleTripComplete);
  on('btnDownloadInvoiceHtml', 'click', handleDownloadInvoiceHtml);
  on('btnCopyInvoiceHtml', 'click', handleCopyInvoiceHtml);
  on('btnPreviewInvoice', 'click', handlePreviewInvoice);

  on('btnImportAckCode', 'click', handleImportAckText);
  on('memberAckFileInput', 'change', handleImportAckFiles);

  on('ocrFileInput', 'change', (e) => handleOcrFiles(e.target.files));
  const dropzone = $('ocrDropzone');
  if (dropzone) {
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      handleOcrFiles(e.dataTransfer.files);
    });
  }
  on('btnConfirmAllOcr', 'click', markAllOcrAsPending);
  on('ocrRawTextToggle', 'click', () => {
    const raw = $('ocrRawTextBox');
    if (raw) raw.classList.toggle('hidden');
  });

  ['tripModal', 'memberModal', 'proofModal'].forEach((id) => {
    const m = $(id);
    if (m) {
      m.addEventListener('click', (e) => {
        if (e.target.id === id) closeModal(id);
      });
    }
  });

  renderAllIndex(true);
}

/* ---------- PANEL QR & NGÂN HÀNG CHUNG ---------- */
function initSharedQrHomePanel() {
  workingBank = loadBank();
  const bankSelect = $('bankSelect');
  if (bankSelect) {
    bankSelect.innerHTML = BANK_LIST.map((b) => `<option value="${b.code}">${b.name}</option>`).join('');
    bankSelect.value = workingBank.bankCode || 'MB';
  }

  setVal('bankCustomCodeInput', workingBank.customBankName || '');
  setVal('bankAccountNo', workingBank.accountNo || '');
  setVal('bankAccountName', workingBank.accountName || '');
  setVal('bankTemplate', workingBank.template || 'CHIA BILL {TRIP} - {NAME}');
  if ($('qrModeFixed')) $('qrModeFixed').checked = workingBank.qrMode === 'fixed';
  if ($('qrModeVietQr')) $('qrModeVietQr').checked = workingBank.qrMode !== 'fixed';

  const syncCustom = () => {
    if (bankSelect) toggleClass('bankCustomCodeWrap', 'hidden', bankSelect.value !== 'CUSTOM');
  };
  syncCustom();

  const onChange = () => {
    if (bankSelect) workingBank.bankCode = bankSelect.value;
    workingBank.customBankName = getVal('bankCustomCodeInput').trim();
    workingBank.accountNo = getVal('bankAccountNo').trim();
    workingBank.accountName = getVal('bankAccountName').trim();
    workingBank.template = getVal('bankTemplate').trim() || 'CHIA BILL {TRIP} - {NAME}';
    if ($('qrModeFixed')) workingBank.qrMode = $('qrModeFixed').checked ? 'fixed' : 'vietqr';
    saveBank(workingBank);
    renderSharedQrCard();
  };

  if (bankSelect) {
    bankSelect.addEventListener('change', () => {
      syncCustom();
      onChange();
    });
  }
  ['bankCustomCodeInput', 'bankAccountNo', 'bankAccountName', 'bankTemplate'].forEach((id) => on(id, 'input', onChange));
  on('qrModeFixed', 'change', onChange);
  on('qrModeVietQr', 'change', onChange);

  on('customQrFileInput', 'change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const prevQr = workingBank.customQrDataUrl;
    const prevMode = workingBank.qrMode;
    compressImageFile(file, 520, 0.85, (dataUrl) => {
      workingBank.customQrDataUrl = dataUrl;
      workingBank.qrMode = 'fixed';
      if (!saveBank(workingBank)) {
        workingBank.customQrDataUrl = prevQr;
        workingBank.qrMode = prevMode;
        return;
      }
      if ($('qrModeFixed')) $('qrModeFixed').checked = true;
      renderSharedQrCard();
      showToast('Đã lưu ảnh QR cố định chung của chủ quản!', 'success');
    });
    e.target.value = '';
  });

  on('btnRemoveCustomQr', 'click', () => {
    workingBank.customQrDataUrl = '';
    if (workingBank.qrMode === 'fixed' && workingBank.accountNo) {
      workingBank.qrMode = 'vietqr';
      if ($('qrModeVietQr')) $('qrModeVietQr').checked = true;
    }
    saveBank(workingBank);
    renderSharedQrCard();
    showToast('Đã xóa ảnh QR tự tải lên.');
  });

  on('btnToggleQrCard', 'click', () => {
    const b = $('qrCardBody');
    if (b) b.classList.toggle('hidden');
  });

  on('btnCopySharedStk', 'click', () => {
    if (!workingBank.accountNo) {
      showToast('Bạn chưa nhập số tài khoản.');
      return;
    }
    copyText(workingBank.accountNo, 'Đã copy số tài khoản!');
  });

  on('btnCopySharedInfo', 'click', () => {
    if (!workingBank.accountNo && !workingBank.customQrDataUrl) {
      showToast('Bạn chưa cài đặt STK hoặc ảnh QR.');
      return;
    }
    const trip = getActiveTrip();
    const content = buildTransferContent(workingBank, trip ? trip.name : 'NHOM', 'TEN BAN');
    const txt = [
      `Ngân hàng: ${getBankDisplayName(workingBank)}`,
      `STK: ${workingBank.accountNo || '(Quét mã QR)'}`,
      `Chủ TK: ${workingBank.accountName || getEffectiveHostName(trip)}`,
      `Nội dung: ${content}`,
    ].join('\n');
    copyText(txt, 'Đã copy thông tin chuyển khoản chung!');
  });
}

function renderSharedQrCard() {
  const bank = workingBank || loadBank();
  const trip = getActiveTrip();
  const content = buildTransferContent(bank, trip ? trip.name : 'NHOM', 'TEN');
  const bankName = getBankDisplayName(bank);

  setText('sharedQrBankName', bankName);
  setText('sharedQrAccNo', bank.accountNo || '---');
  setText('sharedQrAccName', bank.accountName || '---');
  setText('sharedQrContent', content);

  setText(
    'qrSummaryBadge',
    bank.accountNo || bank.customQrDataUrl
      ? bank.accountNo
        ? `${bankName} • ${bank.accountNo}`
        : 'Đã gắn ảnh QR cố định'
      : 'Chưa cài đặt STK / QR'
  );

  const thumbWrap = $('customQrPreviewWrap');
  if (thumbWrap) {
    if (bank.customQrDataUrl) {
      thumbWrap.classList.remove('hidden');
      const thumb = $('customQrThumb');
      if (thumb) thumb.src = bank.customQrDataUrl;
    } else {
      thumbWrap.classList.add('hidden');
    }
  }

  renderSharedQrInto($('sharedQrImgWrap'), bank, content);
}

/* ---------- RENDER TỔNG ---------- */
function renderAllIndex(restoreDraft = false) {
  const trip = getActiveTrip();
  if (!trip) return;
  ensureHostOnTrip(trip);

  renderTripTabs();
  renderHeroMascot(trip);
  renderTripHeader(trip);
  renderSharedQrCard();
  renderMembersList(trip);
  if (restoreDraft) {
    applyExpenseDraft(trip);
  } else {
    renderExpenseFormMembers(trip, getCurrentlyCheckedParticipantIds(trip));
    syncPrepaidRowsMembers(trip);
  }
  renderExpensesList(trip);
  renderSettlementSection(trip);
  updateExpenseLivePreview();
}

function getCurrentlyCheckedParticipantIds(trip) {
  const cbs = document.querySelectorAll('input[name="expParticipant"]');
  if (!cbs.length) return null;
  return Array.from(cbs)
    .filter((cb) => cb.checked)
    .map((cb) => cb.value)
    .filter((id) => trip.members.some((m) => m.id === id));
}

function renderTripTabs() {
  const bar = $('tripTabsBar');
  if (!bar) return;
  bar.innerHTML =
    trips
      .map((t) => {
        const c = calculateSettlement(t);
        const isDone = t.status === 'completed' || (c.debtorsCount > 0 && c.confirmedCount === c.debtorsCount);
        return `
      <button type="button" class="trip-tab ${t.id === activeTripId ? 'active' : ''}" onclick="switchTrip('${t.id}')">
        <span class="tab-pet">${getPetSvg(t.pet, 22)}</span>
        <span>${escapeHtml(t.name)}</span>
        ${isDone ? '<span class="tab-done-dot">Xong</span>' : ''}
      </button>`;
      })
      .join('') + `<button type="button" class="trip-tab add-tab" onclick="openTripModal(null)">➕ Tab mới</button>`;
}

function switchTrip(id) {
  activeTripId = id;
  setActiveTripId(id);
  setVal('expEditId', '');
  currentExpenseImage = '';
  currentExpenseImageFile = null;
  renderExpenseReceiptPreview();
  setText('expenseFormHeading', '🍱 Thêm khoản chi cộng dồn');
  setText('btnSubmitExpense', '➕ Cộng dồn khoản chi');
  addClass('btnCancelEditExpense', 'hidden');
  renderAllIndex(true);
}

function renderHeroMascot(trip) {
  setHtml('petHeaderMascot', getPetSvg(trip.pet, 48));
  const c = calculateSettlement(trip);
  let speech = '';
  if (!trip.expenses.length) {
    speech = 'Nhập tên chủ quản, cài mã QR chung rồi thêm tên nhóm & khoản chi — mọi thứ tự động tính & lưu.';
  } else if (c.pendingCount > 0) {
    speech = `Có ${c.pendingCount} bạn đã báo chuyển khoản (${formatVND(c.pendingMoney)}) — bạn mở ảnh biên lai kiểm tra rồi bấm “Đã nhận” nhé.`;
  } else if (c.debtorsCount > 0 && c.confirmedCount === c.debtorsCount) {
    speech = 'Hoàn tất 100%! Chủ quản đã xác nhận nhận đủ từ cả nhóm.';
  } else {
    speech = `Còn ${c.debtorsCount - c.confirmedCount} bạn chưa hoàn tất (${formatVND(c.pendingMoney + c.unpaidMoney)}). Bấm “Tải file Hóa Đơn” ở cuối trang để gửi cả nhóm.`;
  }
  setText('mascotSpeech', speech);
}

function renderTripHeader(trip) {
  setHtml('activeTripPet', getPetSvg(trip.pet, 40));
  setText('activeTripTitle', trip.name);
  setText('activeTripHostBadge', `👑 Chủ quản: ${getEffectiveHostName(trip)}`);

  const meta = [];
  if (trip.date) meta.push(`📅 ${formatDateVN(trip.date)}`);
  meta.push(`👥 ${trip.members.length} thành viên`);
  if (trip.note) meta.push(trip.note);
  setText('activeTripMeta', meta.join(' • '));

  setText('activeTripBadge', trip.status === 'completed' ? '✅ Hoàn thành' : 'Đang thu tiền');
  toggleClass('activeTripBadge', 'done', trip.status === 'completed');

  if (trip.finalizedAt) {
    removeClass('finalizedStamp', 'hidden');
    setText('finalizedStamp', `Đã chốt ${trip.finalizedAt}`);
  } else {
    addClass('finalizedStamp', 'hidden');
  }
  setText('btnRoundToggle', `🔢 Làm tròn 1.000đ: ${trip.roundUp1000 ? 'BẬT' : 'TẮT'}`);
  setText('btnMarkTripDone', trip.status === 'completed' ? '↩️ Mở lại' : '✅ Hoàn thành');
}

/* ---------- CHUYẾN ĐI MODAL ---------- */
function openTripModal(tripToEdit) {
  setVal('tripEditId', tripToEdit ? tripToEdit.id : '');
  setText('tripModalTitle', tripToEdit ? 'Chỉnh sửa chuyến đi' : 'Tạo chuyến đi mới');
  setVal('tripNameInput', tripToEdit ? tripToEdit.name : '');
  setVal('tripHostInput', tripToEdit ? getEffectiveHostName(tripToEdit) : loadHost().name || '');
  setVal('tripDateInput', tripToEdit ? tripToEdit.date || todayISO() : todayISO());
  setVal('tripNoteInput', tripToEdit ? tripToEdit.note || '' : '');
  toggleClass('tripMembersInitWrap', 'hidden', Boolean(tripToEdit));
  setVal('tripMembersInitInput', '');
  renderPetPicker('tripPetPicker', tripToEdit ? tripToEdit.pet : 'dog');
  openModal('tripModal');
}

function handleSaveTripForm(e) {
  e.preventDefault();
  const editId = getVal('tripEditId');
  const name = getVal('tripNameInput').trim();
  const hostName = getVal('tripHostInput').trim() || DEFAULT_HOST_LABEL;
  const date = getVal('tripDateInput');
  const note = getVal('tripNoteInput').trim();
  if (!name) return;

  if (!loadHost().name && hostName !== DEFAULT_HOST_LABEL) saveHost({ name: hostName });

  if (editId) {
    const t = trips.find((x) => x.id === editId);
    if (t) {
      t.name = name;
      t.hostName = hostName;
      t.date = date;
      t.note = note;
      t.pet = selectedModalPet;
      const hm = t.members.find((m) => m.isHost);
      if (hm) hm.name = hostName;
      saveTrips(trips);
      showToast('Đã cập nhật chuyến đi!', 'success');
    }
  } else {
    const names = getVal('tripMembersInitInput')
      .split(',')
      .map((s) => s.trim())
      .filter((n) => n && n.toLowerCase() !== hostName.toLowerCase());
    const newTrip = ensureHostOnTrip({
      id: uid('trip'),
      name,
      hostName,
      date: date || todayISO(),
      pet: selectedModalPet,
      note,
      status: 'active',
      roundUp1000: true,
      finalizedAt: null,
      members: [
        { id: uid('mem'), name: hostName, isHost: true, extraPrepaid: 0, note: 'Chủ quản tạo bill' },
        ...names.map((n) => ({ id: uid('mem'), name: n, isHost: false, extraPrepaid: 0, note: '' })),
      ],
      expenses: [],
    });
    trips.unshift(newTrip);
    activeTripId = newTrip.id;
    setActiveTripId(activeTripId);
    saveTrips(trips);
    showToast(`Đã tạo "${name}"!`, 'success');
  }

  closeModal('tripModal');
  if (isHistoryPage()) {
    window.location.href = 'index.html';
    return;
  }
  const gh = $('globalHostNameInput');
  if (gh && !gh.value.trim()) gh.value = loadHost().name || '';
  renderAllIndex(true);
}

function toggleRoundUp() {
  const t = getActiveTrip();
  t.roundUp1000 = !t.roundUp1000;
  saveTrips(trips);
  renderAllIndex(false);
}

function handleFinalizeTrip() {
  const t = getActiveTrip();
  if (!t.expenses.length) {
    showToast('Hãy thêm ít nhất 1 khoản chi trước khi chốt bill.');
    return;
  }
  t.finalizedAt = timeNowShort();
  saveTrips(trips);
  renderAllIndex(false);
  fireConfetti();
  showToast('Đã chốt bill! Kéo xuống cuối trang để xuất hóa đơn gửi nhóm.', 'success');
  const sec = $('settlementSection');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleToggleTripComplete() {
  const t = getActiveTrip();
  t.status = t.status === 'completed' ? 'active' : 'completed';
  saveTrips(trips);
  renderAllIndex(false);
  if (t.status === 'completed') fireConfetti();
}

/* ---------- THÀNH VIÊN ---------- */
function renderMembersList(trip) {
  setText('memberCountBadge', `${trip.members.length} người`);
  setHtml(
    'membersChipList',
    trip.members
      .map((m) => {
        const hasExtra = (Number(m.extraPrepaid) || 0) > 0;
        return `
      <div class="member-item ${m.isHost ? 'is-host' : ''}" onclick="openMemberModal('${m.id}')">
        <div class="member-item-left">
          <div class="member-avatar ${m.isHost ? 'host-avatar-live' : ''}">${escapeHtml(getInitials(m.name))}</div>
          <div>
            <div class="member-info-title">
              <span class="${m.isHost ? 'host-name-live' : ''}">${escapeHtml(m.name)}</span>
              ${m.isHost ? '<span class="mini-tag">👑 Chủ quản</span>' : ''}
              ${hasExtra ? `<span class="mini-tag ok">Trừ trước ${formatVND(m.extraPrepaid)}</span>` : ''}
            </div>
            <div class="member-info-note">${m.note ? escapeHtml(m.note) : 'Bấm để ghi chú / trừ tiền trước'}</div>
          </div>
        </div>
        <span style="font-size:0.8rem;color:var(--text-muted);">Sửa</span>
      </div>`;
      })
      .join('')
  );
}

function handleAddMembers() {
  const input = $('quickMembersInput');
  if (!input) return;
  const raw = input.value.trim();
  if (!raw) return;
  const trip = getActiveTrip();
  const prevIds = getCurrentlyCheckedParticipantIds(trip) || trip.members.map((m) => m.id);
  const newIds = [];
  raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((n) => {
      if (!trip.members.some((m) => m.name.toLowerCase() === n.toLowerCase())) {
        const id = uid('mem');
        trip.members.push(normalizeMember({ id, name: n, isHost: false, extraPrepaid: 0, note: '' }));
        newIds.push(id);
      }
    });
  input.value = '';
  saveTrips(trips);
  renderAllIndex(false);
  if (newIds.length) {
    renderExpenseFormMembers(trip, [...prevIds, ...newIds]);
    syncPrepaidRowsMembers(trip);
    saveExpenseDraft();
    updateExpenseLivePreview();
    showToast(`Đã thêm ${newIds.length} thành viên.`, 'success');
  } else {
    showToast('Tên thành viên đã có sẵn trong danh sách.');
  }
}

function openMemberModal(memberId) {
  const m = getActiveTrip().members.find((x) => x.id === memberId);
  if (!m) return;
  setVal('memEditId', m.id);
  setVal('memNameInput', m.name);
  if ($('memIsHostInput')) $('memIsHostInput').checked = Boolean(m.isHost);
  setVal('memExtraPrepaidInput', m.extraPrepaid || '');
  setText('memExtraPrepaidPreview', formatVND(m.extraPrepaid || 0));
  setVal('memNoteInput', m.note || '');
  openModal('memberModal');
}

function handleSaveMemberForm(e) {
  e.preventDefault();
  const trip = getActiveTrip();
  const m = trip.members.find((x) => x.id === getVal('memEditId'));
  if (!m) return;
  const newName = getVal('memNameInput').trim() || m.name;
  const wantsHost = $('memIsHostInput') ? $('memIsHostInput').checked : m.isHost;
  m.name = newName;
  m.extraPrepaid = parseMoney(getVal('memExtraPrepaidInput'));
  m.note = getVal('memNoteInput').trim();

  if (wantsHost) {
    trip.members.forEach((other) => (other.isHost = other.id === m.id));
    m.payerConfirmed = true;
    m.hostConfirmed = true;
    trip.hostName = newName;
  } else if (m.isHost) {
    const other = trip.members.find((x) => x.id !== m.id);
    if (other) {
      m.isHost = false;
      other.isHost = true;
      other.payerConfirmed = true;
      other.hostConfirmed = true;
      trip.hostName = other.name;
    }
  }
  saveTrips(trips);
  closeModal('memberModal');
  renderAllIndex(false);
  showToast(`Đã lưu thông tin "${m.name}" & tự tính lại bảng tiền!`, 'success');
}

function handleDeleteMemberFromModal() {
  const trip = getActiveTrip();
  if (trip.members.length <= 1) {
    showToast('Cần giữ lại ít nhất 1 thành viên.');
    return;
  }
  const id = getVal('memEditId');
  const m = trip.members.find((x) => x.id === id);
  if (!m || !confirm(`Xóa "${m.name}" khỏi chuyến đi?`)) return;
  trip.members = trip.members.filter((x) => x.id !== id);
  if (m.isHost && trip.members.length) {
    trip.members[0].isHost = true;
    trip.members[0].payerConfirmed = true;
    trip.members[0].hostConfirmed = true;
    trip.hostName = trip.members[0].name;
  }
  trip.expenses.forEach((exp) => {
    exp.participantIds = (exp.participantIds || []).filter((pid) => pid !== id);
    exp.prepayments = (exp.prepayments || []).filter((pp) => pp.memberId !== id);
  });
  saveTrips(trips);
  closeModal('memberModal');
  renderAllIndex(false);
  saveExpenseDraft();
}

/* ---------- KHOẢN CHI CỘNG DỒN & TỰ CỘNG TRỰC TIẾP ---------- */
function renderExpenseFormMembers(trip, preselectedIds = null) {
  const box = $('expParticipantsBox');
  if (!box) return;
  const selected = preselectedIds || trip.members.map((m) => m.id);
  box.innerHTML = trip.members
    .map(
      (m) => `
      <label class="check-pill">
        <input type="checkbox" name="expParticipant" value="${m.id}" ${selected.includes(m.id) ? 'checked' : ''} />
        <span class="${m.isHost ? 'host-name-live' : ''}">${escapeHtml(m.name)}</span>
      </label>`
    )
    .join('');
  box.querySelectorAll('input[name="expParticipant"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      saveExpenseDraft();
      updateExpenseLivePreview();
    });
  });
}

function addPrepaidRow(data = {}, triggerSave = true) {
  const wrap = $('expPrepaidRows');
  if (!wrap) return;
  const trip = getActiveTrip();
  const row = document.createElement('div');
  row.className = 'prepaid-row';
  row.innerHTML = `
    <select class="input pp-member">${trip.members.map((m) => `<option value="${m.id}" ${data.memberId === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}</select>
    <input type="text" inputmode="text" autocomplete="off" class="input pp-amount" placeholder="50k hoặc 20k+30k" value="${escapeHtml(data.amount || '')}" />
    <input type="text" class="input pp-note" placeholder="Ghi chú" value="${escapeHtml(data.note || '')}" />
    <button type="button" class="icon-remove">✕</button>
    <div class="pb-pp-live"></div>
  `;
  const amtEl = row.querySelector('.pp-amount');
  const liveEl = row.querySelector('.pb-pp-live');
  const refreshPpLive = () => {
    const res = evaluateMoneyExpr(amtEl.value);
    liveEl.textContent = res.value > 0 ? (res.isFormula ? `= ${formatVND(res.value)} (tự cộng)` : `= ${formatVND(res.value)}`) : '';
  };
  refreshPpLive();

  row.querySelector('.icon-remove').addEventListener('click', () => {
    row.remove();
    saveExpenseDraft();
    updateExpenseLivePreview();
  });
  row.querySelectorAll('select, input').forEach((el) => {
    ['input', 'keyup', 'change', 'paste'].forEach((evt) => {
      el.addEventListener(evt, () => {
        setTimeout(() => {
          refreshPpLive();
          saveExpenseDraft();
          updateExpenseLivePreview();
        }, 0);
      });
    });
  });
  wrap.appendChild(row);
  if (triggerSave) saveExpenseDraft();
}

function updateExpenseLivePreview() {
  const trip = getActiveTrip();
  const expCalc = evaluateMoneyExpr(getVal('expAmount'));
  const amount = expCalc.value;
  const count = document.querySelectorAll('input[name="expParticipant"]:checked').length;

  // Cập nhật huy hiệu tổng tiền cạnh ô nhập
  setText(
    'expAmountPreview',
    expCalc.isFormula && amount > 0 ? `= ${formatVND(amount)} (tự cộng)` : formatVND(amount)
  );

  // Cộng tổng các dòng trả trước
  let prepaidSum = 0;
  document.querySelectorAll('#expPrepaidRows .pp-amount').forEach((el) => {
    prepaidSum += parseMoney(el.value);
  });

  // Tính tổng dự kiến nếu cộng khoản đang nhập
  const currentTotal = trip ? calculateSettlement(trip).totalBill : 0;
  const editId = getVal('expEditId');
  const editingExp = editId && trip ? trip.expenses.find((x) => x.id === editId) : null;
  const projectedTotal = editingExp ? currentTotal - (Number(editingExp.amount) || 0) + amount : currentTotal + amount;

  const box = $('expSplitLivePreview');
  if (box) {
    if (amount <= 0) {
      box.textContent = 'Nhập số tiền (hỗ trợ tự cộng: 120k+80k, 45k x 3, 50.000+20.000) để xem tạm tính ngay.';
    } else if (!count) {
      box.textContent = `Số tiền ${formatVND(amount)} — chọn ít nhất 1 người chia.`;
    } else {
      const formulaHint = expCalc.isFormula ? ` (từ "${getVal('expAmount').trim()}")` : '';
      const ppHint = prepaidSum > 0 ? ` • Trả trước: ${formatVND(prepaidSum)}` : '';
      const totalHint = editingExp
        ? ` • Tổng sau khi sửa: ${formatVND(projectedTotal)}`
        : ` • Cộng vào bill: ${formatVND(currentTotal)} + ${formatVND(amount)} = ${formatVND(projectedTotal)}`;
      box.textContent = `Tạm tính: ${formatVND(amount / count)} / người (${count} người)${formulaHint}${ppHint}${totalHint}`;
    }
  }

  // Hiển thị dự tính nhảy trực tiếp ở ô Tổng chi KPI
  const deltaEl = ensureKpiDeltaEl();
  if (deltaEl) {
    if (amount > 0) {
      deltaEl.style.display = 'block';
      deltaEl.textContent = editingExp
        ? `Đang sửa → Tổng mới: ${formatVND(projectedTotal)}`
        : `+${formatVND(amount)} đang nhập → ${formatVND(projectedTotal)}`;
    } else {
      deltaEl.style.display = 'none';
      deltaEl.textContent = '';
    }
  }

  // Hiện số tiền tự cộng ngay trên nút Submit
  const submitBtn = $('btnSubmitExpense');
  if (submitBtn) {
    if (editId) {
      submitBtn.textContent = amount > 0 ? `💾 Lưu sửa (${formatVND(amount)})` : '💾 Lưu khoản đã sửa';
    } else {
      submitBtn.textContent = amount > 0 ? `➕ Cộng dồn (+${formatVND(amount)})` : '➕ Cộng dồn khoản chi';
    }
  }
}

function handleSubmitExpense(e) {
  e.preventDefault();
  const trip = getActiveTrip();
  const editId = getVal('expEditId');
  const title = getVal('expTitle').trim();
  const amountRaw = getVal('expAmount').trim();
  const amtObj = evaluateMoneyExpr(amountRaw);
  const amount = amtObj.value;
  const date = getVal('expDate') || todayISO();
  const note = getVal('expNote').trim();
  const participantIds = Array.from(document.querySelectorAll('input[name="expParticipant"]:checked')).map((el) => el.value);

  if (!title || amount <= 0 || !participantIds.length) {
    showToast('Vui lòng nhập đủ tên khoản chi, số tiền > 0 và chọn ít nhất 1 người.');
    return;
  }

  const prepayments = [];
  document.querySelectorAll('#expPrepaidRows .prepaid-row').forEach((row) => {
    const memberId = row.querySelector('.pp-member').value;
    const ppAmt = parseMoney(row.querySelector('.pp-amount').value);
    const ppNote = row.querySelector('.pp-note').value.trim();
    if (memberId && ppAmt > 0) prepayments.push({ memberId, amount: ppAmt, note: ppNote });
  });

  const formulaNote = amtObj.isFormula && !note.includes(amountRaw) ? `${note ? note + ' • ' : ''}Gốc: ${amountRaw}` : note;

  if (editId) {
    const target = trip.expenses.find((x) => x.id === editId);
    if (target) {
      const prev = { ...target };
      Object.assign(target, {
        title,
        amount,
        date,
        note: formulaNote,
        participantIds,
        prepayments,
        receiptImage: currentExpenseImage || '',
      });
      if (!saveTrips(trips)) {
        // Thử lưu không kèm ảnh nếu đầy bộ nhớ
        Object.assign(target, { ...target, receiptImage: prev.receiptImage || '' });
        if (!saveTrips(trips)) {
          Object.assign(target, prev);
          return;
        }
        showToast('Bộ nhớ gần đầy nên đã lưu số liệu nhưng chưa thay ảnh bill mới.');
      } else {
        showToast(`Đã cập nhật "${title}" (${formatVND(amount)}).`, 'success');
      }
    }
  } else {
    const newExp = {
      id: uid('exp'),
      title,
      amount,
      date,
      note: formulaNote,
      participantIds,
      prepayments,
      receiptImage: currentExpenseImage || '',
    };
    trip.expenses.push(newExp);
    if (!saveTrips(trips)) {
      if (newExp.receiptImage) {
        newExp.receiptImage = '';
        if (!saveTrips(trips)) {
          trip.expenses.pop();
          return;
        }
        showToast(`Đã cộng "${title}" (${formatVND(amount)}), bỏ qua ảnh bill do đầy bộ nhớ.`);
      } else {
        trip.expenses.pop();
        return;
      }
    } else {
      showToast(`Đã cộng dồn "${title}" (${formatVND(amount)}).`, 'success');
    }
    clearExpenseDraft(trip.id);
  }

  resetExpenseForm(false);
  renderAllIndex(false);
}

function editExpense(expId) {
  const trip = getActiveTrip();
  const exp = trip.expenses.find((x) => x.id === expId);
  if (!exp) return;
  setVal('expEditId', exp.id);
  setText('expenseFormHeading', '✏️ Đang sửa khoản chi');
  setVal('expTitle', exp.title);
  setVal('expAmount', exp.amount);
  setVal('expDate', exp.date || todayISO());
  setVal('expNote', exp.note || '');
  renderExpenseFormMembers(trip, exp.participantIds || []);
  const ppRows = $('expPrepaidRows');
  if (ppRows) ppRows.innerHTML = '';
  (exp.prepayments || []).forEach((pp) => addPrepaidRow(pp, false));
  currentExpenseImage = exp.receiptImage || '';
  currentExpenseImageFile = null;
  renderExpenseReceiptPreview(currentExpenseImage ? 'Ảnh hóa đơn đang gắn với khoản chi này.' : '');
  removeClass('btnCancelEditExpense', 'hidden');
  updateExpenseLivePreview();
  const form = $('expenseForm');
  if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function deleteExpense(expId) {
  const trip = getActiveTrip();
  const exp = trip.expenses.find((x) => x.id === expId);
  if (!exp || !confirm(`Xóa khoản "${exp.title}"?`)) return;
  trip.expenses = trip.expenses.filter((x) => x.id !== expId);
  saveTrips(trips);
  renderAllIndex(false);
}

function resetExpenseForm(restoreDraft = false) {
  const trip = getActiveTrip();
  const form = $('expenseForm');
  if (form) form.reset();
  setVal('expEditId', '');
  setText('expenseFormHeading', '🍱 Thêm khoản chi cộng dồn');
  setText('expAmountPreview', '0đ');
  setVal('expDate', todayISO());
  const ppRows = $('expPrepaidRows');
  if (ppRows) ppRows.innerHTML = '';
  currentExpenseImage = '';
  currentExpenseImageFile = null;
  renderExpenseReceiptPreview();
  addClass('btnCancelEditExpense', 'hidden');
  if (trip) {
    if (restoreDraft) applyExpenseDraft(trip);
    else {
      renderExpenseFormMembers(trip, null);
      updateExpenseLivePreview();
    }
  }
}

function openExpenseReceiptModal(expId) {
  const trip = getActiveTrip();
  const exp = trip && trip.expenses.find((x) => x.id === expId);
  if (!exp || !exp.receiptImage) return;
  openImageZoom(exp.receiptImage, `Hóa đơn: ${exp.title} (${formatVND(exp.amount)})`);
}

function renderExpensesList(trip) {
  const list = $('expensesList');
  const empty = $('expensesEmpty');
  setText('expenseCountBadge', `${trip.expenses.length} khoản`);
  if (!list) return;
  if (!trip.expenses.length) {
    list.innerHTML = '';
    if (empty) empty.classList.remove('hidden');
    return;
  }
  if (empty) empty.classList.add('hidden');

  const nameMap = {};
  trip.members.forEach((m) => (nameMap[m.id] = m.name));

  list.innerHTML = trip.expenses
    .map((exp, idx) => {
      const valid = (exp.participantIds || []).filter((id) => nameMap[id]);
      const each = valid.length ? exp.amount / valid.length : 0;
      const ppBadges = (exp.prepayments || [])
        .filter((pp) => nameMap[pp.memberId])
        .map(
          (pp) =>
            `<span class="mini-tag ok">Trả trước: ${escapeHtml(nameMap[pp.memberId])} ${formatVND(pp.amount)}${pp.note ? ' (' + escapeHtml(pp.note) + ')' : ''}</span>`
        )
        .join('');
      const thumbHtml = exp.receiptImage
        ? `<img src="${exp.receiptImage}" class="pb-exp-thumb" alt="Bill ${escapeHtml(exp.title)}" title="Bấm xem phóng to ảnh hóa đơn" onclick="openExpenseReceiptModal('${exp.id}')" />`
        : '';
      return `
      <div class="expense-item">
        <div class="expense-left">
          <div class="expense-title-line">
            <span class="expense-index">Lần ${idx + 1}</span>
            <span class="expense-title">${escapeHtml(exp.title)}</span>
            ${exp.date ? `<span class="mini-tag">${formatDateVN(exp.date)}</span>` : ''}
          </div>
          <div class="expense-sub">Chia ${valid.length} người: ${escapeHtml(valid.map((id) => nameMap[id]).join(', '))}</div>
          <div class="expense-badges">
            ${exp.note ? `<span class="mini-tag">${escapeHtml(exp.note)}</span>` : ''}
            ${ppBadges}
          </div>
          ${thumbHtml}
        </div>
        <div class="expense-right">
          <div class="expense-amount">${formatVND(exp.amount)}</div>
          <div class="expense-per-person">${formatVND(each)} / người</div>
          <div class="btn-group">
            <button type="button" class="btn btn-soft btn-xs" onclick="editExpense('${exp.id}')">Sửa</button>
            <button type="button" class="btn btn-danger-soft btn-xs" onclick="deleteExpense('${exp.id}')">Xóa</button>
          </div>
        </div>
      </div>`;
    })
    .join('');
}

/* ---------- BẢNG CHỐT TIỀN: 2 NÚT XÁC NHẬN + DÁN & GẮN ẢNH CK ---------- */
function renderSettlementSection(trip) {
  const c = calculateSettlement(trip);
  setText('kpiTotal', formatVND(c.totalBill));
  setText('kpiConfirmed', formatVND(c.confirmedMoney));
  setText('kpiPending', formatVND(c.pendingMoney));
  setText('kpiUnpaid', formatVND(c.unpaidMoney));

  const pctConf = c.debtorsCount > 0 ? Math.round((c.confirmedCount / c.debtorsCount) * 100) : 0;
  const pctPend = c.debtorsCount > 0 ? Math.round((c.pendingCount / c.debtorsCount) * 100) : 0;
  if ($('progressConfirmedFill')) $('progressConfirmedFill').style.width = `${pctConf}%`;
  if ($('progressPendingFill')) $('progressPendingFill').style.width = `${Math.min(100 - pctConf, pctPend)}%`;
  setText(
    'progressText',
    c.debtorsCount > 0
      ? `${c.confirmedCount}/${c.debtorsCount} đã nhận${c.pendingCount ? ` • ${c.pendingCount} chờ duyệt` : ''}`
      : 'Chưa có khoản cần thu'
  );

  const list = $('settlementList');
  if (!list) return;
  list.innerHTML = c.rows
    .map((r) => {
      const m = r.member;
      const stateClass = m.isHost
        ? 'is-host'
        : r.netDue > 0 && m.hostConfirmed
        ? 'is-confirmed'
        : r.netDue > 0 && m.payerConfirmed
        ? 'is-pending'
        : '';

      const bd = [`Phần chia: ${formatVND(r.totalShare)}`];
      if (r.totalPrepaid > 0) bd.push(`Trừ trả trước: -${formatVND(r.totalPrepaid)}`);
      if (m.isHost && c.totalBill > 0) bd.push(`Nhận ròng từ nhóm: ${formatVND(c.netHostReceive)}`);
      if (m.note) bd.push(m.note);

      let statusPill = '';
      if (m.isHost) statusPill = '<span class="status-pill">👑 Chủ quản nhận tiền</span>';
      else if (r.netDue < 0) statusPill = `<span class="status-pill confirmed">Hoàn lại ${formatVND(Math.abs(r.netDue))}</span>`;
      else if (r.netDue === 0) statusPill = '<span class="status-pill">Hòa vốn</span>';
      else if (m.hostConfirmed) statusPill = '<span class="status-pill confirmed">✅ Đã nhận tiền</span>';
      else if (m.payerConfirmed) statusPill = '<span class="status-pill pending">⏳ Chờ chủ quản duyệt</span>';
      else statusPill = '<span class="status-pill">Chưa chuyển</span>';

      let rightControls = '';
      if (m.isHost) {
        rightControls = `
          <div class="settle-amount-box">
            <div class="settle-amount">${formatVND(r.totalShare)}</div>
            <span class="settle-exact">Phần của chủ quản</span>
          </div>`;
      } else if (r.netDue <= 0) {
        rightControls = `
          <div class="settle-amount-box">
            <div class="settle-amount" style="color:var(--confirmed);">${r.netDue === 0 ? '0đ' : formatVND(Math.abs(r.netDue))}</div>
            <span class="settle-exact">${r.netDue === 0 ? 'Không cần đóng' : 'Chủ quản trả lại'}</span>
          </div>`;
      } else {
        const showExact = trip.roundUp1000 && Math.abs(r.netDue - Math.round(r.exactNetDue)) >= 1;
        const proofControl = m.proofImage
          ? `<button type="button" class="proof-thumb-btn" title="Xem phóng to / thay ảnh biên lai" onclick="openProofModal('${m.id}')"><img src="${m.proofImage}" alt="Bill ${escapeHtml(m.name)}" /></button>`
          : `<span class="pb-proof-inline-group">
              <button type="button" class="btn btn-soft btn-xs" onclick="triggerProofUpload('${m.id}')">📎 Ảnh CK</button>
              <button type="button" class="btn btn-soft btn-xs" title="Dán ảnh CK từ Clipboard cho ${escapeHtml(m.name)}" onclick="pasteProofForMember('${m.id}')">📋 Dán</button>
            </span>`;

        const btnPayer = `
          <button type="button" class="btn ${m.payerConfirmed ? 'btn-pending-outline' : 'btn-soft'} btn-xs" onclick="togglePayerConfirmed('${m.id}')" title="Nút dành cho người chuyển tự báo đã chuyển">
            ${m.payerConfirmed ? '💸 Đã báo chuyển' : 'Người chuyển báo'}
          </button>`;

        const hostBtnClass = m.hostConfirmed ? 'btn-confirmed' : m.payerConfirmed ? 'btn-primary' : 'btn-soft';
        const btnHost = `
          <button type="button" class="btn ${hostBtnClass} btn-xs" onclick="toggleHostConfirmed('${m.id}')" title="Chỉ chủ quản kiểm tra xong mới bấm xác nhận đã nhận">
            ${m.hostConfirmed ? '✅ Đã nhận' : 'Xác nhận nhận'}
          </button>`;

        rightControls = `
          <div class="settle-amount-box">
            <div class="settle-amount">${formatVND(r.netDue)}</div>
            ${showExact ? `<span class="settle-exact">Lẻ: ${formatVND(r.exactNetDue)}</span>` : '<span class="settle-exact">Quét QR chung</span>'}
          </div>
          ${proofControl}
          <div class="two-step-btns">
            ${btnPayer}
            ${btnHost}
          </div>`;
      }

      const metaNote = [];
      if (m.payerConfirmedAt) metaNote.push(`Báo chuyển: ${m.payerConfirmedAt}`);
      if (m.hostConfirmedAt) metaNote.push(`Duyệt nhận: ${m.hostConfirmedAt}`);
      if (m.proofNote) metaNote.push(m.proofNote);

      return `
      <div class="settle-row ${stateClass}">
        <div class="settle-left">
          <div class="member-avatar ${m.isHost ? 'host-avatar-live' : ''}">${escapeHtml(getInitials(m.name))}</div>
          <div>
            <div class="settle-name">
              <span class="${m.isHost ? 'host-name-live' : ''}">${escapeHtml(m.name)}</span>
              ${statusPill}
            </div>
            <div class="settle-breakdown">${escapeHtml(bd.join(' • '))}</div>
            ${metaNote.length && !m.isHost ? `<div class="settle-proof-note">${escapeHtml(metaNote.join(' • '))}</div>` : ''}
          </div>
        </div>
        <div class="settle-right">${rightControls}</div>
      </div>`;
    })
    .join('');
}

function togglePayerConfirmed(memberId) {
  const trip = getActiveTrip();
  const m = trip.members.find((x) => x.id === memberId);
  if (!m) return;
  if (m.payerConfirmed) {
    m.payerConfirmed = false;
    m.payerConfirmedAt = '';
    if (m.hostConfirmed) {
      m.hostConfirmed = false;
      m.hostConfirmedAt = '';
    }
    showToast(`Đã bỏ báo chuyển của "${m.name}".`);
  } else {
    m.payerConfirmed = true;
    m.payerConfirmedAt = timeNowShort();
    showToast(`"${m.name}" đã báo chuyển khoản (Chờ chủ quản duyệt).`, 'success');
  }
  saveTrips(trips);
  renderAllIndex(false);
}

function toggleHostConfirmed(memberId, forceOn = false) {
  const trip = getActiveTrip();
  const m = trip.members.find((x) => x.id === memberId);
  if (!m) return;
  const nextVal = forceOn ? true : !m.hostConfirmed;
  m.hostConfirmed = nextVal;
  if (nextVal) {
    m.hostConfirmedAt = timeNowShort();
    if (!m.payerConfirmed) {
      m.payerConfirmed = true;
      m.payerConfirmedAt = m.payerConfirmedAt || timeNowShort();
    }
  } else {
    m.hostConfirmedAt = '';
  }
  saveTrips(trips);
  renderAllIndex(false);

  const c = calculateSettlement(trip);
  if (nextVal && c.debtorsCount > 0 && c.confirmedCount === c.debtorsCount) {
    fireConfetti();
    showToast('Chúc mừng! Chủ quản đã xác nhận nhận đủ tiền cả nhóm.', 'success');
  } else {
    showToast(nextVal ? `Chủ quản đã xác nhận NHẬN tiền của "${m.name}".` : `Đã hoàn tác xác nhận nhận của "${m.name}".`);
  }
}

function triggerProofUpload(memberId) {
  pendingProofMemberId = memberId;
  const fi = $('memberProofQuickInput');
  if (fi) fi.click();
}

function pasteProofForMember(memberId) {
  const m = getActiveTrip().members.find((x) => x.id === memberId);
  const label = m ? `Dán ảnh CK cho "${m.name}" (Ctrl+V)` : 'Dán ảnh CK (Ctrl+V)';
  readImageFromClipboard('member', memberId, label);
}

function attachProofImageToMember(memberId, file, keepModalOpen = false) {
  const trip = getActiveTrip();
  const m = trip.members.find((x) => x.id === memberId);
  if (!m) return;
  compressImageFile(file, 720, 0.72, (dataUrl) => {
    const prev = {
      proofImage: m.proofImage,
      proofUploadedAt: m.proofUploadedAt,
      payerConfirmed: m.payerConfirmed,
      payerConfirmedAt: m.payerConfirmedAt,
    };
    m.proofImage = dataUrl;
    m.proofUploadedAt = timeNowShort();
    if (!m.payerConfirmed) {
      m.payerConfirmed = true;
      m.payerConfirmedAt = timeNowShort();
    }
    if (saveTrips(trips)) {
      renderAllIndex(false);
      if (keepModalOpen) openProofModal(memberId);
      showToast(`Đã gắn ảnh chuyển khoản cho "${m.name}".`, 'success');
    } else {
      Object.assign(m, prev);
    }
  });
}

function openProofModal(memberId) {
  const trip = getActiveTrip();
  const m = trip.members.find((x) => x.id === memberId);
  if (!m || !m.proofImage) return;
  if (!$('proofModal')) {
    openImageZoom(m.proofImage, `Biên lai chuyển khoản — ${m.name}`);
    return;
  }
  pendingProofMemberId = memberId;
  lastPasteTarget = 'member';
  const r = calculateSettlement(trip).rows.find((x) => x.member.id === memberId);
  setText('proofModalTitle', `Biên lai chuyển khoản — ${m.name}`);
  setText(
    'proofModalMeta',
    `Cần chuyển: ${formatVND(r ? r.netDue : 0)}${m.proofUploadedAt ? ' • Gắn ảnh lúc ' + m.proofUploadedAt : ''}${m.proofNote ? ' • ' + m.proofNote : ''}`
  );
  if ($('proofModalImg')) $('proofModalImg').src = m.proofImage;
  const btn = $('btnProofConfirmReceived');
  if (btn) {
    btn.textContent = m.hostConfirmed ? '✅ Đã xác nhận nhận rồi' : '✅ Xác nhận đã nhận tiền';
    btn.disabled = Boolean(m.hostConfirmed);
  }
  openModal('proofModal');
}

/* ---------- NHẬN MÃ XÁC NHẬN / FILE BIÊN LAI TỪ THÀNH VIÊN ---------- */
function extractAckJsonObject(raw) {
  const marker = 'PAWSBILL_ACK:';
  const mIdx = raw.indexOf(marker);
  const startSearch = mIdx >= 0 ? mIdx + marker.length : 0;
  const braceStart = raw.indexOf('{', startSearch);
  if (braceStart < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = braceStart; i < raw.length; i++) {
    const ch = raw[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
    } else {
      if (ch === '"') inString = true;
      else if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) return JSON.parse(raw.slice(braceStart, i + 1));
      }
    }
  }
  return null;
}

function applyMemberAckPayload(payload) {
  if (!payload || typeof payload !== 'object') return { ok: false, msg: 'Dữ liệu xác nhận không hợp lệ.' };
  const targetTrip = trips.find((t) => t.id === payload.tripId) || getActiveTrip();
  if (!targetTrip) return { ok: false, msg: 'Không tìm thấy chuyến đi tương ứng.' };

  let targetMem = targetTrip.members.find((m) => m.id === payload.memberId);
  if (!targetMem && payload.memberName) {
    const norm = removeVietnameseTones(payload.memberName).trim();
    targetMem = targetTrip.members.find((m) => removeVietnameseTones(m.name).trim() === norm);
  }
  if (!targetMem) return { ok: false, msg: `Không tìm thấy thành viên "${payload.memberName || payload.memberId}".` };
  if (targetMem.isHost) return { ok: false, msg: 'Không thể nạp xác nhận cho Chủ quản.' };

  const prev = {
    payerConfirmed: targetMem.payerConfirmed,
    payerConfirmedAt: targetMem.payerConfirmedAt,
    proofNote: targetMem.proofNote,
    proofImage: targetMem.proofImage,
    proofUploadedAt: targetMem.proofUploadedAt,
  };

  targetMem.payerConfirmed = true;
  targetMem.payerConfirmedAt = payload.submittedAt || timeNowShort();
  if (payload.note) targetMem.proofNote = String(payload.note).slice(0, 200);
  if (payload.proofImage && String(payload.proofImage).startsWith('data:image/')) {
    targetMem.proofImage = payload.proofImage;
    targetMem.proofUploadedAt = payload.submittedAt || timeNowShort();
  }

  if (!saveTrips(trips)) {
    Object.assign(targetMem, prev);
    return { ok: false, msg: 'Không lưu được vì bộ nhớ đầy. Hãy xóa bớt ảnh cũ trước!' };
  }

  activeTripId = targetTrip.id;
  setActiveTripId(activeTripId);
  renderAllIndex(false);
  return {
    ok: true,
    msg: `Đã nạp báo chuyển của "${targetMem.name}" (${targetTrip.name}) — chờ bạn kiểm tra & bấm Đã nhận.`,
  };
}

function handleImportAckText() {
  const input = $('memberAckInput');
  if (!input) return;
  const raw = input.value.trim();
  if (!raw) {
    showToast('Hãy dán mã PAWSBILL_ACK:... bạn bè gửi vào ô.');
    return;
  }
  try {
    const payload = extractAckJsonObject(raw);
    if (!payload) {
      showToast('Không đọc được mã xác nhận. Hãy copy trọn đoạn bắt đầu bằng PAWSBILL_ACK:');
      return;
    }
    const res = applyMemberAckPayload(payload);
    showToast(res.msg, res.ok ? 'success' : 'info');
    if (res.ok) input.value = '';
  } catch (e) {
    showToast('Đoạn mã xác nhận bị thiếu ký tự hoặc sai định dạng.');
  }
}

function handleImportAckFiles(e) {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let processed = 0;
  let succeeded = 0;
  let lastMsg = '';

  files.forEach((f) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const res = applyMemberAckPayload(parsed);
        if (res.ok) succeeded++;
        lastMsg = res.msg;
      } catch (err) {
        lastMsg = `File "${f.name}" không đúng định dạng biên lai PawsBill.`;
      }
      processed++;
      if (processed === files.length) {
        if (files.length === 1) showToast(lastMsg, succeeded ? 'success' : 'info');
        else showToast(`Đã nạp ${succeeded}/${files.length} file biên lai.`, succeeded ? 'success' : 'info');
      }
    };
    reader.onerror = () => {
      processed++;
      if (processed === files.length) {
        showToast(`Đã nạp ${succeeded}/${files.length} file biên lai.`, succeeded ? 'success' : 'info');
      }
    };
    reader.readAsText(f);
  });
  e.target.value = '';
}

/* ---------- COPY TÓM TẮT ZALO ---------- */
function handleCopyZaloMessage() {
  const trip = getActiveTrip();
  const c = calculateSettlement(trip);
  const bank = loadBank();
  const lines = [];
  lines.push(`🐾 CHỐT BILL: ${trip.name.toUpperCase()}`);
  lines.push(`👑 Chủ quản: ${getEffectiveHostName(trip)}`);
  if (trip.date) lines.push(`📅 Ngày: ${formatDateVN(trip.date)}`);
  lines.push(`💰 Tổng chi (${trip.expenses.length} khoản): ${formatVND(c.totalBill)}`);
  lines.push('');
  lines.push('Chi tiết khoản chi:');
  trip.expenses.forEach((exp, i) =>
    lines.push(`  ${i + 1}. ${exp.title}: ${formatVND(exp.amount)}${exp.note ? ' (' + exp.note + ')' : ''}`)
  );
  lines.push('');
  lines.push('Số tiền từng người:');
  c.rows.forEach((r) => {
    const m = r.member;
    if (m.isHost) lines.push(`  👑 ${m.name}: ${formatVND(r.totalShare)} (Chủ quản)`);
    else if (r.netDue < 0) lines.push(`  🎁 ${m.name}: Nhận lại ${formatVND(Math.abs(r.netDue))}`);
    else if (r.netDue === 0) lines.push(`  ✓ ${m.name}: 0đ`);
    else {
      const st = m.hostConfirmed ? '✅ Đã nhận' : m.payerConfirmed ? '⏳ Chờ duyệt' : 'Chưa chuyển';
      lines.push(`  • ${m.name}: ${formatVND(r.netDue)} — ${st}`);
    }
  });
  if (bank.accountNo || bank.customQrDataUrl) {
    lines.push('');
    lines.push('Thông tin chuyển khoản chung:');
    lines.push(`  ${getBankDisplayName(bank)} | STK: ${bank.accountNo || '(Quét mã QR gửi kèm)'}`);
    if (bank.accountName) lines.push(`  Chủ TK: ${bank.accountName}`);
    lines.push(`  Nội dung: ${buildTransferContent(bank, trip.name, 'TEN BAN')}`);
  }
  copyText(lines.join('\n'), 'Đã copy bản tin tóm tắt gửi Zalo!');
}

/* =========================================================
   TRÌNH XUẤT HÓA ĐƠN ONLINE TẬP THỂ ĐỘC LẬP
   ========================================================= */
function buildShareInvoiceHtml(trip, bank) {
  const calc = calculateSettlement(trip);
  const hostName = getEffectiveHostName(trip);
  const contentSample = buildTransferContent(bank, trip.name, 'TEN BAN');
  const qrSrc =
    bank.qrMode === 'fixed' && bank.customQrDataUrl
      ? bank.customQrDataUrl
      : buildSharedVietQrUrl(bank, contentSample) || bank.customQrDataUrl || '';

  const snapshot = {
    tripId: trip.id,
    name: trip.name,
    hostName,
    date: trip.date || '',
    note: trip.note || '',
    pet: trip.pet || 'cat',
    finalizedAt: trip.finalizedAt || timeNowShort(),
    exportedAt: timeNowShort(),
    roundUp1000: Boolean(trip.roundUp1000),
    bank: {
      bankName: getBankDisplayName(bank),
      accountNo: bank.accountNo || '',
      accountName: bank.accountName || '',
      template: bank.template || 'CHIA BILL {TRIP} - {NAME}',
      qrSrc,
    },
    expenses: (trip.expenses || []).map((e) => ({
      title: e.title,
      amount: e.amount,
      date: e.date || '',
      note: e.note || '',
      receiptImage: e.receiptImage || '',
      participantNames: (e.participantIds || [])
        .map((id) => (trip.members.find((m) => m.id === id) || {}).name)
        .filter(Boolean),
    })),
    members: calc.rows.map((r) => ({
      id: r.member.id,
      name: r.member.name,
      isHost: Boolean(r.member.isHost),
      totalShare: Math.round(r.totalShare),
      totalPrepaid: Math.round(r.totalPrepaid),
      netDue: r.netDue,
      note: r.member.note || '',
      payerConfirmed: Boolean(r.member.payerConfirmed),
      hostConfirmed: Boolean(r.member.hostConfirmed),
      payerConfirmedAt: r.member.payerConfirmedAt || '',
      hostConfirmedAt: r.member.hostConfirmedAt || '',
      proofNote: r.member.proofNote || '',
      proofImage: r.member.proofImage || '',
    })),
    totalBill: calc.totalBill,
  };

  const safeJson = JSON.stringify(snapshot).replace(/</g, '\\u003c').replace(/-->/g, '--\\u003e');
  const petSvgStr = getPetSvg(trip.pet || 'cat', 44);
  const titleSafe = escapeHtml(trip.name);

  const parts = [
    '<!DOCTYPE html>',
    '<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">',
    '<title>Hóa đơn nhóm: ' + titleSafe + '</title>',
    '<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Quicksand:wght@500;600;700&display=swap" rel="stylesheet">',
    '<style>',
    ':root{--bg:#faf7f5;--card:#fff;--soft:#f5efeb;--bd:#e8ddd7;--tx:#453531;--ts:#786660;--ac:#e06b83;--ok:#2d7a59;--okbg:#edf7f2;--okbd:#b8dfcb;--pd:#b5731a;--pdbg:#fff6e6;--pdbd:#f0d7a8}',
    '*{box-sizing:border-box;margin:0;padding:0}',
    'body{font-family:Quicksand,system-ui,sans-serif;background:var(--bg);color:var(--tx);padding:18px 14px 44px;line-height:1.5}',
    'h1,h2,h3,.btn,.kv{font-family:"Baloo 2",system-ui,sans-serif}',
    '.wrap{max-width:780px;margin:0 auto;display:flex;flex-direction:column;gap:14px}',
    '.card{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:16px 18px;box-shadow:0 3px 12px rgba(79,55,48,.05)}',
    '.top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
    '.pet{width:54px;height:54px;border-radius:14px;background:var(--soft);border:1px solid var(--bd);display:grid;place-items:center;flex-shrink:0}',
    '.ro{display:inline-block;font-size:.73rem;font-weight:700;padding:2px 9px;border-radius:999px;background:#fdf0f3;color:var(--ac);border:1px solid #f2ccd5;margin-top:3px}',
    '.meta{font-size:.84rem;color:var(--ts);font-weight:600;margin-top:2px}',
    '.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}',
    '.kpi{background:var(--soft);border:1px solid var(--bd);border-radius:12px;padding:10px 12px}',
    '.kpi.ok{background:var(--okbg);border-color:var(--okbd)}.kpi.pd{background:var(--pdbg);border-color:var(--pdbd)}',
    '.kl{font-size:.74rem;color:var(--ts);font-weight:700}.kv{font-size:1.18rem;font-weight:800}',
    '.kpi.ok .kv{color:var(--ok)}.kpi.pd .kv{color:var(--pd)}',
    '.bar{height:10px;background:#efe6e1;border-radius:999px;overflow:hidden;display:flex;margin-top:12px}',
    '.bc{background:#48a27b;height:100%;transition:width .25s}.bp{background:#e5b25d;height:100%;transition:width .25s}',
    '.barlbl{font-size:.76rem;color:var(--ts);font-weight:700;margin-top:5px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}',
    '.qrgrid{display:grid;grid-template-columns:200px 1fr;gap:14px;align-items:center}',
    '.qrbox{background:#fff;border:1px dashed #d9c8bf;border-radius:12px;padding:8px;text-align:center}',
    '.qrbox img{max-width:180px;max-height:180px;border-radius:8px;display:inline-block}',
    '.info div{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #f3ece8;font-size:.88rem}',
    '.info span{color:var(--ts)}',
    '.row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;margin-top:8px;flex-wrap:wrap}',
    '.row.ok{background:var(--okbg);border-color:var(--okbd)}.row.pd{background:var(--pdbg);border-color:var(--pdbd)}',
    '.pill{font-size:.74rem;font-weight:700;padding:2px 9px;border-radius:999px;background:var(--soft);color:var(--ts);border:1px solid var(--bd)}',
    '.pill.ok{background:var(--okbg);color:var(--ok);border-color:var(--okbd)}.pill.pd{background:var(--pdbg);color:var(--pd);border-color:var(--pdbd)}',
    '.amt{font-family:"Baloo 2",sans-serif;font-weight:800;font-size:1.1rem;color:var(--ac)}',
    '.row.ok .amt{color:var(--ok);text-decoration:line-through}',
    '.thumb{width:42px;height:42px;border-radius:8px;object-fit:cover;border:1px solid var(--bd);cursor:pointer}',
    '.exp{padding:8px 0;border-bottom:1px solid #f3ece8;font-size:.86rem;display:flex;justify-content:space-between;align-items:center;gap:10px}',
    '.fgrid{display:grid;gap:10px;margin-top:8px}',
    'label.fl{font-size:.82rem;font-weight:700;display:block;margin-bottom:3px}',
    '.inp{width:100%;padding:9px 11px;border:1px solid #d9c8bf;border-radius:10px;font-family:inherit;font-size:.9rem;font-weight:600;background:#fff}',
    '.btn{border:1px solid var(--bd);background:var(--soft);color:var(--tx);border-radius:10px;padding:8px 13px;font-weight:700;font-size:.86rem;cursor:pointer;display:inline-flex;align-items:center;gap:5px}',
    '.btn.p{background:var(--ac);border-color:var(--ac);color:#fff}',
    '.btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}',
    '.out{width:100%;min-height:70px;font-size:.76rem;font-family:monospace;padding:8px;border:1px solid var(--bd);border-radius:8px;background:#fcfaf9}',
    '.prev{max-width:150px;max-height:150px;border-radius:9px;border:1px solid var(--bd);margin-top:6px;display:none}',
    '.hint{font-size:.8rem;color:var(--ts);font-weight:600}',
    '.toast{position:fixed;bottom:16px;right:16px;background:var(--ok);color:#fff;padding:9px 14px;border-radius:10px;font-weight:700;font-size:.84rem;display:none;z-index:120}',
    '.modal{position:fixed;inset:0;background:rgba(50,40,36,.5);display:none;place-items:center;padding:14px;z-index:99}',
    '.modal img{max-width:94vw;max-height:86vh;border-radius:12px;background:#fff;padding:6px}',
    '@media(max-width:600px){.kpis{grid-template-columns:repeat(2,1fr)}.qrgrid{grid-template-columns:1fr;text-align:center}}',
    '</style></head><body><div class="wrap">',
    '<div class="card"><div class="top"><div class="pet">' + petSvgStr + '</div><div>',
    '<h1 id="tName"></h1><div class="meta" id="tMeta"></div>',
    '<span class="ro">🔒 Hóa đơn tập thể — Chế độ chỉ xem dành cho thành viên</span></div></div>',
    '<div class="kpis"><div class="kpi"><div class="kl">Tổng chi</div><div class="kv" id="kTot"></div></div>',
    '<div class="kpi ok"><div class="kl">Đã nhận (Chủ duyệt)</div><div class="kv" id="kOk"></div></div>',
    '<div class="kpi pd"><div class="kl">Chờ duyệt</div><div class="kv" id="kPd"></div></div>',
    '<div class="kpi"><div class="kl">Còn lại</div><div class="kv" id="kUn"></div></div></div>',
    '<div class="bar"><div class="bc" id="bOk"></div><div class="bp" id="bPd"></div></div>',
    '<div class="barlbl"><span id="bText"></span><span id="bSub"></span></div></div>',
    '<div class="card"><h2 style="font-size:1.1rem;margin-bottom:8px;">🏦 Quét chung 1 mã QR để chuyển khoản</h2>',
    '<div class="qrgrid"><div class="qrbox" id="qrWrap"></div><div><div class="info" id="bInfo"></div>',
    '<div class="btns" style="margin-top:10px;"><button class="btn" id="cpStk">Copy STK</button><button class="btn" id="cpMemo">Copy nội dung CK</button><button class="btn" id="cpAll">Copy full thông tin</button></div></div></div></div>',
    '<div class="card"><h2 style="font-size:1.1rem;margin-bottom:4px;">👥 Danh sách &amp; số tiền từng người</h2><div id="mList"></div></div>',
    '<div class="card"><h2 style="font-size:1.1rem;margin-bottom:4px;">💸 Gửi xác nhận chuyển khoản cho Chủ quản</h2>',
    '<p class="hint">Chọn đúng tên bạn, dán (Ctrl+V) hoặc chọn ảnh biên lai rồi gửi mã xác nhận hoặc file biên lai về Zalo cho chủ quản duyệt nhé.</p>',
    '<div class="fgrid">',
    '<div><label class="fl">Tên của bạn</label><select class="inp" id="selMem"></select></div>',
    '<div id="payHint" class="hint" style="background:var(--soft);padding:8px 10px;border-radius:9px;"></div>',
    '<div><label class="fl">Ghi chú (VD: chuyển từ MBBank, mã GD...)</label><input class="inp" id="ackNote" placeholder="Tùy chọn"></div>',
    '<div><label class="fl">Đính kèm ảnh biên lai chuyển khoản (chọn file hoặc nhấn Ctrl+V)</label><input type="file" id="ackImg" accept="image/*" class="inp"><img id="ackPrev" class="prev" alt="Ảnh biên lai xem trước"></div>',
    '<label style="display:flex;align-items:center;gap:7px;font-size:.86rem;font-weight:700;cursor:pointer;"><input type="checkbox" id="ackChk" style="width:17px;height:17px;"> Tôi xác nhận đã chuyển khoản đúng số tiền ở trên</label>',
    '<div class="btns"><button class="btn p" id="btnGenAck">📋 Copy mã xác nhận gửi Chủ quản</button><button class="btn" id="btnDlAck">⬇️ Tải file biên lai kèm ảnh (.json)</button></div>',
    '<textarea id="ackOut" class="out" readonly style="display:none"></textarea>',
    '</div></div>',
    '<div class="card"><h2 style="font-size:1.1rem;margin-bottom:4px;">🧾 Chi tiết các khoản chi đã cộng dồn</h2><div id="eList"></div></div>',
    '</div><div class="toast" id="toast"></div><div class="modal" id="imgModal"><img id="imgFull" alt="Phóng to biên lai"></div>',
    '<script id="pbData" type="application/json">' + safeJson + '<\/script>',
    '<script>',
    'var D=JSON.parse(document.getElementById("pbData").textContent);',
    'var LS_KEY="pb_local_ack_"+D.tripId;',
    'var localImgs={},imgMap={},localAcks={};try{localAcks=JSON.parse(localStorage.getItem(LS_KEY)||"{}")}catch(e){}',
    'function vnd(n){return Math.round(Number(n)||0).toLocaleString("vi-VN")+"đ"}',
    'function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\'/g,"&#39;")}',
    'function fmtDate(iso){if(!iso)return"";var p=String(iso).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:iso}',
    'function norm(s){return String(s||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toUpperCase().replace(/[^A-Z0-9 ]/g,"").replace(/\\s+/g," ").trim()}',
    'function makeMemo(name){return (D.bank.template||"CHIA BILL {TRIP} - {NAME}").replace(/\\{TRIP\\}/gi,norm(D.name)).replace(/\\{NAME\\}/gi,norm(name||"TEN BAN")).replace(/\\s+/g," ").trim().slice(0,50)}',
    'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";clearTimeout(window.__pbT);window.__pbT=setTimeout(function(){t.style.display="none"},2900)}',
    'function fbCopy(txt,msg){var a=document.createElement("textarea");a.value=txt;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");toast(msg)}catch(e){toast("Hãy bôi đen và copy thủ công nhé.")}a.remove()}',
    'function cp(txt,msg){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(txt).then(function(){toast(msg)}).catch(function(){fbCopy(txt,msg)})}else{fbCopy(txt,msg)}}',
    'document.getElementById("tName").textContent=D.name;',
    'document.getElementById("tMeta").textContent="👑 Chủ quản: "+D.hostName+(D.date?" • 📅 "+fmtDate(D.date):"")+" • Xuất lúc: "+D.exportedAt;',
    'var qrWrap=document.getElementById("qrWrap");if(D.bank.qrSrc){var qi=document.createElement("img");qi.src=D.bank.qrSrc;qi.alt="QR chung";qi.onerror=function(){qrWrap.innerHTML="<span class=\'hint\'>Không tải được ảnh VietQR (cần Internet). Bạn dùng STK bên cạnh nhé.</span>"};qrWrap.appendChild(qi)}else{qrWrap.innerHTML="<span class=\'hint\'>Chưa gắn ảnh QR</span>"}',
    'var payers=D.members.filter(function(m){return !m.isHost&&m.netDue>0});',
    'var sel=document.getElementById("selMem");',
    'sel.innerHTML=payers.length?payers.map(function(m){return "<option value=\'"+esc(m.id)+"\'>"+esc(m.name)+" ("+vnd(m.netDue)+")</option>"}).join(""):"<option value=\'\'>Không có khoản cần chuyển</option>";',
    'function getCurPayer(){return payers.find(function(x){return x.id===sel.value})||null}',
    'function updBankAndHint(){var m=getCurPayer();var memo=makeMemo(m?m.name:"TEN BAN");document.getElementById("bInfo").innerHTML="<div><span>Ngân hàng</span><strong>"+esc(D.bank.bankName)+"</strong></div><div><span>Số TK</span><strong>"+esc(D.bank.accountNo||"---")+"</strong></div><div><span>Chủ TK</span><strong>"+esc(D.bank.accountName||D.hostName)+"</strong></div><div><span>Nội dung CK</span><strong>"+esc(memo)+"</strong></div>";document.getElementById("payHint").textContent=m?("Số tiền cần chuyển: "+vnd(m.netDue)+" • Nội dung: "+memo):"Không có khoản cần thanh toán.";var pv=document.getElementById("ackPrev");var curImg=m?(localImgs[m.id]||(localAcks[m.id]&&localAcks[m.id].img)||""):"";if(curImg){pv.src=curImg;pv.style.display="block"}else{pv.removeAttribute("src");pv.style.display="none"}}',
    'document.getElementById("cpStk").onclick=function(){cp(D.bank.accountNo||"","Đã copy STK!")};',
    'document.getElementById("cpMemo").onclick=function(){var m=getCurPayer();cp(makeMemo(m?m.name:"TEN BAN"),"Đã copy nội dung CK!")};',
    'document.getElementById("cpAll").onclick=function(){var m=getCurPayer();var memo=makeMemo(m?m.name:"TEN BAN");cp(D.bank.bankName+" | STK: "+(D.bank.accountNo||"---")+" | Chủ TK: "+(D.bank.accountName||D.hostName)+" | Nội dung: "+memo,"Đã copy full thông tin CK!")};',
    'function renderList(){imgMap={};var okSum=0,pdSum=0,unSum=0,okCnt=0,pdCnt=0,dt=0,h="";D.members.forEach(function(m){var la=localAcks[m.id];var ok=m.hostConfirmed;var pd=!ok&&(m.payerConfirmed||Boolean(la));if(!m.isHost&&m.netDue>0){dt++;if(ok){okCnt++;okSum+=m.netDue}else if(pd){pdCnt++;pdSum+=m.netDue}else{unSum+=m.netDue}}var cls=ok?"ok":pd?"pd":"";var pill=m.isHost?"<span class=\'pill\'>👑 Chủ quản</span>":m.netDue<0?"<span class=\'pill ok\'>Nhận lại "+vnd(Math.abs(m.netDue))+"</span>":m.netDue===0?"<span class=\'pill\'>0đ</span>":ok?"<span class=\'pill ok\'>✅ Đã nhận</span>":pd?"<span class=\'pill pd\'>⏳ Chờ chủ duyệt</span>":"<span class=\'pill\'>Chưa chuyển</span>";var img=(la&&la.img)||localImgs[m.id]||m.proofImage||"";var th="";if(img){imgMap[m.id]=img;th="<img class=\'thumb\' data-mid=\'"+esc(m.id)+"\' src=\'"+img+"\' alt=\'bill\'>"}var amt=m.isHost?vnd(m.totalShare):m.netDue<=0?vnd(Math.abs(m.netDue)):vnd(m.netDue);var sub="Phần chia: "+vnd(m.totalShare)+(m.totalPrepaid>0?" • Trừ trước: -"+vnd(m.totalPrepaid):"")+(m.note?" • "+esc(m.note):"");if(!m.isHost&&la&&!ok)sub+=" • Bạn đã lưu báo chuyển lúc "+esc(la.ts);else if(!m.isHost&&m.payerConfirmedAt&&!ok)sub+=" • Báo chuyển: "+esc(m.payerConfirmedAt);if(!m.isHost&&m.hostConfirmedAt)sub+=" • Duyệt: "+esc(m.hostConfirmedAt);h+="<div class=\'row "+cls+"\'><div><div style=\'font-weight:700;display:flex;align-items:center;gap:6px;flex-wrap:wrap\'>"+esc(m.name)+" "+pill+"</div><div class=\'hint\'>"+sub+"</div></div><div style=\'display:flex;align-items:center;gap:9px\'>"+th+"<span class=\'amt\'>"+amt+"</span></div></div>"});document.getElementById("mList").innerHTML=h;document.getElementById("kTot").textContent=vnd(D.totalBill);document.getElementById("kOk").textContent=vnd(okSum);document.getElementById("kPd").textContent=vnd(pdSum);document.getElementById("kUn").textContent=vnd(unSum);var pOk=dt?Math.round(okCnt/dt*100):0;var pPd=dt?Math.round(pdCnt/dt*100):0;document.getElementById("bOk").style.width=pOk+"%";document.getElementById("bPd").style.width=Math.min(100-pOk,pPd)+"%";document.getElementById("bText").textContent=dt?(okCnt+"/"+dt+" đã nhận"+(pdCnt?" • "+pdCnt+" chờ duyệt":"")):"Chưa có khoản cần thu";document.getElementById("bSub").textContent=dt?("Hoàn tất "+pOk+"%"):"";document.querySelectorAll(".thumb[data-mid]").forEach(function(el){el.onclick=function(){var src=imgMap[el.getAttribute("data-mid")];if(!src)return;document.getElementById("imgFull").src=src;document.getElementById("imgModal").style.display="grid"}})}',
    'document.getElementById("imgModal").onclick=function(){this.style.display="none"};',
    'var eHtml="";D.expenses.forEach(function(e,i){var ei=e.receiptImage?"<img class=\'thumb\' data-ei=\'"+i+"\' src=\'"+e.receiptImage+"\' alt=\'bill\'>":"";eHtml+="<div class=\'exp\'><div><strong>"+(i+1)+". "+esc(e.title)+"</strong>"+(e.date?" <span class=\'hint\'>("+fmtDate(e.date)+")</span>":"")+"<div class=\'hint\'>Chia: "+esc(e.participantNames.join(", "))+(e.note?" • "+esc(e.note):"")+"</div></div><div style=\'display:flex;align-items:center;gap:8px\'>"+ei+"<strong style=\'white-space:nowrap\'>"+vnd(e.amount)+"</strong></div></div>"});',
    'document.getElementById("eList").innerHTML=eHtml||"<div class=\'hint\'>Chưa có khoản chi.</div>";',
    'document.querySelectorAll(".thumb[data-ei]").forEach(function(el){el.onclick=function(){var ex=D.expenses[parseInt(el.getAttribute("data-ei"),10)];if(!ex||!ex.receiptImage)return;document.getElementById("imgFull").src=ex.receiptImage;document.getElementById("imgModal").style.display="grid"}});',
    'sel.onchange=updBankAndHint;updBankAndHint();renderList();',
    'function loadAckImg(f){var m=getCurPayer();if(!f||!m)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var md=640,w=im.width,h=im.height;if(w>md||h>md){if(w>=h){h=Math.round(h*md/w);w=md}else{w=Math.round(w*md/h);h=md}}var cv=document.createElement("canvas");cv.width=w;cv.height=h;var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,w,h);cx.drawImage(im,0,0,w,h);var dataUrl=cv.toDataURL("image/jpeg",0.7);localImgs[m.id]=dataUrl;var pv=document.getElementById("ackPrev");pv.src=dataUrl;pv.style.display="block";renderList();toast("Đã gắn ảnh biên lai!")};im.src=r.result};r.readAsDataURL(f)}',
    'document.getElementById("ackImg").onchange=function(ev){loadAckImg(ev.target.files[0])};',
    'document.addEventListener("paste",function(ev){var cd=ev.clipboardData;if(!cd||!cd.items)return;for(var i=0;i<cd.items.length;i++){if(cd.items[i].kind==="file"&&cd.items[i].type.startsWith("image/")){ev.preventDefault();loadAckImg(cd.items[i].getAsFile());break}}});',
    'function makeObj(withImg){var m=getCurPayer();if(!m)return null;var d=new Date();var ts=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")+" "+String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0");var img=localImgs[m.id]||(localAcks[m.id]&&localAcks[m.id].img)||"";var o={tripId:D.tripId,memberId:m.id,memberName:m.name,amount:m.netDue,note:document.getElementById("ackNote").value.trim(),submittedAt:ts};if(withImg&&img)o.proofImage=img;localAcks[m.id]={ts:ts,img:img};try{localStorage.setItem(LS_KEY,JSON.stringify(localAcks))}catch(e){}renderList();return o}',
    'document.getElementById("btnGenAck").onclick=function(){if(!document.getElementById("ackChk").checked){toast("Hãy tick ô xác nhận đã chuyển khoản trước!");return}var o=makeObj(false);if(!o)return;var hasImg=Boolean(localImgs[o.memberId]);var txt="Mình ("+o.memberName+") đã chuyển "+vnd(o.amount)+" cho bill "+D.name+(o.note?" ("+o.note+")":"")+"\\nPAWSBILL_ACK:"+JSON.stringify(o);var out=document.getElementById("ackOut");out.value=txt;out.style.display="block";cp(txt,hasImg?"Đã copy mã! Nhớ gửi kèm ảnh biên lai (hoặc tải file .json) cho chủ quản nhé.":"Đã copy mã xác nhận — dán gửi Zalo cho chủ quản nhé!")};',
    'document.getElementById("btnDlAck").onclick=function(){if(!document.getElementById("ackChk").checked){toast("Hãy tick ô xác nhận đã chuyển khoản trước!");return}var o=makeObj(true);if(!o)return;var bl=new Blob([JSON.stringify(o)],{type:"application/json"});var url=URL.createObjectURL(bl);var a=document.createElement("a");a.href=url;a.download="bien-lai-"+o.memberName.replace(/\\s+/g,"-")+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1500);toast("Đã tải file biên lai kèm ảnh — gửi cho chủ quản nhé!")};',
    '<\/script></body></html>',
  ];
  return parts.join('\n');
}

function handleDownloadInvoiceHtml() {
  const trip = getActiveTrip();
  if (!trip.expenses.length) {
    showToast('Thêm ít nhất 1 khoản chi trước khi xuất hóa đơn nhé.');
    return;
  }
  const html = buildShareInvoiceHtml(trip, loadBank());
  triggerDownloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `hoa-don-${slugifyFile(trip.name)}.html`);
  showToast('Đã tải file Hóa Đơn Online gửi nhóm!', 'success');
}

function handleCopyInvoiceHtml() {
  const trip = getActiveTrip();
  if (!trip.expenses.length) {
    showToast('Thêm ít nhất 1 khoản chi trước khi copy nhé.');
    return;
  }
  copyText(buildShareInvoiceHtml(trip, loadBank()), 'Đã copy trọn bộ code HTML hóa đơn tập thể!');
}

function handlePreviewInvoice() {
  const trip = getActiveTrip();
  const html = buildShareInvoiceHtml(trip, loadBank());
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/* =========================================================
   QUÉT ẢNH CHUYỂN KHOẢN & ẢNH HÓA ĐƠN BẰNG OCR (Tesseract.js)
   ========================================================= */
let tesseractLoaderPromise = null;

function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (tesseractLoaderPromise) return tesseractLoaderPromise;
  tesseractLoaderPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.async = true;
    s.onload = () => resolve(window.Tesseract);
    s.onerror = () => {
      tesseractLoaderPromise = null;
      reject(new Error('Không tải được OCR. Hãy kiểm tra Internet!'));
    };
    document.head.appendChild(s);
  });
  return tesseractLoaderPromise;
}

function hasWholeWord(textNorm, tokenNorm) {
  if (!tokenNorm || tokenNorm.length < 2) return false;
  const escaped = tokenNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(textNorm);
}

function extractNumbersFromOcr(rawText) {
  const cleaned = rawText.replace(/(?<=\d)[oO](?=[\d.,\s])/g, '0').replace(/(?<=[\d.,])[oO]/g, '0');
  const matches = cleaned.match(/\d{1,3}(?:[.,\s]\d{3})+|\d{4,9}/g) || [];
  return Array.from(
    new Set(matches.map((m) => parseInt(m.replace(/[^\d]/g, ''), 10)).filter((n) => n >= 1000 && n <= 200000000))
  );
}

function extractBillTotalFromOcr(rawText) {
  const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const kwTotal = ['tong thanh toan', 'tong cong', 'thanh toan', 'tong tien', 'phai tra', 'can tra', 'grand total', 'total due', 'total amount', 'total'];
  const kwIgnore = ['tien mat', 'khach dua', 'tien thua', 'tra lai', 'change', 'giam gia', 'discount', 'sdt', 'phone', 'hotline', 'so dt', 'ma hd'];

  let best = 0;
  for (let i = 0; i < lines.length; i++) {
    const ln = removeVietnameseTones(lines[i]);
    if (kwTotal.some((k) => ln.includes(k)) && !kwIgnore.some((ig) => ln.includes(ig))) {
      const nums = extractNumbersFromOcr(lines[i] + ' ' + (lines[i + 1] || ''));
      if (nums.length) {
        const cand = Math.max(...nums);
        if (cand > best) best = cand;
      }
    }
  }
  if (best >= 1000) return best;

  const fallbackNums = [];
  lines.forEach((line) => {
    const ln = removeVietnameseTones(line);
    if (kwIgnore.some((ig) => ln.includes(ig))) return;
    extractNumbersFromOcr(line).forEach((n) => {
      if (n >= 1000 && n <= 50000000) fallbackNums.push(n);
    });
  });
  return fallbackNums.length ? Math.max(...fallbackNums) : 0;
}

async function runExpenseReceiptOcr() {
  if (!currentExpenseImage) {
    showToast('Bạn chưa gắn hoặc dán ảnh hóa đơn.');
    return;
  }
  const btn = $('btnOcrExpenseReceipt');
  if (btn) btn.disabled = true;
  setText('expReceiptOcrStatus', 'Đang tải bộ đọc hóa đơn tiếng Việt...');
  try {
    const Tesseract = await loadTesseract();
    const src = currentExpenseImageFile || currentExpenseImage;
    const res = await Tesseract.recognize(src, 'vie+eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          setText('expReceiptOcrStatus', `Đang đọc bill (${Math.round((m.progress || 0) * 100)}%)...`);
        }
      },
    });
    const text = (res && res.data && res.data.text) || '';
    const total = extractBillTotalFromOcr(text);
    if (total > 0) {
      setVal('expAmount', total);
      saveExpenseDraft();
      updateExpenseLivePreview();
      setText('expReceiptOcrStatus', `Đã tự điền tổng tiền: ${formatVND(total)} (bạn kiểm tra lại nếu ảnh mờ nhé).`);
      showToast(`Đã tự điền số tiền từ bill: ${formatVND(total)}`, 'success');
    } else {
      setText('expReceiptOcrStatus', 'Chưa nhận diện rõ tổng tiền — bạn nhập tay số tiền ở trên giúp mình nhé.');
    }
  } catch (err) {
    setText('expReceiptOcrStatus', err.message || 'Lỗi khi đọc ảnh bill.');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function matchMembersFromOcrText(rawText, trip) {
  const calc = calculateSettlement(trip);
  const textNorm = removeVietnameseTones(rawText).replace(/[^a-z0-9\s.,]/g, ' ');
  const nums = extractNumbersFromOcr(rawText);
  const detected = [];
  calc.rows.forEach((r) => {
    const m = r.member;
    if (m.isHost || r.netDue <= 0) return;
    const fullNorm = removeVietnameseTones(m.name).trim();
    const tokens = fullNorm.split(/\s+/).filter(Boolean);
    const given = tokens[tokens.length - 1] || '';
    let score = 0;
    const reasons = [];
    if (fullNorm.length >= 2 && hasWholeWord(textNorm, fullNorm)) {
      score += 65;
      reasons.push(`Khớp tên "${m.name}"`);
    } else if (given.length >= 2 && hasWholeWord(textNorm, given)) {
      score += 40;
      reasons.push(`Khớp tên gọi "${given}"`);
    }
    const hit = nums.find((n) => Math.abs(n - r.netDue) <= 1000 || Math.abs(n - Math.round(r.exactNetDue)) <= 1000);
    if (hit !== undefined) {
      score += 55;
      reasons.push(`Khớp số tiền ${formatVND(hit)}`);
    }
    if (score >= 40) {
      detected.push({
        memberId: m.id,
        name: m.name,
        netDue: r.netDue,
        score,
        alreadyMarked: Boolean(m.payerConfirmed || m.hostConfirmed),
        reason: reasons.join(' + '),
      });
    }
  });
  return detected.sort((a, b) => b.score - a.score);
}

function renderOcrMatchesList() {
  const list = $('ocrMatchesList');
  if (!list) return;
  const pending = lastOcrMatches.filter((x) => !x.alreadyMarked);
  toggleClass('btnConfirmAllOcr', 'hidden', !pending.length);
  if (!lastOcrMatches.length) {
    list.innerHTML = `<div class="ocr-match-card">Chưa tìm thấy tên/số tiền trùng khớp. Mở “Xem văn bản thô” để kiểm tra ảnh nhé.</div>`;
    return;
  }
  list.innerHTML = lastOcrMatches
    .map(
      (mt, idx) => `
      <div class="ocr-match-card">
        <div><strong>${escapeHtml(mt.name)} — ${formatVND(mt.netDue)}</strong><div class="settle-breakdown">${escapeHtml(mt.reason)}</div></div>
        ${mt.alreadyMarked ? '<span class="status-pill pending">Đã ghi nhận</span>' : `<button type="button" class="btn btn-soft btn-xs" onclick="markSingleOcrAsPending(${idx})">Đánh dấu Chờ duyệt</button>`}
      </div>`
    )
    .join('');
}

async function handleOcrFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f && f.type.startsWith('image/'));
  if (!files.length) return;
  const statusBox = $('ocrStatusBox');
  const bar = $('ocrProgressBar');
  const txt = $('ocrProgressText');
  const resArea = $('ocrResultsArea');
  const thumbs = $('ocrThumbsList');

  if (statusBox) statusBox.classList.remove('hidden');
  if (resArea) resArea.classList.add('hidden');
  if (bar) bar.style.width = '5%';
  if (txt) txt.textContent = 'Đang tải bộ đọc tiếng Việt...';
  if (thumbs) {
    thumbs.innerHTML = '';
    files.forEach((f) => {
      const img = document.createElement('img');
      img.className = 'ocr-thumb';
      const url = URL.createObjectURL(f);
      img.src = url;
      img.onload = () => URL.revokeObjectURL(url);
      thumbs.appendChild(img);
    });
  }

  try {
    const Tesseract = await loadTesseract();
    let combined = '';
    for (let i = 0; i < files.length; i++) {
      const r = await Tesseract.recognize(files[i], 'vie+eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            const p = Math.round(((i + (m.progress || 0)) / files.length) * 100);
            if (bar) bar.style.width = `${p}%`;
            if (txt) txt.textContent = `Đang quét ảnh ${i + 1}/${files.length} (${p}%)...`;
          }
        },
      });
      combined += `\n--- Ảnh ${i + 1} ---\n` + (r.data.text || '');
    }
    if (bar) bar.style.width = '100%';
    if (txt) txt.textContent = `Đã quét xong ${files.length} ảnh.`;
    lastOcrMatches = matchMembersFromOcrText(combined, getActiveTrip());
    setText('ocrRawTextBox', combined.trim() || '(Không đọc được chữ rõ)');
    if (resArea) resArea.classList.remove('hidden');
    renderOcrMatchesList();
  } catch (err) {
    if (bar) bar.style.width = '0%';
    if (txt) txt.textContent = err.message || 'Lỗi quét ảnh.';
  } finally {
    const fi = $('ocrFileInput');
    if (fi) fi.value = '';
  }
}

function markSingleOcrAsPending(idx) {
  const mt = lastOcrMatches[idx];
  if (!mt) return;
  const m = getActiveTrip().members.find((x) => x.id === mt.memberId);
  if (!m) return;
  m.payerConfirmed = true;
  m.payerConfirmedAt = timeNowShort();
  m.proofNote = `OCR: ${mt.reason}`;
  mt.alreadyMarked = true;
  saveTrips(trips);
  renderAllIndex(false);
  renderOcrMatchesList();
  showToast(`Đã ghi nhận "${m.name}" vào Chờ duyệt.`);
}

function markAllOcrAsPending() {
  const trip = getActiveTrip();
  let count = 0;
  lastOcrMatches.forEach((mt) => {
    if (mt.alreadyMarked) return;
    const m = trip.members.find((x) => x.id === mt.memberId);
    if (m) {
      m.payerConfirmed = true;
      m.payerConfirmedAt = timeNowShort();
      m.proofNote = `OCR: ${mt.reason}`;
      mt.alreadyMarked = true;
      count++;
    }
  });
  saveTrips(trips);
  renderAllIndex(false);
  renderOcrMatchesList();
  if (count) showToast(`Đã đưa ${count} bạn vào Chờ duyệt để bạn kiểm tra.`, 'success');
}

/* =========================================================
   TRANG LỊCH SỬ: history.html
   ========================================================= */
let historyFilter = 'all';

function isHistoryPage() {
  const p = (document.body && document.body.dataset && document.body.dataset.page) || '';
  return p === 'history' || (!$('expenseForm') && Boolean($('historyGrid')));
}

function initHistoryPage() {
  injectEnhancementStyles();
  trips = loadTrips();
  setHtml('historyMascot', getPetSvg('bunny', 48));
  on('btnNewTripFromHistory', 'click', () => openTripModal(null));
  on('btnCloseTripModal', 'click', () => closeModal('tripModal'));
  on('tripForm', 'submit', handleSaveTripForm);
  const tm = $('tripModal');
  if (tm) {
    tm.addEventListener('click', (e) => {
      if (e.target.id === 'tripModal') closeModal('tripModal');
    });
  }

  on('historySearchInput', 'input', renderHistoryGrid);
  document.querySelectorAll('#historyFilterBtns .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      historyFilter = btn.dataset.filter;
      document.querySelectorAll('#historyFilterBtns .pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderHistoryGrid();
    });
  });

  on('btnExportAllBackup', 'click', () => {
    const data = { host: loadHost(), trips: loadTrips(), bank: loadBank(), exportedAt: new Date().toISOString() };
    triggerDownloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `pawsbill-backup-${todayISO()}.json`);
    showToast('Đã xuất file sao lưu JSON.', 'success');
  });

  on('btnImportBackup', 'click', () => {
    const fi = $('importFileInput');
    if (fi) fi.click();
  });
  on('importFileInput', 'change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(r.result);
        if (parsed.host) saveHost(parsed.host);
        if (Array.isArray(parsed.trips) && parsed.trips.length) {
          trips = parsed.trips.map(ensureHostOnTrip);
          saveTrips(trips);
          getActiveTripId(trips);
        }
        if (parsed.bank) saveBank(parsed.bank);
        renderHistoryGrid();
        showToast('Đã khôi phục dữ liệu thành công!', 'success');
      } catch (err) {
        showToast('File sao lưu không hợp lệ.');
      } finally {
        e.target.value = '';
      }
    };
    r.readAsText(f);
  });

  on('btnLoadDemoFromHistory', 'click', () => {
    const s = createSampleTrips().map((x) => ({ ...x, id: uid('trip') }));
    trips = [...s, ...trips];
    saveTrips(trips);
    renderHistoryGrid();
    showToast('Đã nạp dữ liệu mẫu.', 'success');
  });

  on('btnFreshStartHistory', 'click', () => {
    if (!confirm('Xóa toàn bộ lịch sử và bắt đầu lại bằng 1 bill trống?')) return;
    const fresh = createBlankTrip();
    trips = [fresh];
    saveTrips(trips);
    setActiveTripId(fresh.id);
    localStorage.removeItem(STORAGE_DRAFTS);
    renderHistoryGrid();
    showToast('Đã làm mới toàn bộ.', 'success');
  });

  renderHistoryGrid();
}

function renderHistoryGrid() {
  const q = removeVietnameseTones(getVal('historySearchInput').trim());
  let totalMoney = 0;
  let activeCount = 0;
  let doneCount = 0;
  trips.forEach((t) => {
    totalMoney += calculateSettlement(t).totalBill;
    if (t.status === 'completed') doneCount++;
    else activeCount++;
  });
  setText('historyStatsTotalTrips', trips.length);
  setText('historyStatsActive', activeCount);
  setText('historyStatsDone', doneCount);
  setText('historyStatsTotalMoney', formatVND(totalMoney));

  const filtered = trips.filter((t) => {
    if (historyFilter === 'active' && t.status === 'completed') return false;
    if (historyFilter === 'completed' && t.status !== 'completed') return false;
    if (!q) return true;
    const hay = removeVietnameseTones([t.name, getEffectiveHostName(t), t.note, ...(t.members || []).map((m) => m.name)].join(' '));
    return hay.includes(q);
  });

  const grid = $('historyGrid');
  const empty = $('historyEmpty');
  if (!grid) return;
  if (!filtered.length) {
    grid.innerHTML = '';
    if (empty) empty.classList.remove('hidden');
    return;
  }
  if (empty) empty.classList.add('hidden');

  grid.innerHTML = filtered
    .map((t) => {
      const c = calculateSettlement(t);
      const pOk = c.debtorsCount > 0 ? Math.round((c.confirmedCount / c.debtorsCount) * 100) : 0;
      const pPd = c.debtorsCount > 0 ? Math.round((c.pendingCount / c.debtorsCount) * 100) : 0;
      const isDone = t.status === 'completed';
      return `
      <div class="history-card ${isDone ? 'done' : ''}">
        <div class="history-card-top">
          <div class="trip-pet-badge" style="width:46px;height:46px;">${getPetSvg(t.pet, 34)}</div>
          <div>
            <h3 style="font-size:1.08rem;">${escapeHtml(t.name)}</h3>
            <span class="status-pill ${isDone ? 'confirmed' : ''}">${isDone ? '✅ Hoàn thành' : 'Đang thu tiền'}</span>
          </div>
        </div>
        <div class="history-stats">
          <div>👑 Chủ quản: <strong>${escapeHtml(getEffectiveHostName(t))}</strong></div>
          <div>📅 ${t.date ? formatDateVN(t.date) : 'Chưa đặt'} • 👥 ${t.members.length} người</div>
          <div>💰 Tổng: <strong>${formatVND(c.totalBill)}</strong> (${t.expenses.length} khoản)</div>
          <div>✅ Đã nhận: <strong>${formatVND(c.confirmedMoney)}</strong> • ⏳ Chờ duyệt: <strong>${formatVND(c.pendingMoney)}</strong></div>
        </div>
        <div class="progress-track" style="height:9px;">
          <div class="progress-fill confirmed" style="width:${pOk}%"></div>
          <div class="progress-fill pending" style="width:${Math.min(100 - pOk, pPd)}%"></div>
        </div>
        <div class="history-card-actions">
          <button type="button" class="btn btn-primary btn-xs" onclick="openTripFromHistory('${t.id}')">Mở bill</button>
          <button type="button" class="btn btn-soft btn-xs" onclick="duplicateTrip('${t.id}')">Nhân bản nhóm</button>
          <button type="button" class="btn btn-soft btn-xs" onclick="toggleTripStatusHistory('${t.id}')">${isDone ? 'Mở lại' : 'Hoàn thành'}</button>
          <button type="button" class="btn btn-danger-soft btn-xs" onclick="deleteTripHistory('${t.id}')">Xóa</button>
        </div>
      </div>`;
    })
    .join('');
}

function openTripFromHistory(id) {
  setActiveTripId(id);
  window.location.href = 'index.html';
}

function duplicateTrip(id) {
  const src = trips.find((t) => t.id === id);
  if (!src) return;
  const copy = ensureHostOnTrip({
    id: uid('trip'),
    name: `${src.name} (Lần mới)`,
    hostName: getEffectiveHostName(src),
    date: todayISO(),
    pet: src.pet,
    note: 'Nhân bản nhóm cũ',
    status: 'active',
    roundUp1000: src.roundUp1000,
    finalizedAt: null,
    members: src.members.map((m) => ({
      id: uid('mem'),
      name: m.name,
      isHost: m.isHost,
      extraPrepaid: 0,
      note: '',
    })),
    expenses: [],
  });
  trips.unshift(copy);
  saveTrips(trips);
  setActiveTripId(copy.id);
  renderHistoryGrid();
  showToast('Đã nhân bản nhóm sang chuyến mới!', 'success');
}

function toggleTripStatusHistory(id) {
  const t = trips.find((x) => x.id === id);
  if (!t) return;
  t.status = t.status === 'completed' ? 'active' : 'completed';
  saveTrips(trips);
  renderHistoryGrid();
}

function deleteTripHistory(id) {
  if (trips.length <= 1) {
    showToast('Phải giữ lại ít nhất 1 chuyến đi.');
    return;
  }
  const t = trips.find((x) => x.id === id);
  if (!t || !confirm(`Xóa vĩnh viễn "${t.name}"?`)) return;
  trips = trips.filter((x) => x.id !== id);
  saveTrips(trips);
  getActiveTripId(trips);
  renderHistoryGrid();
}

/* ---------- KHỞI ĐỘNG AN TOÀN ---------- */
document.addEventListener('DOMContentLoaded', () => {
  try {
    setupBrandLogo();
    if (isHistoryPage()) initHistoryPage();
    else initIndexPage();
  } catch (err) {
    console.error('Lỗi khởi động PawsBill:', err);
    showToast('Lỗi chạy app.js: ' + err.message);
  }
});