import json, re, sys
P = sys.argv[1]
R = '‏'
def h(t): return R + t + R
FOOT = '<p class="foot">‏משולש ביטחון לגיל השלישי · 13.12.2026‏</p><p class="pg"></p>'
def slide(i, eb, title, body, notes, cls='alt'):
    html = f'<section id="{i}" class="{cls}">\n<p class="n-eb">{h(eb)}</p><h2 class="n-h2">{h(title)}</h2><div class="hm-body">{body}</div>{FOOT}\n<aside>{notes}</aside>\n</section>\n'
    open(f'{P}/slides/{i}.html', 'w').write(html)

IC = {
 'home': '<path d="M8 30 L32 10 L56 30"/><path d="M14 25 V54 H50 V25"/><path d="M27 54 V40 H37 V54"/>',
 'acc': '<circle cx="34" cy="10" r="5"/><path d="M33 19 V36 H46 L52 50"/><path d="M33 26 H44"/><path d="M25 26 A15 15 0 1 0 42 48"/>',
 'split': '<path d="M6 30 L32 10 L58 30"/><path d="M12 25 V54 H52 V25"/><path d="M32 22 V54" stroke-dasharray="4 4"/><path d="M40 36 H46 M18 36 H24"/>',
 'swap': '<path d="M10 22 H52 L43 13"/><path d="M54 42 H12 L21 51"/>',
 'bld': '<rect x="14" y="8" width="36" height="48"/><path d="M22 18h6M36 18h6M22 28h6M36 28h6M22 38h6M36 38h6"/><path d="M28 56 V47 H36 V56"/>',
 'cash': '<rect x="6" y="16" width="52" height="32" rx="3"/><circle cx="32" cy="32" r="8"/><path d="M14 24 V40 M50 24 V40"/>',
}
def ic(k, s=72): return f'<svg class="hm-ic" viewBox="0 0 64 64" width="{s}" height="{s}">{IC[k]}</svg>'
ARR = '<svg class="hm-arr" viewBox="0 0 48 48" width="48" height="48"><path d="M40 24 H10 M20 13 L9 24 L20 35"/></svg>'

# 1. how we reflect
steps = [('1','מה יש','הנכסים ושוויים'),('2','מה זורם','כמה נכנס מול כמה יוצא'),('3','מה חסר','הפער בכל חודש')]
b = '<div class="rrow" style="gap:16px;align-items:center;margin-top:24px">'
for k,(n,t,s) in enumerate(steps):
    if k: b += ARR
    b += f'<div class="hm-step in" style="--i:{k}"><p class="hm-n">{n}</p><p class="hm-t">{h(t)}</p><p class="hm-s">{h(s)}</p></div>'
b += '</div><div class="rd-bar in" style="--i:3;margin-top:40px;justify-content:center"><p style="font-size:36px">‏רק אחרי שהתמונה ברורה, בוחרים פתרון מימון.‏</p></div>'
slide('hm-how','הבית · שיראל פרגר','איך משקפים את התמונה?',b,
 'דקה וחצי, שיראל. אחרי שראינו את הנכסים ואת ההכנסות וההוצאות: כך אני משקף ללקוח את המצב, בשלושה צעדים. מה יש: הנכסים והשווי שלהם. מה זורם: כמה נכנס מול כמה יוצא. מה חסר: הפער בכל חודש, ולכמה שנים. רק כשהתמונה הזאת מונחת על השולחן, בוחרים פתרון. לא מתחילים מהמוצר.')

# 2. solutions map
tiles = [('home','שיפוץ והתאמת הבית'),('acc','נגישות'),('split','חלוקת נכס והשכרה'),('swap','מכירה וקנייה'),('bld','מעבר לדיור מוגן'),('cash','קצבה חודשית מהנכס')]
b = '<div class="hm-grid">'
for k,(i,t) in enumerate(tiles):
    b += f'<div class="hm-tile in" style="--i:{k}">{ic(i,88)}<p>{h(t)}</p></div>'
