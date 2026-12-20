"""goruntu.py --kanca ile kullanılır: style.css'teki her `!important` bildirimi için, o ekranda
bildirimin eşleştiği öğelerde !important'ı kaldırmak hesaplanmış stili değiştiriyor mu, ölçer.
Sonuç rapor["onem"][ekran] = {"KURAL_NO|ozellik": "degisti" | "ayni" | "eslesmedi"}.
Kural no, CSSOM'da (iç içe @media dahil) sıradaki stil kuralının sırasıdır; onem_say.py metindeki sırayla eşler."""
JS = r"""
() => {
  const out = {};
  let idx = 0;
  const PSEUDO = /::?(before|after|first-line|first-letter|placeholder|selection|marker)$/;
  const walk = (rules) => {
    for (const r of rules) {
      if (r.type === 1) {
        const id = idx++;
        const body = r.cssText.slice(r.cssText.indexOf('{') + 1, r.cssText.lastIndexOf('}'));
        const names = new Set();
        body.replace(/([a-zA-Z-]+)\s*:[^;]*?!important/g, (m, n) => { names.add(n.toLowerCase()); return m; });
        if (!names.size) continue;
        const parts = r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim());
        for (const n of names) {
          const val = r.style.getPropertyValue(n);
          if (!val || r.style.getPropertyPriority(n) !== 'important') { out[id + '|' + n] = 'eslesmedi'; continue; }
          const t = document.createElement('div').style; t.setProperty(n, val);
          const longs = []; for (let i = 0; i < t.length; i++) longs.push(t[i]);
          if (!longs.length) longs.push(n);
          const hedef = [];
          for (const sel of parts) {
            let base = sel, ps = null;
            const m = base.match(PSEUDO); if (m) { ps = '::' + m[1]; base = base.replace(PSEUDO, ''); }
            let els = [];
            try { els = [...document.querySelectorAll(base || '*')]; } catch (e) {}
            for (const el of els) hedef.push([el, ps]);
          }
          if (!hedef.length) { out[id + '|' + n] = 'eslesmedi'; continue; }
          const snap = () => hedef.map(([el, ps]) => { const cs = getComputedStyle(el, ps); return longs.map(l => cs.getPropertyValue(l)).join('\u0001'); });
          const once = snap();
          r.style.setProperty(n, val, '');
          const sonra = snap();
          r.style.setProperty(n, val, 'important');
          let d = false; for (let i = 0; i < once.length; i++) if (once[i] !== sonra[i]) { d = true; break; }
          out[id + '|' + n] = d ? 'degisti' : 'ayni';
        }
      } else if (r.cssRules && r.type !== 7) walk(r.cssRules);
    }
  };
  for (const ss of document.styleSheets) { try { if ((ss.href || '').includes('style.css')) walk(ss.cssRules); } catch (e) {} }
  return out;
}
"""
# Aynı ekranı farklı kök öznitelikleriyle de ölç (palet, kupa arka planı, otomatik tema, hareket kapalı).
# Yalnızca öznitelik değişir, yeniden çizim yok; hesaplanmış stil yalnızca CSS'e bağlıdır.
VARYANT_JS = r"""
(v) => {
  const de = document.documentElement, ozn = ['data-pal','data-cup','data-theme','data-motion'];
  const eski = {}; for (const a of ozn) eski[a] = de.getAttribute(a);
  const eskiAc = de.style.getPropertyValue('--ac'), eskiAcx = de.style.getPropertyValue('--acx');
  for (const a of ozn) { if (v[a] === undefined) continue; if (v[a] === null) de.removeAttribute(a); else de.setAttribute(a, v[a]); }
  if (v.club) { de.style.setProperty('--ac', 'hsl(30, 70%, 50%)'); de.style.setProperty('--acx', '#081018'); }
  void de.offsetWidth;
  const sonuc = (__JS__)();
  for (const a of ozn) { if (eski[a] === null) de.removeAttribute(a); else de.setAttribute(a, eski[a]); }
  if (eskiAc) de.style.setProperty('--ac', eskiAc); else de.style.removeProperty('--ac');
  if (eskiAcx) de.style.setProperty('--acx', eskiAcx); else de.style.removeProperty('--acx');
  return sonuc;
}
""".replace("__JS__", JS.strip())

PALETLER = ["ucl", "gold", "crimson", "club"]
def varyantlar(paletler):
    v = {"temel": {}, "otomatik": {"data-theme": None}, "hareketkapali": {"data-motion": "off"}}
    for p in paletler: v["pal-" + p] = ({"data-pal": p, "club": True} if p == "club" else {"data-pal": p})
    for c in ("ucl", "uel", "uecl"): v["kupa-" + c] = {"data-cup": c, "data-theme": "dark", "data-pal": None}
    return v

def kanca(pg, tema, ad, rapor):
    pals = pg.evaluate("(typeof PALETTES!=='undefined')?PALETTES.map(p=>p[0]):[]") or PALETLER
    for vn, v in varyantlar([p for p in pals if p]).items():
        rapor.setdefault("onem", {})[f"{tema}__{ad}__{vn}"] = pg.evaluate(VARYANT_JS, v)


def bitti(pg, tema, rapor):
    """Standart ekranlardan sonra: her sezonu ve sekmeyi dolaşıp yalnızca "temel" varyantı ölç.
    Eski/bitmiş/kupa sezonlarında görünen sınıflar (kendi maçım, kesme çizgisi, kupa kartları) böylece de yakalanır."""
    ids = pg.evaluate("store.seasons.map(s=>s.id)")
    ilk = pg.evaluate("store.cur")
    for sid in ids:
        for tab in (7, 2, 3, 8, 9, 4, 0, 1):
            try:
                pg.evaluate(f"(()=>{{store.cur={sid};st.tab={tab};render()}})()")
                pg.wait_for_timeout(60)
                rapor.setdefault("onem", {})[f"{tema}__sezon{sid}__tab{tab}"] = pg.evaluate(JS)
                if tab == 4:
                    for v in ("a", "w"):
                        pg.evaluate("""(()=>{const b=document.querySelector('.itabs button[data-v="V"]');b&&b.click()})()""".replace("V", v))
                        pg.wait_for_timeout(60)
                        rapor["onem"][f"{tema}__sezon{sid}__tab4{v}"] = pg.evaluate(JS)
            except Exception as e:
                rapor.setdefault("onem_hata", []).append(f"{tema} {sid} {tab}: {str(e)[:80]}")
    pg.evaluate(f"(()=>{{store.cur={ilk!r};st.tab=6;render()}})()")
