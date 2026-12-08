import json, sys
P=sys.argv[1]; R='‏'
def h(t): return R+t+R
def ic(d,s=80): return f'<svg class="hm-ic" viewBox="0 0 64 64" width="{s}" height="{s}">{d}</svg>'
BANK='<path d="M8 24 L32 10 L56 24 Z"/><path d="M14 28 V48 M26 28 V48 M38 28 V48 M50 28 V48"/><path d="M8 54 H56"/>'
SHIELD='<path d="M32 8 L52 16 V32 C52 44 43 52 32 56 C21 52 12 44 12 32 V16 Z"/><path d="M24 32 L30 38 L41 26"/>'
FIN='<rect x="8" y="20" width="48" height="32" rx="3"/><path d="M24 20 V12 H40 V20"/><path d="M8 34 H56"/>'
pts=['תנאים שונים בכל בנק','הגבלת גיל','בדיקת הכנסות','ערב']
b='<div class="hm-body"><div class="rrow" style="gap:24px;align-items:stretch">'
b+=f'<div class="nc f2 in" style="--i:0;padding:36px;gap:20px"><div class="rrow" style="align-items:center;gap:24px">{ic(BANK,96)}<div class="ccol"><p class="hm-n" style="font-size:72px;text-align:right;color:var(--royal)">4</p><h3 style="font-size:46px">‏בנקים‏</h3></div></div><div class="hm-pts">'
b+=''.join(f'<p class="hm-pt">{h(t)}</p>' for t in pts)+'</div></div>'
b+='<div class="ccol f1" style="gap:24px">'
for k,(d,t) in enumerate([(SHIELD,'חברות ביטוח'),(FIN,'חברות מימון חוץ בנקאיות')]):
    b+=f'<div class="nc acc f1 in" style="--i:{k+1};padding:32px;justify-content:center"><div class="rrow" style="align-items:center;gap:20px">{ic(d,80)}<h3 style="font-size:42px">{h(t)}</h3></div></div>'
b+='</div></div><div class="rd-bar in" style="--i:3;margin-top:32px;justify-content:center"><p style="font-size:34px">‏משווים בין כל הגופים לפני שבוחרים.‏</p></div></div>'
notes='דקה וחצי, שיראל. מי נותן משכנתא הפוכה? שלושה סוגי גופים. ארבעה בנקים, כל אחד בתנאים שונים: יש הגבלת גיל, בודקים הכנסות, ולעיתים דורשים ערב. חברות ביטוח. וחברות מימון חוץ בנקאיות. כל גוף שונה בריבית, בשיעור המימון, בעלויות ובתנאי הפירעון, ולכן משווים בין כולם לפני שבוחרים. לאמת לפני הוובינר את רשימת הגופים ואת התנאים העדכניים.'
open(f'{P}/slides/rm-who.html','w').write(f'<section id="rm-who" class="alt">\n<p class="n-eb">{h("הבית · משכנתא הפוכה")}</p><h2 class="n-h2">{h("משכנתא הפוכה: מי נותן?")}</h2>{b}<p class="foot">‏משולש ביטחון לגיל השלישי · 13.12.2026‏</p><p class="pg"></p>\n<aside>{notes}</aside>\n</section>\n')
d=json.load(open(f'{P}/deck.json')); o=d['order']
if 'rm-who' not in o: o.insert(o.index('rm-main')+1,'rm-who')
json.dump(d,open(f'{P}/deck.json','w'),ensure_ascii=False)
c=open(f'{P}/deck.css').read()
if '.hm-pts' not in c:
    c=c.rstrip()+'\n.hm-pts{display:grid;grid-template-columns:1fr 1fr;gap:16px;direction:rtl}\n.hm-pt{font-size:36px;font-weight:600;color:var(--ink);background:var(--mist);border-right:8px solid var(--royal);padding:16px 24px;border-radius:4px}\n'
    open(f'{P}/deck.css','w').write(c)
print(o.index('rm-who')+1, len(o))
