/* En el Mercado - the game engine. All text and prices come from data.js (built from tools/build_data.py). */
(function () {
  'use strict';
  const D = window.MARKET_DATA, A = window.MarketArt;
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (t, a, ...kids) => {
    const e = document.createElement(t);
    for (const k in (a || {})) {
      if (k === 'class') e.className = a[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]);
      else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]);
    }
    kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const main = $('#main');

  /* ---------------- state ---------------- */
  const S = { sound: true, en: false, mission: null, time: 'am', bought: [], spent: 0, ok: 0, total: 0, visits: 0, wrongs: 0 };
  const FREE = { id: 'libre', title: 'Compra libre', en: 'Free shopping', time: 'am', budget: 300, list: [], blurb: 'No list. Buy what you like and practice the conversation.' };
  const money = n => '$' + n;
  const qtyOf = (itemId, k) => D.items[itemId].qty.find(q => q.k === k);

  /* ---------------- settings buttons ---------------- */
  function syncOpts() {
    const s = $('#optSound'), e = $('#optEn');
    s.textContent = 'Sound: ' + (S.sound ? 'on' : 'off'); s.setAttribute('aria-pressed', String(S.sound));
    e.textContent = 'English help: ' + (S.en ? 'on' : 'off'); e.setAttribute('aria-pressed', String(S.en));
    document.body.classList.toggle('show-en', S.en);
  }
  $('#optSound').addEventListener('click', () => { S.sound = !S.sound; if (!S.sound) stopAudio(); syncOpts(); });
  $('#optEn').addEventListener('click', () => { S.en = !S.en; syncOpts(); });

  /* ---------------- audio ---------------- */
  const audio = new Audio();
  let stopCur = () => {};
  function setTalking(on) { const s = $('#stallsvg'); if (s) s.classList.toggle('talking', on); }
  function stopAudio() { stopCur(); }
  function playLine(id) {
    return new Promise(resolve => {
      stopCur();
      if (!S.sound) { resolve(); return; }
      const line = D.lines[id]; let done = false, timer = null;
      const finish = () => {
        if (done) return; done = true; clearTimeout(timer);
        audio.onended = null; audio.onerror = null; setTalking(false); resolve();
      };
      stopCur = () => { try { audio.pause(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} finish(); };
      const fallback = () => {
        if (done) return; clearTimeout(timer);
        timer = setTimeout(finish, Math.min(9000, 900 + line.es.length * 70));
        setTalking(true);
        try {
          if (!('speechSynthesis' in window)) return;
          const u = new SpeechSynthesisUtterance(line.es); u.lang = 'es-MX'; u.rate = 0.9;
          const vs = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
          const v = vs.find(x => /MX/i.test(x.lang)) || vs[0]; if (v) u.voice = v;
          u.onend = finish; u.onerror = finish; speechSynthesis.speak(u);
        } catch (e) { /* the timer ends it */ }
      };
      timer = setTimeout(finish, 20000);
      audio.onended = finish; audio.onerror = fallback;
      setTalking(true);
      audio.src = 'audio/' + id + '.mp3';
      const p = audio.play(); if (p && p.catch) p.catch(fallback);
    });
  }

  /* ---------------- generic screen helpers ---------------- */
  function show(node) { stopAudio(); main.replaceChildren(node); window.scrollTo(0, 0); }
  const hud = () => {
    const m = S.mission, left = m.budget - S.spent;
    return el('div', { class: 'hud', 'aria-label': 'Money' },
      el('span', { class: 'chip' }, 'Budget ' + money(m.budget)),
      el('span', { class: 'chip' }, 'Spent ' + money(S.spent)),
      el('span', { class: 'chip' + (left < 0 ? ' warn' : '') }, (left < 0 ? 'Over by ' + money(-left) : 'Left ' + money(left))));
  };

  /* ---------------- 1. menu ---------------- */
  function menu() {
    S.mission = null; S.bought = []; S.spent = 0; S.ok = 0; S.total = 0; S.visits = 0; S.wrongs = 0;
    const cards = D.missions.concat([FREE]).map(m => el('button', { type: 'button', class: 'card', onclick: () => start(m) },
      el('b', {}, m.title), el('span', { class: 'en' }, m.en),
      el('span', { class: 'meta' }, m.blurb),
      el('span', { class: 'meta' }, (m.time === 'pm' ? 'Afternoon' : 'Morning') + ' · Budget ' + money(m.budget) + (m.list.length ? ' · ' + m.list.length + ' things to buy' : ''))));
    show(el('section', {},
      el('h2', { class: 'callout' }, 'Practice Spanish at the market'),
      el('p', {}, 'You are at a market in Mexico. Visit the three vendors, buy what is on your list, and pay in pesos. You will read and listen to Spanish and pick the best answer. You do not need to speak or type.'),
      el('ol', { class: 'how' },
        el('li', {}, 'Choose a mission.'),
        el('li', {}, 'Click a stall to walk up to the vendor.'),
        el('li', {}, 'Listen to the vendor (turn on English help if you need it) and pick what you say.'),
        el('li', {}, 'Count your pesos: at the end the vendor tells you the total, and you work out your change.')),
      el('h3', {}, 'Choose a mission'), el('div', { class: 'cards' }, cards)));
  }

  /* ---------------- 2. the market (first person) ---------------- */
  function start(m) {
    S.mission = m; S.time = m.time; S.bought = []; S.spent = 0; S.ok = 0; S.total = 0; S.visits = 0; S.wrongs = 0;
    market();
  }
  function listBox() {
    const m = S.mission;
    if (!m.list.length) return el('div', { class: 'box' }, el('h3', {}, 'Free shopping'), el('p', { class: 'note' }, m.blurb));
    const items = m.list.map(e => {
      const q = qtyOf(e.item, e.q), got = S.bought.some(b => b.v === e.v && b.item === e.item && b.k === e.q);
      return el('li', { class: got ? 'done' : '' }, el('span', { class: 'mark', 'aria-hidden': 'true' }, got ? '✓' : '○'),
        el('span', {}, el('span', { class: 'txt' }, q.es), got ? el('span', { class: 'sr' }, ' (bought)') : '',
          el('span', { class: 'vname' }, ' · ' + D.vendors[e.v].stall), el('span', { class: 'en' }, q.en)));
    });
    return el('div', { class: 'box' }, el('h3', {}, 'Your shopping list'), el('ul', { class: 'list' }, items));
  }
  function market() {
    const m = S.mission;
    const scene = el('div', { id: 'scene' });
    scene.innerHTML = A.market(D.vendors);
    const goBtn = el('button', { type: 'button', class: 'btn primary', onclick: summary }, 'Finish shopping');
    const done = m.list.length && m.list.every(e => S.bought.some(b => b.v === e.v && b.item === e.item && b.k === e.q));
    show(el('section', {},
      el('div', { class: 'stallhead' }, el('h2', {}, m.title + (m.en ? ' ' : ''), el('span', { class: 'en' }, m.en)), hud()),
      scene,
      el('p', { class: 'tip' }, done ? '¡Muy bien! Your list is complete. You can finish shopping now.' : 'Click a stall to walk up to the vendor. Press Tab and Enter if you use the keyboard.'),
      el('div', { class: 'panes' }, listBox(),
        el('div', { class: 'box' }, el('h3', {}, 'Ready?'),
          el('p', { class: 'note' }, 'You can visit a stall more than once. Finish when you have everything (or want to stop).'), goBtn))));
    if (done) goBtn.focus();
    scene.querySelectorAll('.stall').forEach(s => {
      const go = () => zoomTo(scene, s.dataset.v);
      s.addEventListener('click', go);
      s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }
  function zoomTo(scene, vid) {
    const svg = $('#marketsvg'), cx = A.STALLX[vid].x, target = [cx - 170, 90, 340, 170];
    if (reduced) { visit(vid); return; }
    let t0 = null; const from = [0, 0, 1000, 500];
    const step = ts => {
      if (t0 == null) t0 = ts;
      let k = Math.min(1, (ts - t0) / 520); k = k * k * (3 - 2 * k);
      svg.setAttribute('viewBox', from.map((v, i) => (v + (target[i] - v) * k).toFixed(1)).join(' '));
      if (k < 1) requestAnimationFrame(step); else visit(vid);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- 3. at a stall ---------------- */
  let cancelPending = null;
  function visit(vid) {
    const V = D.vendors[vid]; S.visits++;
    const run = { gone: false, state: 'talk', cart: [] };
    const guard = () => { if (run.gone) throw 'left'; };
    const sceneBox = el('div', { id: 'scene' }); sceneBox.innerHTML = A.stall(Object.assign({ id: vid }, V));
    const log = el('div', { id: 'log', 'aria-live': 'polite', 'aria-label': 'Conversation' });
    const prompt = el('p', { id: 'prompt' }), choices = el('div', { id: 'choices' }), hint = el('p', { id: 'hint', role: 'status' });
    const choiceBox = el('div', { id: 'choicebox', hidden: true }, prompt, choices, hint);
    const cartBox = el('div', { class: 'cart' });
    const counter = el('div', { class: 'counter', role: 'group', 'aria-label': 'Items for sale' });
    const leaveBox = el('div'); const leaveBtn = el('button', { type: 'button', class: 'btn', onclick: askLeave }, '← Leave the stall');
    const items = Object.values(D.items).filter(i => i.v === vid);
    const itemBtns = {};
    items.forEach(it => {
      const ic = el('span', { class: 'binwrap' }); ic.innerHTML = A.bin(it);
      const sign = el('span', { class: 'sign' }, el('b', {}, money(it.price)), el('span', {}, it.unitEs || '\u00a0'), it.unitEn ? el('span', { class: 'en' }, it.unitEn.replace(/^a /, 'per ')) : '');
      const b = el('button', { type: 'button', class: 'item', disabled: true, 'data-id': it.id, 'aria-label': it.es + ', ' + it.tag }, sign, ic, el('b', { class: 'nm' }, it.es), el('span', { class: 'en' }, it.en));
      itemBtns[it.id] = b; counter.append(b);
    });
    show(el('section', {},
      el('div', { class: 'stallhead' }, el('h2', {}, V.stall + ' · ' + V.name), el('div', {}, hud(), leaveBtn)), leaveBox, sceneBox, counter,
      el('div', { class: 'talk' }, log, choiceBox, cartBox)));
    drawCart();

    function setItems(on, only) { items.forEach(it => { itemBtns[it.id].disabled = !on; itemBtns[it.id].classList.toggle('sel', !!only && only === it.id); }); }
    function drawCart() {
      cartBox.replaceChildren(el('h3', {}, 'Your order at this stall'));
      if (!run.cart.length) { cartBox.append(el('p', { class: 'note' }, 'Nothing yet.')); return; }
      const ul = el('ul', { class: 'list' });
      run.cart.forEach((c, i) => ul.append(el('li', {}, el('span', {}, c.q.es, el('span', { class: 'en' }, c.q.en)),
        run.state === 'browse' ? el('button', { type: 'button', class: 'x', 'aria-label': 'Remove ' + c.q.es, onclick: () => { run.cart.splice(i, 1); drawCart(); refreshItems(); } }, '✕ remove') : '')));
      cartBox.append(ul, el('p', { class: 'note' }, 'The biggest bill is ' + money(D.cap) + ', so keep each stall to ' + money(D.cap) + ' or less.'));
    }
    const cartTotal = () => run.cart.reduce((a, c) => a + c.q.price, 0);
    function refreshItems() { if (run.state === 'browse') setItems(run.cart.length < 4); }

    /* conversation helpers */
    function bubble(kind, es, en, id) {
      const b = el('div', { class: 'b ' + kind }, el('span', { class: 'who' }, kind === 'v' ? V.name : 'Tú'),
        el('span', { class: 'es' }, es), el('span', { class: 'en' }, en));
      if (kind === 'v' && id) b.append(el('button', { type: 'button', class: 'rp', 'aria-label': 'Hear again: ' + es, onclick: () => playLine(id) }, '▶ Hear again'));
      log.append(b); while (log.children.length > 12) log.firstChild.remove(); log.scrollTop = log.scrollHeight; return b;
    }
    async function say(id) { const l = D.lines[id]; bubble('v', l.es, l.en, id); await playLine(id); guard(); }
    function you(es, en) { bubble('s', es, en); }
    function choose(promptText, options, opt) {
      opt = opt || {};
      return new Promise((resolve, reject) => {
        cancelPending = () => reject('left');
        choiceBox.hidden = false; prompt.textContent = promptText; hint.textContent = ''; choices.replaceChildren();
        choices.className = options.length > 3 ? 'cols' : '';
        let failed = false;
        (opt.keep ? options : shuffle(options)).forEach(o => {
          const b = el('button', { type: 'button', class: 'opt' }, el('span', { class: 'es' }, o.es), o.en ? el('span', { class: 'en' }, o.en) : '');
          b.addEventListener('click', () => {
            if (o.ok) {
              if (!opt.free) { S.total++; if (!failed) S.ok++; }
              choiceBox.hidden = true; hint.textContent = ''; cancelPending = null; resolve(o);
            } else {
              failed = true; S.wrongs++; b.disabled = true; b.classList.add('wrong');
              hint.textContent = o.hint || 'Not quite. Try again.';
              playLine(vid + '_pardon'); bubble('v', D.lines[vid + '_pardon'].es, D.lines[vid + '_pardon'].en, vid + '_pardon');
            }
          });
          choices.append(b);
        });
        choices.firstChild.focus();
      });
    }
    function chooseItem() {
      return new Promise((resolve, reject) => {
        cancelPending = () => reject('left');
        prompt.textContent = ''; run.state = 'browse'; drawCart(); choiceBox.hidden = false; choices.replaceChildren();
        prompt.textContent = 'Click something on the counter.'; hint.textContent = '';
        refreshItems();
        items.forEach(it => { itemBtns[it.id].onclick = () => { setItems(false, it.id); cancelPending = null; run.state = 'talk'; drawCart(); choiceBox.hidden = true; resolve(it); }; });
        const first = counter.querySelector('button:not(:disabled)'); if (first) first.focus();
      });
    }
    function menuChoice(promptText, entries) { // plain buttons, not scored
      return new Promise((resolve, reject) => {
        cancelPending = () => reject('left');
        choiceBox.hidden = false; prompt.textContent = promptText; hint.textContent = ''; choices.replaceChildren(); choices.className = '';
        entries.forEach(e => choices.append(el('button', { type: 'button', class: 'opt', disabled: !!e.disabled, onclick: () => { cancelPending = null; choiceBox.hidden = true; resolve(e.value); } },
          el('span', { class: 'es' }, e.label), e.note ? el('span', { class: 'en', style: 'display:block' }, e.note) : '')));
        const f = choices.querySelector('button:not(:disabled)'); if (f) f.focus();
      });
    }
    function askLeave() {
      if (!run.cart.length) { reallyLeave(); return; }
      leaveBox.replaceChildren(el('div', { class: 'confirm', role: 'alert' }, 'Leave without paying? Your order at this stall will be cancelled. ',
        el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn', onclick: () => leaveBox.replaceChildren() }, 'Stay'),
          el('button', { type: 'button', class: 'btn primary', onclick: reallyLeave }, 'Leave'))));
    }
    function reallyLeave() { run.gone = true; stopAudio(); if (cancelPending) { const c = cancelPending; cancelPending = null; try { c(); } catch (e) {} } market(); }

    /* the script of one visit */
    (async function flow() {
      try {
        const am = S.time === 'am';
        await say(`${vid}_greet_${S.time}`);
        const g = await choose('Greet the vendor. It is ' + (am ? 'morning (la mañana).' : 'afternoon (la tarde).'), [
          { es: 'Buenos días.', en: 'Good morning.', ok: am, hint: 'Buenos días is for the morning. This mission is in the afternoon: try Buenas tardes.' },
          { es: 'Buenas tardes.', en: 'Good afternoon.', ok: !am, hint: 'Buenas tardes is for the afternoon. This mission is in the morning: try Buenos días.' },
          { es: 'Buenas noches.', en: 'Good evening / night.', ok: false, hint: 'Buenas noches is for the evening or night.' },
          { es: 'Hasta luego.', en: 'See you later.', ok: false, hint: 'Hasta luego is for saying goodbye, not hello.' }]);
        you(g.es, g.en);
        await say(`${vid}_ask`);
        let more = true;
        while (more) {
          const it = await chooseItem(); guard();
          let bought = null;
          for (;;) {
            const act = await menuChoice('What do you want to do with ' + it.d.replace(/^(el|la|los|las) /, '') + '?', [
              { label: 'Ask how much it costs', note: 'Ask the price first', value: 'price' },
              { label: 'Order it', note: 'Choose how much you want', value: 'order' },
              { label: 'Pick something else', note: '', value: 'back' }]);
            guard();
            if (act === 'back') break;
            if (act === 'price') {
              const wrongItem = pick(items.filter(x => x.id !== it.id));
              const o = await choose('How do you ask the price?', [
                { es: it.ask, en: it.askEn, ok: true },
                { es: wrongItem.ask, en: wrongItem.askEn, ok: false, hint: 'That asks about a different item. You picked ' + it.en + '.' },
                { es: it.where, en: 'Where is the ' + it.en + '?', ok: false, hint: 'Dónde means "where". To ask the price, use Cuánto cuesta / Cuánto cuestan.' }]);
              you(o.es, o.en); await say(`${vid}_price_${it.id}`);
              continue;
            }
            // order
            const room = D.cap - cartTotal();
            const qk = await menuChoice('How much do you want?', it.qty.map(q => ({ label: q.es, note: q.en + (q.price > room ? ' (too much for one ' + money(D.cap) + ' bill)' : ''), value: q.k, disabled: q.price > room })).concat([{ label: 'Never mind', value: null }]));
            guard();
            if (!qk) continue;
            const q = it.qty.find(x => x.k === qk), verb = pick(['Quiero', 'Necesito']), verbEn = verb === 'Quiero' ? 'I want' : 'I need';
            const others = it.qty.filter(x => x.k !== qk);
            const alt = others.length ? { es: others[0].es, en: others[0].en } : (o2 => ({ es: o2.es, en: o2.en }))(pick(items.filter(x => x.id !== it.id)));
            const o = await choose('Order it in Spanish. You want ' + q.en + '.', [
              { es: `${verb} ${q.es}, por favor.`, en: `${verbEn} ${q.en}, please.`, ok: true },
              { es: `${verb} ${alt.es}, por favor.`, en: `${verbEn} ${alt.en}, please.`, ok: false, hint: 'That is not what you picked. You want ' + q.en + '.' },
              { es: `Tengo ${q.es}, por favor.`, en: `I have ${q.en}, please.`, ok: false, hint: 'Tengo means "I have". To ask for something, use Quiero or Necesito.' }]);
            you(o.es, o.en);
            run.cart.push({ item: it.id, k: q.k, q }); drawCart();
            await say(`${vid}_ok_${it.id}_${q.k}`);
            bought = q; break;
          }
          if (!bought) continue;
          if (run.cart.length >= 4 || D.cap - cartTotal() < 10) { you('No, gracias. Eso es todo.', 'No, thank you. That is all.'); more = false; break; }
          await say(`${vid}_more`);
          const m = await choose('Do you want anything else?', [
            { es: 'Sí, por favor.', en: 'Yes, please.', ok: true },
            { es: 'No, gracias. Eso es todo.', en: 'No, thank you. That is all.', ok: true }], { free: true, keep: true });
          you(m.es, m.en); more = m.es.startsWith('Sí');
        }
        guard();
        /* pay */
        const total = cartTotal();
        await say(`${vid}_tot_${total}`);
        const near = (n, set) => { const c = shuffle([5, 10, 15, 20, -5, -10, -15, -20].map(d => n + d).filter(x => x >= 5 && x <= D.cap)); return c.slice(0, set); };
        const heard = await choose('How much did the vendor say? (¿Cuánto es?)', [{ es: total + ' pesos', en: '', ok: true }]
          .concat(near(total, 2).map(n => ({ es: n + ' pesos', en: '', ok: false, hint: 'Listen again (Hear again) or read the words. The total was not ' + n + '.' }))));
        you('Son ' + total + ' pesos.', 'That is ' + total + ' pesos.');
        const bill = await choose('Pay with one bill.', D.bills.map(b => ({
          es: `Aquí tiene un billete de ${D.billWords[b]} pesos.`, en: `Here is a ${b}-peso bill.`, ok: b >= total, bill: b,
          hint: `A ${b}-peso bill is less than ${total} pesos. Pick a bigger bill.` })), { keep: true });
        you(bill.es, bill.en);
        const change = bill.bill - total;
        if (change === 0) { await say(`${vid}_exact`); }
        else {
          await choose(`You gave ${bill.bill} pesos and owe ${total}. How much change should you get?`, [{ es: change + ' pesos', en: '', ok: true }]
            .concat(near(change, 2).filter(n => n < bill.bill).map(n => ({ es: n + ' pesos', en: '', ok: false, hint: `Subtract: ${bill.bill} − ${total}. The change is not ${n}.` }))));
          await say(`${vid}_chg_${change}`);
        }
        run.cart.forEach(c => S.bought.push({ v: vid, item: c.item, k: c.k, price: c.q.price })); S.spent += total;
        const bye = await choose('Say goodbye.', [
          { es: 'Gracias, hasta luego.', en: 'Thank you, see you later.', ok: true },
          { es: 'Adiós, gracias.', en: 'Goodbye, thank you.', ok: true },
          { es: 'Buenos días.', en: 'Good morning.', ok: false, hint: 'Buenos días is a greeting. Use it to say hello.' },
          { es: 'Quiero un kilo, por favor.', en: 'I want a kilo, please.', ok: false, hint: 'You already paid. Time to say goodbye.' }].slice(0, 3));
        you(bye.es, bye.en);
        await say(`${vid}_bye`);
        run.cart = []; drawCart();
        choiceBox.hidden = false; prompt.textContent = 'Done at this stall.'; choices.replaceChildren(el('button', { type: 'button', class: 'btn primary', onclick: market }, 'Back to the market'));
        choices.firstChild.focus();
      } catch (e) { if (e !== 'left') { console.error(e); } }
    })();
  }

  /* ---------------- 4. summary ---------------- */
  function summary() {
    const m = S.mission, left = m.budget - S.spent, pct = S.total ? Math.round(100 * S.ok / S.total) : null;
    const rows = []; const used = S.bought.map(() => false); let got = 0;
    m.list.forEach(e => {
      const q = qtyOf(e.item, e.q), idx = S.bought.findIndex((b, i) => !used[i] && b.v === e.v && b.item === e.item && b.k === e.q);
      if (idx >= 0) { used[idx] = true; got++; rows.push(['✓', q.es, 'Bought']); return; }
      const diff = S.bought.findIndex((b, i) => !used[i] && b.v === e.v && b.item === e.item);
      if (diff >= 0) { used[diff] = true; rows.push(['!', q.es, 'You bought ' + qtyOf(e.item, S.bought[diff].k).es + ' instead']); }
      else rows.push(['○', q.es, 'Not bought']);
    });
    const extras = S.bought.filter((b, i) => !used[i]).map(b => qtyOf(b.item, b.k).es);
    const lines = [];
    lines.push('En el Mercado: ' + m.title);
    if (m.list.length) lines.push('Shopping list: ' + got + ' of ' + m.list.length + ' correct');
    lines.push('Spent ' + money(S.spent) + ' of ' + money(m.budget) + (left < 0 ? ' (over budget by ' + money(-left) + ')' : ' (' + money(left) + ' left)'));
    if (pct != null) lines.push('Answers right on the first try: ' + S.ok + ' of ' + S.total + ' (' + pct + '%)');
    const text = lines.join('\n');
    const tr = rows.map(r => el('tr', {}, el('td', {}, r[0]), el('td', {}, r[1]), el('td', {}, r[2])));
    const ta = el('textarea', { class: 'copy', readonly: true, 'aria-label': 'Your results' }); ta.value = text;
    const copyBtn = el('button', { type: 'button', class: 'btn', onclick: async () => {
      try { await navigator.clipboard.writeText(text); copyBtn.textContent = 'Copied'; } catch (e) { ta.select(); copyBtn.textContent = 'Press Ctrl+C (or Cmd+C) to copy'; } } }, 'Copy my results');
    show(el('section', {},
      el('h2', { class: 'callout' }, '¡Buen trabajo! ' + m.title),
      el('div', { class: 'panes' },
        el('div', { class: 'box' }, el('h3', {}, 'Money'),
          el('p', { class: 'big' }, money(S.spent)), el('p', {}, 'spent of ' + money(m.budget) + '. ' + (left < 0 ? 'You went over budget by ' + money(-left) + '.' : 'You have ' + money(left) + ' left.')),
          pct != null ? el('p', {}, 'First-try answers: ', el('b', {}, S.ok + ' of ' + S.total + ' (' + pct + '%)')) : el('p', {}, 'You did not finish a purchase yet.')),
        el('div', { class: 'box' }, el('h3', {}, m.list.length ? 'Your list: ' + got + ' of ' + m.list.length : 'What you bought'),
          m.list.length ? el('table', { class: 'res' }, el('tbody', {}, tr)) : el('p', {}, extras.length ? extras.join(', ') : 'Nothing yet.'),
          m.list.length && extras.length ? el('p', { class: 'note' }, 'Also bought: ' + extras.join(', ')) : '')),
      el('div', { class: 'box', style: 'margin-top:12px' }, el('h3', {}, 'Cultural note'),
        el('p', {}, 'In many markets in Mexico it is polite to greet the vendor (Buenos días, Buenas tardes) before you ask for anything, and to say gracias and hasta luego when you leave. Fruit, vegetables and meat are usually priced por kilo.')),
      el('div', { class: 'box', style: 'margin-top:12px' }, el('h3', {}, 'Share your results'),
        el('p', { class: 'note' }, 'Nothing is saved. Copy this text if your teacher asks for it.'), ta, el('div', { class: 'row' }, copyBtn)),
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn primary', onclick: () => start(m) }, 'Try this mission again'), el('button', { type: 'button', class: 'btn', onclick: menu }, 'Choose another mission'))));
  }

  /* tell Canvas how tall this page is */
  try {
    const post = () => parent.postMessage({ subject: 'lti.frameResize', height: Math.ceil(document.documentElement.scrollHeight) }, '*');
    new ResizeObserver(post).observe(document.body); window.addEventListener('load', post);
  } catch (e) { /* not in a frame */ }

  syncOpts();
  menu();
  window.__market = { S, start, visit, market, summary, menu }; // for the test harness
})();
