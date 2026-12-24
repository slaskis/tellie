// Plays the recorded voice (made in CI by make.py) in place of the iPad's own one.
// Every page loads this file first. It steps in front of speechSynthesis, so the games just keep calling
// speechSynthesis.speak() and .cancel(): a line that has been recorded is played, anything else (a child's
// name, words a parent typed) is still spoken by the iPad. Without recordings nothing changes at all.
(() => {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const base = new URL('.', document.currentScript.src);
  const speak0 = synth.speak.bind(synth), cancel0 = synth.cancel.bind(synth);
  let ctx = null, lines = null, bare = null, pack = null, run = 0, node = null, tail = Promise.resolve();
  const decoded = new Map(), missed = [];

  const norm = t => t.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d"]/g, '').replace(/\s+/g, ' ').trim();
  const strip = k => k.replace(/[.!?]+$/, '');
  const ready = (async () => {
    const j = await (await fetch(new URL('voice.json', base))).json();
    const buf = await (await fetch(new URL(j.bin, base))).arrayBuffer();
    bare = {};
    for (const k in j.lines) bare[strip(k)] = bare[strip(k)] || j.lines[k];
    pack = buf; lines = j.lines;
  })().catch(() => {});

  // ---------- which recordings make up a text? ----------
  const find = t => { const k = norm(t); return lines[k] || bare[strip(k)] || null; };
  function number(n) {
    if (n <= 100) return [find(String(n))];
    if (n < 1000) return [find(Math.floor(n / 100) + ' hundred'), ...(n % 100 ? number(n % 100) : [])];
    return [null];
  }
  function stitch(s) {
    const k = strip(norm(s));
    let m, out = null;
    if (/^[a-z](, [a-z])+$/.test(k)) out = k.split(', ').map(find);                       // b, o, b
    else if (/^\d+( (plus|minus|equals)( minus)? \d+)*$/.test(k)) out = k.split(' ').flatMap(w => /\d/.test(w) ? number(+w) : [find(w)]);
    else if ((m = k.match(/^(\d+) (.+)$/))) out = [...number(+m[1]), lines['<n> ' + m[2] + '.'] || null];
    return out && out.every(Boolean) ? out : null;
  }
  function plan(text) {
    const whole = find(text);
    if (whole) return [whole];
    const parts = [];
    for (const s of text.match(/[^.!?]+[.!?]*/g) || [])
      if (s.trim()) { const c = find(s), st = c ? [c] : stitch(s); if (st) parts.push(...st); else { missed.push(s.trim()); parts.push(s.trim()); } }
    return parts.some(p => typeof p !== 'string') ? parts : [text];
  }

  // ---------- playing ----------
  function unlock() { // sound may only start from a touch
    if (!ctx) try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(t, unlock, { capture: true, passive: true });
  const until = (ok, ms) => new Promise(res => { const t0 = performance.now(), f = () => ok() || performance.now() - t0 > ms ? res(ok()) : setTimeout(f, 15); f(); });
  function decode(c) {
    if (!decoded.has(c[0])) {
      const p = new Promise((res, rej) => { const r = ctx.decodeAudioData(pack.slice(c[0], c[0] + c[1]), res, rej); if (r && r.catch) r.catch(rej); });
      p.catch(() => decoded.delete(c[0]));
      decoded.set(c[0], p);
      if (decoded.size > 80) decoded.delete(decoded.keys().next().value);
    }
    return decoded.get(c[0]);
  }
  const clip = (buf, id) => new Promise(res => {
    const n = ctx.createBufferSource();
    n.buffer = buf; n.connect(ctx.destination);
    n.onended = () => { if (node === n) node = null; res(); };
    if (id !== run) return res();
    node = n; n.start();
  });
  const robot = (text, like) => new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    if (like) { u.voice = like.voice; u.lang = like.lang; u.rate = like.rate; u.pitch = like.pitch; }
    u.onend = u.onerror = () => res();
    speak0(u);
    setTimeout(res, 1500 + text.length * 120);   // iOS sometimes forgets to say it has finished
  });
  async function perform(u, id) {
    if (id !== run) return;
    const ok = ctx && await until(() => lines && ctx.state === 'running', lines ? 700 : 1500);
    if (id !== run) return;
    if (!ok) return robot(u.text, u);
    const parts = plan(u.text), bufs = await Promise.all(parts.map(p => typeof p === 'string' ? p : decode(p).catch(() => null)));
    for (const b of bufs) { if (id !== run) return; if (typeof b === 'string') await robot(b, u); else if (b) await clip(b, id); }
  }
  const speak = u => { const id = run; tail = tail.then(() => perform(u, id)).catch(() => {}); };
  const cancel = () => { run++; tail = Promise.resolve(); cancel0(); if (node) { try { node.stop(); } catch (e) {} node = null; } };
  try { synth.speak = speak; synth.cancel = cancel; } catch (e) {}
  if (synth.speak !== speak) { const P = Object.getPrototypeOf(synth); P.speak = speak; P.cancel = cancel; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  window.tellieVoice = { ready, plan, missed, get count() { return lines ? Object.keys(lines).length : 0; } };
})();
