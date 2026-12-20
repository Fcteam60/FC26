#!/usr/bin/env python3
"""Aşama 2 / Adım A: style.css içindeki birebir aynı değerleri ortak değişkenlere bağlar.
Kullanım: python3 arac/token_cevir.py [--uygula] [--esik-renk 6]
Yalnızca değer değişkene çevrilir, hiçbir değer değişmez. Veri dökümü: arac/cikti/deger-dokumu.json"""
import re, sys, json, collections, argparse, pathlib
ap=argparse.ArgumentParser(); ap.add_argument('--uygula',action='store_true'); ap.add_argument('--esik-renk',type=int,default=6)
ap.add_argument('--yazi-sadece',default='',help='hata ayıklama: yalnızca bu yazı boyutlarını çevir');ap.add_argument('--kategoriler',default='yazi,kose,bosluk,renk',help='yalnızca bunları çevir (hata ayıklama için)')
a=ap.parse_args(); KAT=set(a.kategoriler.split(','))
kok=pathlib.Path(__file__).resolve().parent.parent
yol=kok/'style.css'; css=yol.read_text(encoding='utf8')
BASLIK='/* ORTAK TASARIM DEĞERLERİ (Aşama 2) */'
if BASLIK in css: sys.exit('Zaten uygulanmış.')
# url(...) içeriği (yazı tipi base64) hiç işlenmesin
maske=[]
def m(x): maske.append(x.group(0)); return f'\x00{len(maske)-1}\x00'
src=re.sub(r'url\([^)]*\)',m,css)

def sayi(s): # '11.50'->'11.5'
    s=s.rstrip('0').rstrip('.') if '.' in s else s
    return s
def ad(n): return sayi(n).replace('.','p')
def bol(v): # üst düzey boşluk ayrımı
    out,d,cur=[],0,''
    for ch in v:
        if ch=='(' : d+=1
        if ch==')' : d-=1
        if ch.isspace() and d==0:
            if cur: out.append(cur); cur=''
        else: cur+=ch
    if cur: out.append(cur)
    return out
def imp(v):
    k=re.search(r'\s*!important\s*$',v)
    return (v[:k.start()],k.group(0)) if k else (v,'')

kullanim=collections.defaultdict(collections.Counter)
tokenler={}  # ad -> değer
def tok(grup,deger,ad_):
    kullanim[grup][deger]+=1; tokenler[ad_]=deger; return f'var({ad_})'