b += '</div>'
slide('hm-map','הבית · פתרונות מימון','פתרונות מימון לגיל השלישי',b,
 'חצי דקה, שיראל. מפה של מה שנעבור עליו: הבית הוא בדרך כלל הנכס הגדול של המשפחה, ויש כמה דרכים לגרום לו לעבוד בשבילכם. שיפוץ והתאמה, נגישות, חלוקה והשכרה, מכירה וקנייה, מעבר לדיור מוגן, וקצבה חודשית מהנכס. בכל אחד מהם נשאל: מאיפה הכסף, ובאיזה כלי.', cls='')

# 3. mortgage vs loan
rows = [('ריבית','בדרך כלל נמוכה יותר','בדרך כלל גבוהה יותר'),('תקופה','ארוכה','קצרה'),('החזר חודשי','נמוך יותר','גבוה יותר'),('בטוחה','שעבוד הדירה','בלי שעבוד'),('תהליך','שמאות ואישורים','מהיר ופשוט')]
b = '<div class="hm-vs in" style="--i:0"><div class="rrow hm-vr hm-vh"><p class="hm-vl"></p><p>‏משכנתא לכל מטרה‏</p><p>‏הלוואה‏</p></div>'
for l,m,s in rows:
    b += f'<div class="rrow hm-vr"><p class="hm-vl">{h(l)}</p><p>{h(m)}</p><p>{h(s)}</p></div>'
b += '</div><div class="rd-bar in" style="--i:1;margin-top:24px"><p>‏למה:‏</p><p class="hm-chip">‏שיפוצים‏</p><p class="hm-chip">‏התאמות נגישות‏</p><p class="hm-chip">‏חלוקת נכס והשכרה‏</p><p class="hm-chip">‏היתרים ואדריכלות‏</p></div>'
slide('hm-vs','הבית · שיראל פרגר','משכנתא או הלוואה?',b,
 '2 דקות, שיראל. לשיפוץ, להתאמות נגישות, לחלוקת הנכס ולהיתרים ואדריכל אפשר לממן בשתי דרכים. משכנתא לכל מטרה: ריבית בדרך כלל נמוכה יותר ותקופה ארוכה, ולכן החזר חודשי נמוך, אבל הדירה משועבדת והתהליך כולל שמאות ואישורים. הלוואה: מהירה ופשוטה, בלי שעבוד, אבל ריבית גבוהה יותר ותקופה קצרה, ולכן החזר גבוה. כלל אצבע: סכום גדול ותקופה ארוכה מתאימים למשכנתא; סכום קטן ודחוף מתאים להלוואה. בגיל השלישי הבנק בודק גם את הגיל בסוף התקופה ואת ההכנסה מהפנסיה, ולכן כדאי לבדוק את שני המסלולים לפני שמתחילים בעבודות.')

# 4. accessibility
items = ['מעלון או מעלית','מקלחת נגישה','רמפות ומאחזים','הרחבת פתחים','מעבר לקומת קרקע']
b = '<div class="rrow" style="gap:40px;align-items:stretch"><div class="ccol f2" style="gap:14px">'
for k,t in enumerate(items):
    b += f'<p class="hm-li in" style="--i:{k}">{h(t)}</p>'
b += '</div><div class="nc acc f1 in" style="--i:5;justify-content:center;gap:16px"><h3 style="font-size:40px">‏איך מממנים?‏</h3><p class="hm-li2">‏משכנתא לכל מטרה‏</p><p class="hm-li2">‏הלוואה‏</p><p class="hm-li2">‏בדיקת זכאות לסיוע‏</p></div></div>'
slide('hm-access','הבית · נגישות','פתרונות נגישות בבית',b,
 'דקה וחצי, שיראל. התאמות שמאפשרות להישאר בבית לאורך שנים: מעלון או מעלית, מקלחת נגישה, רמפות ומאחזים, הרחבת פתחים, ולפעמים מעבר לדירה בקומת קרקע. המימון: משכנתא לכל מטרה או הלוואה, לפי הסכום, כמו בשקף הקודם. ולפני שמממנים, לבדוק זכאות לסיוע, למשל דרך הביטוח הסיעודי או הגורמים הממשלתיים הרלוונטיים. לאמת לפני הוובינר מה הזכאויות העדכניות.')

