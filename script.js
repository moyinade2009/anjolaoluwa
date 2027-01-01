(() => {
  const resultEl = document.getElementById('result');
  const exprEl = document.getElementById('expression');
  const SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  const MAX_DIGITS = 15;

  const state = { current: '0', prev: null, op: null, fresh: false, error: false };

  const fmt = (n) => String(parseFloat(Number(n).toPrecision(12)));

  function compute(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? null : a / b;
    }
  }

  function setError(msg) {
    Object.assign(state, { current: msg, prev: null, op: null, fresh: true, error: true });
  }

  function reset() {
    Object.assign(state, { current: '0', prev: null, op: null, fresh: false, error: false });
  }

  function digit(d) {
    if (state.fresh || state.current === '0') {
      state.current = d;
      state.fresh = false;
    } else if (state.current.replace(/[-.]/g, '').length < MAX_DIGITS) {
      state.current += d;
    }
  }

  function dot() {
    if (state.fresh) { state.current = '0.'; state.fresh = false; return; }
    if (!state.current.includes('.')) state.current += '.';
  }

  function operator(o) {
    if (state.op && !state.fresh) {
      const r = compute(state.prev, parseFloat(state.current), state.op);
      if (r === null) return setError('Cannot divide by zero');
      state.prev = r;
      state.current = fmt(r);
    } else if (!state.op) {
      state.prev = parseFloat(state.current);
    }
    state.op = o;
    state.fresh = true;
  }

  function equals() {
    if (!state.op) return;
    const b = parseFloat(state.current);
    const r = compute(state.prev, b, state.op);
    if (r === null) return setError('Cannot divide by zero');
    exprEl.textContent = `${fmt(state.prev)} ${SYMBOLS[state.op]} ${fmt(b)} =`;
    state.current = fmt(r);
    state.prev = null;
    state.op = null;
    state.fresh = true;
    state.keepExpr = true;
  }

  function percent() {
    const v = parseFloat(state.current);
    const r = state.op && state.prev !== null ? (state.prev * v) / 100 : v / 100;
    state.current = fmt(r);
    state.fresh = false;
  }

  function sign() {
    if (state.current === '0') return;
    state.current = state.current.startsWith('-') ? state.current.slice(1) : '-' + state.current;
  }

  function back() {
    if (state.fresh) return;
    state.current = state.current.slice(0, -1);
    if (state.current === '' || state.current === '-') state.current = '0';
  }

  function render() {
    resultEl.textContent = state.current;
    const len = state.current.length;
    resultEl.className = 'result' + (state.error ? ' error' : len > 14 ? ' xlong' : len > 9 ? ' long' : '');
    if (state.keepExpr) {
      state.keepExpr = false;
    } else {
      exprEl.textContent = state.op ? `${fmt(state.prev)} ${SYMBOLS[state.op]}` : '';
    }
    document.querySelectorAll('.op').forEach((b) =>
      b.classList.toggle('active', state.fresh && b.dataset.op === state.op)
    );
  }

  function handle(kind, value) {
    if (state.error) reset();
    if (kind === 'digit') digit(value);
    else if (kind === 'op') operator(value);
    else if (kind === 'action') {
      ({ dot, equals, percent, sign, back, clear: reset })[value]();
    }
    render();
  }

  document.querySelector('.keys').addEventListener('click', (e) => {
    const btn = e.target.closest('.key');
    if (!btn) return;
    if (btn.dataset.digit) handle('digit', btn.dataset.digit);
    else if (btn.dataset.op) handle('op', btn.dataset.op);
    else if (btn.dataset.action) handle('action', btn.dataset.action);
  });

  const KEY_MAP = {
    '.': ['action', 'dot'], ',': ['action', 'dot'],
    '=': ['action', 'equals'], Enter: ['action', 'equals'],
    '%': ['action', 'percent'],
    Backspace: ['action', 'back'], Escape: ['action', 'clear'], c: ['action', 'clear'],
    '+': ['op', '+'], '-': ['op', '-'], '*': ['op', '*'], x: ['op', '*'], '/': ['op', '/'],
  };

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const entry = /^\d$/.test(e.key) ? ['digit', e.key] : KEY_MAP[e.key];
    if (!entry) return;
    e.preventDefault();
    handle(...entry);
    const sel = entry[0] === 'digit' ? `[data-digit="${entry[1]}"]`
      : entry[0] === 'op' ? `[data-op="${entry[1]}"]` : `[data-action="${entry[1]}"]`;
    const btn = document.querySelector(sel);
    if (btn) {
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 90);
    }
  });

  render();
})();