RENK_ON=re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\(")

# ---- 0. Ön kontrol: tarayıcının geçersiz saydığı (yok sayılan) bildirimlere dokunma.
# Geçersiz bildirim değişkenle yazılırsa "hesaplama anında geçersiz" olur ve önceki geçerli değeri ezer.
ILGILI=re.compile(P_ALL:=r'([{;]\s*)((?!--)[a-z-]+)(\s*:\s*)([^;{}]*)')
adaylar=set()
for mm in ILGILI.finditer(src):
    ozel,deger=mm.group(2),imp(mm.group(4))[0].strip()
    if re.fullmatch(r'font-size|font|border-radius|border-(?:top|bottom)-(?:left|right)-radius|padding(?:-[a-z]+)?|margin(?:-[a-z]+)?|gap|row-gap|column-gap',ozel) or RENK_ON.search(deger):
        adaylar.add((ozel,deger))
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    br=pw.chromium.launch(); sf=br.new_page()
    liste=sorted(adaylar)
    sonuc=sf.evaluate("l=>l.map(([p,v])=>CSS.supports(p,v))",liste)
    br.close()
GECERSIZ={k for k,ok in zip(liste,sonuc) if not ok}
print('geçersiz (zaten yok sayılan) bildirim:',len(GECERSIZ))

PX=re.compile(r'^(\d+(?:\.\d+)?)px$')
def fs(v):
    v,s=imp(v); 
    def f(mm):
        n=sayi(mm.group(1))
        if a.yazi_sadece and n not in a.yazi_sadece.split(','): return mm.group(0)
        return tok('yazi',n+'px',f'--fs-{ad(n)}')
    # font shorthand'ta ilk px değeri; font-size'ta tüm değer
    return re.sub(r'(?<![\w.#-])(\d+(?:\.\d+)?)px(?=/|\s|$)',f,v,count=1)+s
def rad(v):
    v,s=imp(v); out=[]
    for t in bol(v):
        mm=PX.match(t)
        if mm and float(mm.group(1))>=2:
            n=sayi(mm.group(1)); out.append(tok('kose',n+'px',f'--r-{ad(n)}'))
        else: out.append(t)
    return ' '.join(out)+s
def sp(v):
    v,s=imp(v); out=[]
    for t in bol(v):
        mm=PX.match(t)
        if mm and 2<=float(mm.group(1))<=24:
            n=sayi(mm.group(1)); out.append(tok('bosluk',n+'px',f'--sp-{ad(n)}'))
        else: out.append(t)
    return ' '.join(out)+s

# ---- 1. yazı, köşe, boşluk
GOZLEM=set(); ATLANAN=collections.Counter()
def uygula(rx,fn,metin):
    def f(mm):
        ozel,deger=mm.group(2),mm.group(4)
        v,_=imp(deger)
        GOZLEM.add((ozel,v.strip()))
        if (ozel,v.strip()) in GECERSIZ:
            ATLANAN[(ozel,v.strip())]+=1; return mm.group(0)
        return mm.group(1)+mm.group(2)+mm.group(3)+fn(deger)
    return re.sub(rx,f,metin)
P=r'([{;]\s*)(%s)(\s*:\s*)([^;{}]*)'
src2=uygula(P%'font-size|font',fs,src) if 'yazi' in KAT else src
if 'kose' in KAT: src2=uygula(P%r'border-radius|border-(?:top|bottom)-(?:left|right)-radius',rad,src2)
if 'bosluk' in KAT: src2=uygula(P%r'padding(?:-[a-z]+)?|margin(?:-[a-z]+)?|gap|row-gap|column-gap',sp,src2)

# ---- 2. renk: yalnızca kullanım sayısı eşiği geçenler, özel değişken tanımları hariç
RENK=re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\(\s*[\d.\s,%/]+\)')
def norm(c):
    c=c.lower().replace(' ','')
    if c[0]=='#':
        if len(c)==4: c='#'+''.join(x*2 for x in c[1:])
        return c
    mm=re.match(r'rgba?\((\d+),(\d+),(\d+)(?:,([\d.]+))?\)$',c)
    if not mm: return None
    r,g,b,al=mm.groups()
    if al is None or float(al)==1: return f'rgb({r},{g},{b})' if al is None else f'rgb({r},{g},{b})'
    return f'rgba({r},{g},{b},{sayi(al).lstrip("0") or "0"})'
def renk_ad(n):
    if n.startswith('#'): return '--k-'+n[1:]
    nums=re.findall(r'[\d.]+',n)
    if n.startswith('rgba'): return '--k-'+'-'.join(nums[:3])+'-a'+nums[3].lstrip('.').replace('.','p')
    return '--k-'+'-'.join(nums)
R=r'([{;]\s*)((?!--)[a-z-]+)(\s*:\s*)([^;{}]*)'
sayac=collections.Counter()
def say(mm):
    for c in RENK.findall(mm.group(4)):
        n=norm(c)
        if n: sayac[n]+=1
    return mm.group(0)
re.sub(R,say,src2)
secilen={n for n,k in sayac.items() if k>=a.esik_renk} if 'renk' in KAT else set()
def rn(v):
    v,s=imp(v)
    def f(mm):
        n=norm(mm.group(0))
        if n in secilen:
            t='#'+n[1:] if n.startswith('#') else n
            return tok('renk',n,renk_ad(n))
        return mm.group(0)
    return RENK.sub(f,v)+s
src3=uygula(R,rn,src2)

# ---- değişken tanım bloğu
def sirala(k):
    n=tokenler[k]; mm=re.search(r'[\d.]+',k.split('-',3)[-1].replace('p','.')) 
    return (k.split('-')[2] if k.startswith(('--fs','--r-','--sp')) else 'z', float(re.search(r'[\d.]+',n).group(0)) if n[0]!='#' and n[0]!='r' else 0, k)
satir=[]
for pref,bas in (('--fs-','Yazı boyutları'),('--r-','Köşe yuvarlaklıkları'),('--sp-','Boşluklar'),('--k-','Sık kullanılan renkler')):
    ks=[k for k in tokenler if k.startswith(pref)]
    if pref in('--fs-','--r-','--sp-'): ks.sort(key=lambda k:float(re.search(r'[\d.]+',tokenler[k]).group(0)))
    else: ks.sort()
    satir.append(f'/* {bas} */\n'+';'.join(f'{k}:{tokenler[k]}' for k in ks)+';')
blok=f'{BASLIK}\n:root{{\n'+'\n'.join(satir)+'\n}\n'
sonuc=blok+src3
sonuc=re.sub('\x00(\\d+)\x00',lambda mm: maske[int(mm.group(1))],sonuc)

dok={g:dict(c.most_common()) for g,c in kullanim.items()}
dok['renk_esik']=a.esik_renk; dok['renk_toplam_farkli']=len(sayac)
out=kok/'arac/cikti'; out.mkdir(parents=True,exist_ok=True)
(out/'deger-dokumu.json').write_text(json.dumps(dok,ensure_ascii=False,indent=1),encoding='utf8')
print({g:(len(c),sum(c.values())) for g,c in kullanim.items()}, 'renk benzersiz',len(sayac))
print('geçersiz olduğu için atlanan:',sum(ATLANAN.values()),dict(list(ATLANAN.items())[:12]))
print('token sayısı',len(tokenler),'boyut',len(css),'->',len(sonuc))
if a.uygula: yol.write_text(sonuc,encoding='utf8'); print('style.css yazıldı')