# 5. split & rent
steps = [('אדריכל ותכנון',''),('היתר בנייה',''),('מימון השיפוץ',''),('שכירות חודשית','')]
b = '<div class="rrow" style="gap:14px;align-items:center;margin-top:16px">'
for k,(t,_) in enumerate(steps):
    if k: b += ARR
    acc = ' hm-last' if k==3 else ''
    b += f'<div class="hm-step{acc} in" style="--i:{k}"><p class="hm-n" style="font-size:56px">{k+1}</p><p class="hm-t" style="font-size:38px">{h(t)}</p></div>'
b += '</div><div class="rd-bar in" style="--i:4;margin-top:40px;justify-content:center"><p style="font-size:36px">‏המטרה: שהשכירות תכסה את ההחזר, ותשאיר עודף.‏</p></div>'
slide('hm-split','הבית · חלוקה והשכרה','חלוקת הנכס והשכרה',b,
 '2 דקות, שיראל. בית גדול שאפשר לחלק: יחידה אחת לכם, יחידה אחת להשכרה. ארבעה שלבים: אדריכל שבודק מה אפשרי, היתר בנייה, מימון השיפוץ (משכנתא או הלוואה, לפי השקף הקודם), ואז שכירות חודשית. המטרה: שהשכירות תכסה את ההחזר החודשי ותשאיר עודף. לבדוק מראש: היתכנות תכנונית, עלויות, ומסלול המס על הכנסה משכירות. אין כאן התחייבות לתוצאה; כל נכס נבדק לגופו.')

# 6. sell & buy
cols = [('מוכרים','את הבית הגדול'),('קונים','דירה קטנה ונגישה'),('היתרה','להכנסה, לביטחון, לעזרה לילדים')]
b = '<div class="rrow" style="gap:14px;align-items:stretch;margin-top:16px">'
for k,(t,s) in enumerate(cols):
    if k: b += ARR
    acc = ' hm-last' if k==2 else ''
    b += f'<div class="hm-step{acc} in" style="--i:{k}"><p class="hm-t" style="font-size:52px">{h(t)}</p><p class="hm-s">{h(s)}</p></div>'
b += '</div><div class="rd-bar in" style="--i:3;margin-top:40px"><p>‏לבדוק בדרך:‏</p><p class="hm-chip">‏הלוואת גישור‏</p><p class="hm-chip">‏מס שבח‏</p><p class="hm-chip">‏מס רכישה‏</p><p class="hm-chip">‏עלויות מעבר‏</p></div>'
slide('hm-move','הבית · מכירה וקנייה','מכירה וקנייה: בית שמתאים לגיל',b,
 '2 דקות, שיראל. מוכרים את הבית הגדול, קונים דירה קטנה ונגישה, והיתרה משמשת להכנסה, לביטחון או לעזרה לילדים. בדרך יש ארבעה דברים לבדוק: הלוואת גישור, אם קונים לפני שהמכירה נסגרה; מס שבח על המכירה ומס רכישה על הקנייה (לבדוק זכאות לפטורים עם עו״ד סהר); ועלויות המעבר עצמו. כדאי לחשב את היתרה נטו לפני שמחליטים.')

# 7. assisted living
opts = [('1','למכור את הדירה','הכסף משלם את הפיקדון'),('2','להשכיר ולשעבד','משכנתא לפיקדון, והשכירות משלמת את ההחזר'),('3','משכנתא הפוכה','כסף מהבית, בלי החזר חודשי')]
b = '<div class="rrow" style="gap:24px">'
for k,(n,t,s) in enumerate(opts):
    b += f'<div class="nc f1 in" style="--i:{k};gap:12px;padding:32px"><p class="hm-n" style="font-size:56px;text-align:right">{n}</p><h3 style="font-size:42px">{h(t)}</h3><p style="font-size:30px">{h(s)}</p></div>'
