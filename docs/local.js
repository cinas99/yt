// Runs the panel outside Claude. Data stays in this browser; data.json is the starting copy.
if (!window.claude) {
  const KEY = 'panel-kanalu-v1', subs = [];
  let S = null;
  const ready = (async () => {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!S) S = await (await fetch('data.json')).json();
  })();
  const fire = () => subs.forEach(([c, f]) => f({ docs: Object.entries(S).filter(([p]) => p.startsWith(c + '/')).map(([p, v]) => ({ id: p.slice(c.length + 1), data: () => v })) }));
  const keep = () => { localStorage.setItem(KEY, JSON.stringify(S)); fire(); };
  const file = (name, data) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const db = {
    doc: (p) => ({ set: async (v) => { S[p] = v; keep(); }, delete: async () => { delete S[p]; keep(); } }),
    collection: (c) => ({ onSnapshot: (f, err) => { ready.then(() => { subs.push([c, f]); fire(); }, err); } }),
  };
  window.claude = { use: async (n) => (n === 'db' ? db : n === 'downloads' ? { save: async (x) => file(x.filename, x.data) } : null) };
  addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { S = JSON.parse(e.newValue); fire(); } });
  addEventListener('DOMContentLoaded', () => {
    const f = document.createElement('footer');
    f.className = 'w';
    f.innerHTML = '<div class="toc" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center"><span style="flex:1 1 300px">Zmiany zapisują się tylko w tej przeglądarce. Przed zmianą komputera pobierz kopię.</span></div>';
    const add = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'display:block;width:auto;border:1px solid var(--line);border-radius:8px;padding:8px 16px;background:var(--bg);font-weight:600'; b.onclick = fn; f.firstChild.append(b); return b; };
    add('Pobierz kopię', () => file('data.json', JSON.stringify(S, null, 1)));
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json'; inp.hidden = true; f.append(inp);
    const b = add('Wczytaj kopię', () => inp.click());
    inp.onchange = async () => {
      try { const d = JSON.parse(await inp.files[0].text()); if (!Object.keys(d).length || !Object.entries(d).every(([p, v]) => /^(topics|tech|skills)\/[\w-]+$/.test(p) && v && typeof v === 'object')) throw 0; S = d; keep(); b.textContent = 'Wczytano'; }
      catch { b.textContent = 'To nie jest kopia panelu'; }
      inp.value = ''; setTimeout(() => (b.textContent = 'Wczytaj kopię'), 3000);
    };
    document.body.insertBefore(f, document.getElementById('dlg'));
  });
}
