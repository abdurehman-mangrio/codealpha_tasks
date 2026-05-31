/* ── State ──────────────────────────────────────────────── */
let current  = '0';   // number currently on screen
let previous = '';    // left-hand operand
let operator = null;  // pending operator
let fresh    = false; // next digit replaces current

const dispEl = document.getElementById('display');
const exprEl = document.getElementById('expr');

/* ── Formatting ─────────────────────────────────────────── */
function format(n) {
  const num = parseFloat(n);
  if (isNaN(num)) return 'Error';

  const abs = Math.abs(num);
  if (abs !== 0 && (abs >= 1e12 || (abs < 1e-6 && abs > 0))) {
    return num.toExponential(4);
  }

  // toPrecision removes float noise (0.1+0.2 → 0.3)
  const result = parseFloat(num.toPrecision(12)).toString();
  return result.length > 14
    ? parseFloat(num.toFixed(8)).toString()
    : result;
}

/* ── Display update ─────────────────────────────────────── */
function updateDisplay() {
  const text = format(current);
  dispEl.textContent = text;

  // Responsive font size
  const len = text.replace('-', '').length;
  dispEl.classList.toggle('small',  len > 10);
  dispEl.classList.toggle('xsmall', len > 14);
}

/* ── Input a digit or decimal ───────────────────────────── */
function inputDigit(val) {
  if (fresh) {
    current = val === '.' ? '0.' : val;
    fresh = false;
  } else if (val === '.' && current.includes('.')) {
    return; // ignore duplicate dot
  } else if (current === '0' && val !== '.') {
    current = val;
  } else {
    const maxLen = 12;
    if (current.replace('-', '').replace('.', '').length < maxLen) {
      current += val;
    }
  }
  updateDisplay();
}

/* ── Set operator ───────────────────────────────────────── */
function setOperator(op) {
  if (operator && !fresh) calculate(); // chain: 3 + 4 × …
  previous = current;
  operator = op;
  fresh    = true;
  exprEl.textContent = format(previous) + ' ' + op;
}

/* ── Evaluate ───────────────────────────────────────────── */
function calculate() {
  if (!operator || !previous) return;

  const a = parseFloat(previous);
  const b = parseFloat(current);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '−': result = a - b; break;
    case '×': result = a * b; break;
    case '÷':
      result = b === 0 ? 'Error' : a / b;
      break;
    default: return;
  }

  exprEl.textContent = format(previous) + ' ' + operator + ' ' + format(current) + ' =';
  current  = result === 'Error' ? 'Error' : format(result);
  operator = null;
  previous = '';
  fresh    = true;
  updateDisplay();
}

/* ── AC ─────────────────────────────────────────────────── */
function clearAll() {
  current  = '0';
  previous = '';
  operator = null;
  fresh    = false;
  exprEl.textContent = '';
  updateDisplay();
}

/* ── Toggle sign ────────────────────────────────────────── */
function toggleSign() {
  if (current === '0' || current === 'Error') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay();
}

/* ── Percent ────────────────────────────────────────────── */
function percent() {
  if (current === 'Error') return;
  current = format(parseFloat(current) / 100);
  updateDisplay();
}

/* ── Backspace ──────────────────────────────────────────── */
function backspace() {
  if (fresh || current === 'Error') return;
  if (current.length === 1 || (current.length === 2 && current[0] === '-')) {
    current = '0';
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

/* ── Button click handler ───────────────────────────────── */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const val    = btn.dataset.val;

    switch (action) {
      case 'num':     inputDigit(val);   break;
      case 'dot':     inputDigit('.');   break;
      case 'op':      setOperator(val);  break;
      case 'equals':  calculate();       break;
      case 'clear':   clearAll();        break;
      case 'sign':    toggleSign();      break;
      case 'percent': percent();         break;
    }
  });
});

/* ── Keyboard support ───────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') { inputDigit(e.key); return; }

  switch (e.key) {
    case '.':
    case ',':        inputDigit('.'); break;
    case '+':        setOperator('+'); break;
    case '-':        setOperator('−'); break;
    case '*':        setOperator('×'); break;
    case '/':        e.preventDefault(); setOperator('÷'); break;
    case '%':        percent(); break;
    case 'Enter':
    case '=':        calculate(); break;
    case 'Escape':   clearAll(); break;
    case 'Backspace': backspace(); break;
  }
});