b += '</div><p class="n-warn in" style="--i:3;font-size:32px;margin-top:36px">‏הפיקדון נשחק כ-<span class="ltr">3%–5%</span> בשנה. קוראים את החוזה לפני שחותמים.‏</p>'
slide('hm-senior','הבית · דיור מוגן','מעבר לדיור מוגן: מאיפה הפיקדון?',b,
 '2 דקות, שיראל. דיור מוגן דורש פיקדון גבוה בכניסה. שלוש דרכים לממן אותו מהבית: למכור את הדירה; להשכיר את הדירה ולשעבד אותה, כלומר משכנתא שמממנת את הפיקדון, והשכירות משלמת את ההחזר החודשי, כך שהדירה נשארת במשפחה; או משכנתא הפוכה, בלי החזר חודשי. חשוב: הפיקדון נשחק בכל שנה, בדרך כלל 3% עד 5% בשנה עד כ-15 שנה (כמו בשקף ההוצאות). לבדוק בחוזה את קצב השחיקה ומה מוחזר ליורשים.')

# 8. monthly income from the home
opts = [('cash','משכנתא הפוכה','סכום חד-פעמי או קצבה'),('split','השכרה','של חלק מהבית, או של כולו'),('swap','מכירה וקנייה קטנה','היתרה הופכת להכנסה')]
b = '<div class="rrow" style="gap:24px">'
for k,(i,t,s) in enumerate(opts):
    b += f'<div class="nc f1 in" style="--i:{k};gap:14px;padding:36px;align-items:center;text-align:center">{ic(i,88)}<h3 style="font-size:42px;text-align:center">{h(t)}</h3><p style="font-size:30px;text-align:center">{h(s)}</p></div>'
b += '</div><div class="rd-bar in" style="--i:3;margin-top:36px;justify-content:center"><p style="font-size:34px">‏על משכנתא הפוכה, בהרחבה בשקף הבא.‏</p></div>'
slide('hm-income','הבית · קצבה מהנכס','קצבה חודשית נוספת, על חשבון הבית',b,
 'דקה, שיראל. כשהפנסיה לא מספיקה והבית שווה הרבה, יש שלוש דרכים להפוך אותו להכנסה חודשית: משכנתא הפוכה, שאפשר לקבל כסכום חד-פעמי או כקצבה; השכרה של חלק מהבית או של כולו; או מכירה וקנייה של דירה קטנה, והיתרה הופכת להכנסה. מכאן עוברים לשקף המרכזי: משכנתא הפוכה.')

# retitle moved slides
f = f'{P}/slides/rd-assets.html'; s = open(f).read()
s = s.replace('‏הצוואה · רשימת הנכסים‏','‏הבית · תמונת הנכסים‏').replace('‏רשימת הנכסים והמטלטלין: מה יש, על שם מי, ולמי יעבור‏','‏תמונת הנכסים: מה יש לכם, ועל שם מי‏')
s = re.sub(r'<aside>.*?</aside>', '<aside>2 דקות, שיראל. לפני שמדברים על מימון, שמים על השולחן את כל מה שיש: נדל״ן, כסף וחסכונות, מטלטלין, עסקים וזכויות, וגם החובות. לכל פריט רושמים על שם מי הוא, איפה המסמך, שווי משוער ולמי תרצו שיעבור. אותה רשימה תשמש גם בחלק הצוואה אצל עו״ד סהר. הרשימה המלאה נמצאת במפת הדרך שתישלח במייל.</aside>', s, flags=re.S)
open(f,'w').write(s)
f = f'{P}/slides/rd-money.html'; s = open(f).read()
s = s.replace('‏הפנסיה · תמונת הכסף‏','‏הבית · הכנסות והוצאות‏')
s = re.sub(r'<aside>.*?</aside>', '<aside>2 דקות, שיראל. ארבע שאלות שכל משפחה עונה עליהן, כמו במחשבון שבמפת הדרך: כמה נכנס, כמה יוצא, כמה חובות, ומה צפוי בפרישה. אצל משפחת לוי (להמחשה): 7,200 נכנס, 9,500 יוצא, בלי חובות, וצפי של 7,200 בפרישה. חסר 2,300 בחודש, כ-552 אלף ₪ לאורך 20 שנה. דורון ירחיב בחלק שלו על הפער בפנסיה. מכאן: ההוצאות הגדולות שמגיעות עם הגיל.</aside>', s, flags=re.S)
open(f,'w').write(s)

