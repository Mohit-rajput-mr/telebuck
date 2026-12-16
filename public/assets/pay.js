/* Telebuck demo payment gateway — TEST MODE ONLY. No data leaves the browser; nothing is charged.
   window.TBPay.open({ amount: '₹1,250', merchant, item, currency: 'INR', method, onSuccess(info) }) */
(() => {
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const txnId = p => p + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 6).toUpperCase();
  const brand = n => /^3[47]/.test(n) ? 'AMEX' : /^5[1-5]|^2[2-7]/.test(n) ? 'MASTERCARD' : /^4/.test(n) ? 'VISA' : /^(60|65|81|82|508)/.test(n) ? 'RUPAY' : '';
  const luhn = n => { let s = 0, d = false; for (let i = n.length - 1; i >= 0; i--) { let x = +n[i]; if (d) { x *= 2; if (x > 9) x -= 9; } s += x; d = !d; } return s % 10 === 0; };

  /* demo QR (not scannable): deterministic pattern with finder squares */
  function qr(seed) {
    const N = 29; let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    let r = ''; const fin = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#000"/>`;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if ((x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9)) continue;
      if (x > 9 && x < 19 && y > 11 && y < 17) continue;
      if (rnd() > .52) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    return `<svg viewBox="-2 -2 ${N + 4} ${N + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><g fill="#000">${r}</g>${fin(0, 0)}${fin(N - 7, 0)}${fin(0, N - 7)}<rect x="10" y="12" width="9" height="5" fill="#fff"/><text x="14.5" y="15.7" font-size="3.4" text-anchor="middle" font-family="sans-serif" font-weight="700" fill="#000">PAY</text></svg>`;
  }

  const INR = c => c === 'INR';
  const METHODS = c => INR(c)
    ? [['upi', 'UPI', 'GPay · PhonePe · Paytm · BHIM'], ['card', 'Cards', 'Visa · Mastercard · RuPay · Amex'], ['wallet', 'Wallets', 'Paytm · PhonePe · Amazon Pay · PayPal'], ['bank', 'Net banking', 'All major banks'], ['later', 'Pay later', 'Cash / pay at venue']]
    : [['card', 'Card', 'Visa · Mastercard · Amex'], ['wallet', 'Wallets', 'PayPal · Apple Pay · Google Pay'], ['upi', 'UPI / QR', 'Scan with any UPI app'], ['bank', 'Bank transfer', 'Online banking'], ['later', 'Pay later', 'Cash / pay at venue']];
  const BANKS = c => INR(c) ? ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra', 'Yes Bank', 'Bank of Baroda', 'IDFC First'] : ['Chase', 'Bank of America', 'Barclays', 'HSBC', 'Lloyds', 'Santander', 'Citi', 'Wells Fargo'];
  const WALLETS = c => INR(c) ? [['Paytm', '#00baf2'], ['PhonePe', '#5f259f'], ['Amazon Pay', '#ff9900'], ['Mobikwik', '#1d4ed8'], ['PayPal', '#003087'], ['Google Pay', '#1a73e8']] : [['PayPal', '#003087'], ['Apple Pay', '#111'], ['Google Pay', '#1a73e8'], ['Amazon Pay', '#ff9900'], ['Klarna', '#ffb3c7'], ['Venmo', '#008cff']];
  const UPIAPPS = [['Google Pay', '#1a73e8'], ['PhonePe', '#5f259f'], ['Paytm', '#00baf2'], ['BHIM', '#f47920']];

  function open(o) {
    const cur = o.currency || 'USD'; let m = o.method && METHODS(cur).some(x => x[0] === o.method) ? o.method : METHODS(cur)[0][0];
    const root = document.createElement('div'); root.className = 'tp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.innerHTML = `<div class="tp-bg" data-x></div><div class="tp-box">
      <aside class="tp-sum"><div class="tp-mer"><i>${esc((o.merchant || 'M')[0])}</i><div><b>${esc(o.merchant || 'Merchant')}</b><small>Secure checkout</small></div></div>
        <div class="tp-amt"><small>Amount to pay</small><b>${esc(o.amount)}</b>${o.item ? `<span>${esc(o.item)}</span>` : ''}</div>
        <div class="tp-test"><b>TEST MODE</b> This is a demo gateway. No real money moves — please don’t enter real card details.</div>
        <div class="tp-sec">🔒 256-bit TLS · PCI-DSS style flow · 3-D Secure</div></aside>
      <section class="tp-main"><header><b>Choose a payment method</b><button class="tp-x" data-x aria-label="Close">✕</button></header>
        <nav class="tp-tabs">${METHODS(cur).map(([k, t, s]) => `<button data-m="${k}" class="${k === m ? 'on' : ''}"><b>${t}</b><small>${s}</small></button>`).join('')}</nav>
        <div class="tp-body"></div></section></div>`;
    document.body.append(root); document.documentElement.classList.add('tp-lock');
    requestAnimationFrame(() => root.classList.add('in'));
    const body = $('.tp-body', root);
    const close = () => { root.classList.remove('in'); document.documentElement.classList.remove('tp-lock'); setTimeout(() => root.remove(), 300); clearInterval(timer); };
    let timer = 0;
    const payBtn = (label = 'Pay ' + o.amount) => `<button class="tp-pay" data-go>${esc(label)}</button>`;

    const views = {
      card: () => `<div class="tp-card" data-cv><div class="tp-cf"><span class="tp-chip"></span><b data-br></b><div class="tp-cn" data-cn>•••• •••• •••• ••••</div><div class="tp-cr"><span data-ch>CARD HOLDER</span><span data-ce>MM/YY</span></div></div><div class="tp-cb"><i></i><span data-cc>•••</span></div></div>
        <div class="tp-f"><label class="w">Card number<input inputmode="numeric" autocomplete="off" data-n placeholder="4242 4242 4242 4242" maxlength="23"></label>
        <label class="w">Name on card<input autocomplete="off" data-h placeholder="Jane Doe"></label>
        <label>Expiry<input inputmode="numeric" autocomplete="off" data-e placeholder="MM/YY" maxlength="5"></label><label>CVC<input inputmode="numeric" autocomplete="off" data-c placeholder="123" maxlength="4"></label></div>
        <div class="tp-tc">Test cards: <button data-tc="4242424242424242">Visa 4242</button><button data-tc="5555555555554444">Mastercard 4444</button>${INR(cur) ? '<button data-tc="6521000000000004">RuPay 0004</button>' : '<button data-tc="378282246310005">Amex 0005</button>'}</div>
        <label class="tp-save"><input type="checkbox" checked> Save card securely for next time (tokenised)</label><p class="tp-err" data-err></p>${payBtn()}`,
      upi: () => `<div class="tp-upi"><div class="tp-qr"><div data-qr>${qr(o.amount + o.merchant)}</div><small>Scan with any UPI app</small><b data-t>05:00</b><button class="tp-ghost" data-scan>Simulate scan & pay</button></div>
        <div class="tp-uo"><b>Pay with a UPI app</b><div class="tp-apps">${UPIAPPS.map(([n, c]) => `<button data-app="${n}" style="--b:${c}"><i>${n[0]}</i>${n}</button>`).join('')}</div>
        <div class="tp-or"><span>or enter UPI ID</span></div><div class="tp-f"><label class="w">UPI ID<input data-vpa placeholder="yourname@okhdfc" autocomplete="off"></label></div><p class="tp-err" data-err></p><button class="tp-pay" data-vpago>Verify & pay ${esc(o.amount)}</button></div></div>`,
      wallet: () => `<div class="tp-grid">${WALLETS(cur).map(([n, c]) => `<button class="tp-w" data-w="${n}" style="--b:${c}"><i>${n[0]}</i><b>${n}</b><small>Linked · instant</small></button>`).join('')}</div><p class="tp-note">You’ll approve the payment in a ${'pop-up'} from the wallet provider (simulated).</p>`,
      bank: () => `<div class="tp-grid b">${BANKS(cur).map(n => `<button class="tp-w" data-bk="${n}"><i>${n[0]}</i><b>${n}</b></button>`).join('')}</div><p class="tp-note">You’ll be redirected to your bank’s secure login (simulated).</p>`,
      later: () => `<div class="tp-later"><b>Pay at the venue / on delivery</b><p>Reserve now and pay with cash, card or UPI when you arrive. A confirmation is sent instantly.</p>${payBtn('Confirm — pay later')}</div>`,
    };

    const draw = () => { $$('.tp-tabs button', root).forEach(b => b.classList.toggle('on', b.dataset.m === m)); body.innerHTML = views[m](); clearInterval(timer); wire(); };
    const wire = () => {
      if (m === 'card') {
        const n = $('[data-n]', body), h = $('[data-h]', body), e = $('[data-e]', body), c = $('[data-c]', body), cv = $('[data-cv]', body);
        const up = () => { const d = n.value.replace(/\D/g, ''); $('[data-cn]', body).textContent = (d + '•'.repeat(Math.max(0, 16 - d.length))).replace(/(.{4})/g, '$1 ').trim(); $('[data-br]', body).textContent = brand(d); $('[data-ch]', body).textContent = h.value.toUpperCase() || 'CARD HOLDER'; $('[data-ce]', body).textContent = e.value || 'MM/YY'; $('[data-cc]', body).textContent = c.value ? '•'.repeat(c.value.length) : '•••'; };
        n.oninput = () => { n.value = n.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 '); up(); };
        e.oninput = () => { let v = e.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); e.value = v; up(); };
        c.oninput = () => { c.value = c.value.replace(/\D/g, ''); up(); }; h.oninput = up;
        c.onfocus = () => cv.classList.add('flip'); c.onblur = () => cv.classList.remove('flip');
        $$('[data-tc]', body).forEach(b => b.onclick = () => { n.value = b.dataset.tc.replace(/(\d{4})(?=\d)/g, '$1 '); h.value = h.value || 'Demo User'; e.value = '12/' + String(new Date().getFullYear() + 3).slice(2); c.value = b.dataset.tc.length === 15 ? '1234' : '123'; up(); });
        $('[data-go]', body).onclick = () => { const d = n.value.replace(/\D/g, ''), [mm, yy] = e.value.split('/'); const err = d.length < 13 || !luhn(d) ? 'Card number looks invalid — try a test card below.' : !h.value.trim() ? 'Enter the name on the card.' : !(+mm >= 1 && +mm <= 12 && yy && yy.length === 2) ? 'Expiry must be MM/YY.' : c.value.length < 3 ? 'Enter the 3–4 digit CVC.' : '';
          $('[data-err]', body).textContent = err; if (!err) otp(`${brand(d) || 'Card'} •••• ${d.slice(-4)}`); };
      }
      if (m === 'upi') {
        let s = 300; const t = $('[data-t]', body); timer = setInterval(() => { s--; t.textContent = `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (s <= 0) { clearInterval(timer); t.textContent = 'QR expired'; } }, 1000);
        $('[data-scan]', body).onclick = () => process('UPI QR', ['QR scanned on phone', 'Waiting for UPI PIN', 'Bank debit confirmed']);
        $$('[data-app]', body).forEach(b => b.onclick = () => process(`UPI · ${b.dataset.app}`, [`Opening ${b.dataset.app}`, 'Approve request in app', 'Bank debit confirmed']));
        $('[data-vpago]', body).onclick = () => { const v = $('[data-vpa]', body).value.trim(); if (!/^[\w.-]{2,}@[a-z]{2,}$/i.test(v)) { $('[data-err]', body).textContent = 'Enter a valid UPI ID, e.g. name@okaxis'; return; }
          process(`UPI · ${v}`, [`Verified ${v.split('@')[0]} ✓`, 'Collect request sent — approve in your UPI app', 'Bank debit confirmed']); };
      }
      if (m === 'wallet') $$('[data-w]', body).forEach(b => b.onclick = () => popup(b.dataset.w, b.style.getPropertyValue('--b')));
      if (m === 'bank') $$('[data-bk]', body).forEach(b => b.onclick = () => popup(b.dataset.bk, '#0f3d6e', true));
      if (m === 'later') $('[data-go]', body).onclick = () => done('Pay later', 'reserved');
    };

    /* 3-D Secure OTP step for cards */
    const otp = label => {
      body.innerHTML = `<div class="tp-otp"><small>${esc(label)}</small><b>Verify it’s you</b><p>Your bank sent a one-time password to •••••• 42 (demo OTP: <code>123456</code>).</p>
        <div class="tp-pins">${[...Array(6)].map(() => '<input inputmode="numeric" maxlength="1">').join('')}</div><p class="tp-err" data-err></p><button class="tp-pay" data-ok>Submit OTP</button><button class="tp-ghost" data-fill>Auto-fill demo OTP</button></div>`;
      const pins = $$('.tp-pins input', body); pins[0].focus();
      pins.forEach((p, i) => { p.oninput = () => { p.value = p.value.replace(/\D/g, ''); if (p.value && pins[i + 1]) pins[i + 1].focus(); }; p.onkeydown = ev => { if (ev.key === 'Backspace' && !p.value && pins[i - 1]) pins[i - 1].focus(); }; });
      $('[data-fill]', body).onclick = () => pins.forEach((p, i) => p.value = '123456'[i]);
      $('[data-ok]', body).onclick = () => { if (pins.map(p => p.value).join('') !== '123456') { $('[data-err]', body).textContent = 'Incorrect OTP — use 123456 in this demo.'; return; } process(label, ['OTP verified', 'Authorising with issuer', 'Payment captured']); };
    };
    /* simulated provider / bank window */
    const popup = (name, col, bank) => {
      body.innerHTML = `<div class="tp-pop"><div class="tp-ph" style="--b:${col}"><i>${esc(name[0])}</i><b>${esc(name)}</b><small>${bank ? 'Secure net banking' : 'Wallet'} · demo</small></div>
        <div class="tp-f"><label class="w">${bank ? 'Customer ID' : 'Account'}<input value="demo.user" autocomplete="off"></label>${bank ? '<label class="w">Password<input type="password" value="demopass" autocomplete="off"></label>' : ''}</div>
        <p class="tp-note">Paying <b>${esc(o.amount)}</b> to ${esc(o.merchant || 'merchant')}</p><button class="tp-pay" data-ok>Approve payment</button><button class="tp-ghost" data-back>← Choose another method</button></div>`;
      $('[data-ok]', body).onclick = () => process(name, [`Signed in to ${name}`, 'Payment approved', 'Funds captured']);
      $('[data-back]', body).onclick = draw;
    };
    const process = async (label, steps) => {
      clearInterval(timer); $('.tp-tabs', root).classList.add('dis');
      body.innerHTML = `<div class="tp-proc"><div class="tp-ring"></div><b>Processing payment…</b><ul>${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul><small>Don’t close this window</small></div>`;
      const li = $$('li', body); for (const l of li) { l.classList.add('run'); await wait(650); l.classList.replace('run', 'ok'); }
      await wait(250); done(label, 'paid');
    };
    const done = (label, status) => {
      const info = { method: label, txn: txnId(status === 'paid' ? 'pay_' : 'res_'), status, amount: o.amount, at: new Date().toISOString() };
      $('.tp-tabs', root).classList.add('dis');
      body.innerHTML = `<div class="tp-ok"><div class="tp-tick"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div><b>${status === 'paid' ? 'Payment successful' : 'Booking reserved'}</b><span>${esc(o.amount)}</span>
        <dl><div><dt>Method</dt><dd>${esc(label)}</dd></div><div><dt>Transaction ID</dt><dd><code>${info.txn}</code></dd></div><div><dt>Status</dt><dd>${status === 'paid' ? 'Captured' : 'Pay on arrival'}</dd></div></dl><button class="tp-pay" data-fin>Continue</button></div>`;
      $('[data-fin]', body).onclick = () => { close(); o.onSuccess && o.onSuccess(info); };
    };

    root.addEventListener('click', ev => { const t = ev.target; if (t.closest('[data-x]') && !$('.tp-proc', root)) { close(); o.onCancel && o.onCancel(); } const mb = t.closest('[data-m]'); if (mb && !$('.tp-tabs.dis', root)) { m = mb.dataset.m; draw(); } });
    root.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('.tp-proc', root)) close(); });
    draw();
  }
  window.TBPay = { open };
})();
