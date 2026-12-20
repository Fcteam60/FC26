"""style.css'teki !important bildirimlerini sayar ve kural no -> satır eşlemesi yapar.
Kullanım: python3 arac/onem_say.py            -> toplam ve bağlama göre dağılım
          python3 arac/onem_say.py --liste    -> satır satır liste
Kural no, onem_kanca.py'nin CSSOM sırasıyla aynıdır (@keyframes ve @font-face hariç stil kuralları)."""
import re, sys, os
def ayristir(css):
    n = len(css); i = 0; kural = []; yigin = []; basla = 0
    def yorum(i):
        j = css.find('*/', i + 2); return n if j < 0 else j + 2
    while i < n:
        c = css[i]
        if css.startswith('/*', i):
            j = yorum(i)
            if basla == i: basla = j
            i = j; continue
        if c in '"\'':
            j = i + 1
            while j < n and css[j] != c:
                if css[j] == '\\': j += 1
                j += 1
            i = j + 1; continue
        if c == '{':
            on = re.sub(r'/\*.*?\*/', '', css[basla:i], flags=re.S).strip()
            if on.startswith('@') and not on.startswith(('@font-face', '@page')):
                yigin.append(on); basla = i + 1; i += 1; continue
            j = i + 1; d = 1
            while j < n and d:
                if css.startswith('/*', j): j = yorum(j); continue
                if css[j] in '"\'':
                    q = css[j]; j += 1
                    while j < n and css[j] != q:
                        if css[j] == '\\': j += 1
                        j += 1
                elif css[j] == '{': d += 1
                elif css[j] == '}': d -= 1
                j += 1
            kural.append(dict(sel=on, bs=i + 1, be=j - 1, ctx=list(yigin)))
            i = j; basla = j; continue
        if c == '}':
            if yigin: yigin.pop()
            basla = i + 1
        i += 1
    return kural
def stil_kurallari(css):
    return [r for r in ayristir(css) if not r['sel'].startswith('@') and not any(c.startswith(('@keyframes', '@-webkit-keyframes')) for c in r['ctx'])]
def bildirimler(css):
    """[(kural_no, satir, ozellik, baglam, secici, ofset_baslangic, ofset_bitis)] her !important için"""
    cikti = []
    for no, r in enumerate(stil_kurallari(css)):
        govde = css[r['bs']:r['be']]
        for m in re.finditer(r'(?<![\w-])([a-zA-Z-]+)\s*:[^;{}]*?!important', govde):
            ofs = r['bs'] + m.start(); satir = css.count('\n', 0, ofs) + 1
            cikti.append((no, satir, m.group(1).lower(), ' | '.join(r['ctx']), r['sel'], r['bs'] + m.start(), r['bs'] + m.end()))
    return cikti
if __name__ == '__main__':
    yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'style.css')
    css = open(yol, encoding='utf-8').read()
    b = bildirimler(css)
    print(len(b), "adet !important (kural sayısı:", len({x[0] for x in b}), ")")
    from collections import Counter
    for k, v in Counter(x[3] or '(üst düzey)' for x in b).most_common(): print(f"  {v:4d}  {k}")
    if '--liste' in sys.argv:
        for x in b: print(f"{x[1]}\t#{x[0]}\t{x[2]}\t{' '.join(x[4].split())[:90]}")