d = json.load(open(f'{P}/deck.json'))
o = [x for x in d['order'] if x not in ('rd-assets','rd-money')]
i = o.index('q-home')
o[i+1:i+1] = ['rd-assets','rd-money','costs','hm-how','hm-map','hm-vs','hm-access','hm-split','hm-move','hm-senior','hm-income']
o = [x for k,x in enumerate(o) if not (x=='costs' and k>o.index('costs'))]
d['order'] = o
d['sections']['s2']['description'] = 'הבית: תמונת מצב, פתרונות מימון ומשכנתא הפוכה (שיראל, 20:10–20:22)'
json.dump(d, open(f'{P}/deck.json','w'), ensure_ascii=False)
print(o, len(o))

css = open(f'{P}/deck.css').read()
css = css.split('/* v4')[0].rstrip() + '''

/* v4: home financing slides */
.hm-step{flex:1;background:var(--cream);border:1.5px solid #D5DFEA;border-top:6px solid var(--royal);border-radius:4px;padding:36px 28px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.hm-step.hm-last{border-top-color:var(--accent);background:#E3F6F8}
.hm-step p{text-align:center}
.hm-n{font-size:88px;font-weight:800;color:var(--royal);line-height:1}
.hm-t{font-size:48px;font-weight:700;color:var(--ink);line-height:1.15}
.hm-s{font-size:30px;color:var(--body);line-height:1.3}
.hm-arr{flex:none;fill:none;stroke:var(--accent);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.hm-ic{fill:none;stroke:var(--royal);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;flex:none}
.hm-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px;margin-top:16px;direction:rtl}
.hm-tile{background:var(--paper);border:1.5px solid #D5DFEA;border-top:6px solid var(--royal);border-radius:4px;padding:36px 24px;display:flex;flex-direction:column;align-items:center;gap:20px}
.hm-tile p{font-size:40px;font-weight:700;color:var(--ink);text-align:center;line-height:1.2}
.hm-vs{display:flex;flex-direction:column;border:1.5px solid #D5DFEA;border-radius:4px;background:var(--cream)}
.hm-vr{gap:0;border-top:1px solid #D5DFEA}
.hm-vr:first-child{border-top:none}
.hm-vr p{flex:1;font-size:32px;color:var(--ink);padding:16px 28px;text-align:center}
.hm-vr p.hm-vl{flex:none;width:280px;text-align:right;font-weight:700;color:var(--royal);background:var(--paper)}
.hm-vh p{font-size:38px;font-weight:800;color:#fff;background:var(--royal)}
.hm-vh p.hm-vl{background:var(--royal)}
.hm-chip{font-size:28px;font-weight:600;color:#fff;background:rgba(255,255,255,0.12);border:1.5px solid rgba(255,255,255,0.35);padding:6px 18px;border-radius:2px}
.rd-bar p.hm-chip{font-size:28px;font-weight:600}
.hm-li{font-size:40px;font-weight:600;color:var(--ink);background:var(--cream);border:1.5px solid #D5DFEA;border-right:8px solid var(--accent);border-radius:4px;padding:18px 28px}
.hm-li2{font-size:32px;font-weight:600;color:var(--ink);padding:12px 0;border-top:1px solid #D5DFEA}

.hm-body{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:24px}
.hm-tile{padding:52px 24px}.hm-tile p{font-size:44px}
.hm-step{padding:52px 28px}
.hm-vr p{font-size:34px;padding:14px 28px}.hm-vh p{font-size:38px}
.hm-li{font-size:44px;padding:22px 32px}.hm-li2{font-size:38px;padding:16px 0}
.hm-body .nc p{font-size:34px}
'''
open(f'{P}/deck.css','w').write(css)
