const pptxgen = require('pptxgenjs');
const fs = require('fs');
const SK = '/root/.claude/skills/synced/a5537acf-8186-4b9f-a684-1168c77828ea_97619628-a050-490f-9695-25139b893304/pptx';
const { applyTheme } = require(SK + '/scripts/apply_theme.js');
const NAVY='0B132B', GREEN='10B981', GOLD='D4AF37', LIGHT='F4F6F8', INK='1F2937', GRAY='64748B', WHITE='FFFFFF', RED='C2410C', NAVY2='1C2541';
const THEME={name:'MoneyOnTheFloor',headFontFace:'Arial',bodyFontFace:'Arial',colors:{dk1:NAVY,lt1:WHITE,dk2:NAVY2,lt2:LIGHT,accent1:GREEN,accent2:GOLD,accent3:RED,accent4:GRAY,accent5:'3B82F6',accent6:INK,hlink:GREEN,folHlink:GRAY}};
const OUT='/home/user/makesense-landing/presentation/mortgage-refi-deck.pptx';
const WA=fs.readFileSync('url.txt','utf8').trim();
const CHAT='https://tinyurl.com/shirelpragerchat';

const pres=new pptxgen();
pres.layout='LAYOUT_16x9'; // 10 x 5.625
pres.rtlMode=true;
pres.theme={headFontFace:'Arial',bodyFontFace:'Arial'};
pres.title='מחזור משכנתה, איחוד הלוואות ואיזון בניהול חוב'; pres.author='שיראל פרגר';
pres.defineSlideMaster({title:'DARK',background:{color:NAVY},slideNumber:{x:0.3,y:5.3,w:0.5,h:0.25,fontFace:'Arial',fontSize:10,color:'6B7280'}});
pres.defineSlideMaster({title:'LIGHT',background:{color:LIGHT},slideNumber:{x:0.3,y:5.3,w:0.5,h:0.25,fontFace:'Arial',fontSize:10,color:'9CA3AF'}});

const base={fontFace:'Arial',rtlMode:true,lang:'he-IL',isTextBox:true,margin:0,align:'right',valign:'middle'};
function T(s,text,o){ s.addText(text,Object.assign({},base,o)); }
function title(s,text,dark){ T(s,text,{x:0.5,y:0.3,w:9,h:1.05,fontSize:32,bold:true,color:dark?WHITE:NAVY,objectName:'Title'}); }
function foot(s,text,dark){ T(s,text,{x:0.5,y:5.15,w:9,h:0.3,fontSize:11,color:dark?'9CA3AF':GRAY,objectName:'Footnote'}); }
function card(s,x,y,w,h,fill,name){ s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x,y,w,h,fill:{color:fill},line:{color:fill,width:0},rectRadius:0.12,shadow:{type:'outer',color:'000000',opacity:0.12,blur:8,offset:2,angle:90},objectName:name||'Card'}); }
function circle(s,x,y,d,fill,txt,fc,fs_){ s.addShape(pres.shapes.OVAL,{x,y,w:d,h:d,fill:{color:fill},line:{color:fill,width:0},objectName:'Badge'}); if(txt) T(s,txt,{x,y,w:d,h:d,align:'center',fontSize:fs_||18,bold:true,color:fc||WHITE}); }

function tile(s,x,y,w,h,num,label,dark,name,nf){ card(s,x,y,w,h,dark?NAVY:WHITE,name); T(s,num,{x:x+0.1,y:y+0.08,w:w-0.2,h:h*0.52,align:'center',fontSize:nf||30,bold:true,color:dark?GREEN:NAVY}); T(s,label,{x:x+0.12,y:y+h*0.56,w:w-0.24,h:h*0.4,align:'center',fontSize:13,color:dark?WHITE:INK}); }
function bar(s,x,y,w,h,labels,values,colors,fmt,fs_){ s.addChart(pres.charts.BAR,[{name:'ערך',labels,values}],{x,y,w,h,barDir:'col',chartColors:colors,showValue:true,dataLabelFormatCode:fmt,dataLabelFontSize:fs_||13,dataLabelFontBold:true,dataLabelFontFace:'Arial',dataLabelColor:INK,dataLabelPosition:'outEnd',valAxisHidden:true,valGridLine:{style:'none'},catGridLine:{style:'none'},catAxisLabelFontSize:12,catAxisLabelFontFace:'Arial',catAxisLabelColor:INK,showLegend:false,valAxisMinVal:0,showTitle:false}); }
function line(s,x,y,w,h,series,colors){ s.addChart(pres.charts.LINE,series,{x,y,w,h,chartColors:colors,lineSize:3,lineDataSymbol:'none',showLegend:true,legendPos:'t',legendFontSize:12,legendFontFace:'Arial',legendColor:INK,catAxisLabelFontSize:10,catAxisLabelFontFace:'Arial',catAxisLabelColor:GRAY,catAxisLabelFrequency:3,valAxisLabelFontSize:10,valAxisLabelFontFace:'Arial',valAxisLabelColor:GRAY,valAxisLabelFormatCode:'#,##0',valGridLine:{color:'E5E7EB',size:0.5},catGridLine:{style:'none'},showTitle:false}); }

// 1
let s=pres.addSlide({masterName:'DARK'});
T(s,[{text:'מחזור משכנתה, ',options:{color:GOLD}},{text:'איחוד הלוואות ואיזון בניהול חוב',options:{color:WHITE}}],{x:0.7,y:1.0,w:8.6,h:2.1,fontSize:42,bold:true,objectName:'Title'});
T(s,'מקרים אמיתיים, ללא פרטים מזהים',{x:0.7,y:3.2,w:8.6,h:0.6,fontSize:20,color:'D1D5DB'});
T(s,'שיראל פרגר · Make Sense · ייעוץ פיננסי ומשכנתאות',{x:0.7,y:4.8,w:8.6,h:0.3,fontSize:13,color:GOLD});
s.addNotes('כל המקרים מבוססים על דוחות Wise וביטוח אמיתיים, ללא שמות, מספרי זהות, פוליסות, כתובות או טלפונים. הסימולציות אינן הצעת בנק.');

// 2
s=pres.addSlide({masterName:'LIGHT'});
title(s,'הלוואה או משכנתה? שני כלים שונים');
card(s,5.1,1.45,4.4,2.5,WHITE,'Card mortgage');
T(s,'משכנתה',{x:5.3,y:1.55,w:4.0,h:0.45,fontSize:22,bold:true,color:'047857'});
T(s,[{text:'מובטחת בנכס',options:{bullet:true,breakLine:true}},{text:'תקופה ארוכה, עד עשרות שנים',options:{bullet:true,breakLine:true}},{text:'ריבית נמוכה יותר',options:{bullet:true,breakLine:true}},{text:'החזר חודשי מפוזר',options:{bullet:true}}],{x:5.3,y:2.05,w:4.0,h:1.8,fontSize:16,color:INK,valign:'top',paraSpaceAfter:5});
card(s,0.5,1.45,4.4,2.5,NAVY,'Card loan');
T(s,'הלוואה צרכנית',{x:0.7,y:1.55,w:4.0,h:0.45,fontSize:22,bold:true,color:GOLD});
T(s,[{text:'בלי בטוחה בנכס',options:{bullet:true,breakLine:true}},{text:'תקופה קצרה',options:{bullet:true,breakLine:true}},{text:'ריבית גבוהה יותר',options:{bullet:true,breakLine:true}},{text:'החזר חודשי גבוה',options:{bullet:true}}],{x:0.7,y:2.05,w:4.0,h:1.8,fontSize:16,color:WHITE,valign:'top',paraSpaceAfter:5});
card(s,0.5,4.1,9,0.9,'FEF3C7','Fact strip');
T(s,'הלוואה לכל מטרה על גבי הנכס: ריבית ממוצעת כ-6.4%, כ-2 נקודות אחוז מעל משכנתה לרכישה',{x:0.7,y:4.1,w:8.6,h:0.9,fontSize:16,bold:true,color:'92400E'});
foot(s,'הגדרות כלליות. נתון 6.4% ופער 2 נק׳: משכנתאן אוקטובר 2026, עמ׳ 7');
s.addNotes('ההבחנה: משכנתה מובטחת בנכס ולכן זולה וארוכה; הלוואה צרכנית קצרה ויקרה. הלוואה שנלקחת על הנכס (לכל מטרה) יקרה יותר ממשכנתה לרכישה: כ-6.4% בממוצע, פער של כ-2 נקודות אחוז (עמ׳ 7 בדוח). ההגדרות הכלליות אינן מתוך המסמכים.');

// 3
s=pres.addSlide({masterName:'LIGHT'});
title(s,'מחזור: להחליף חוב ישן בתמהיל להיום');
const st=[['משכנתה קיימת',WHITE,INK],['בדיקה: ריביות, שנים, מסלולים',WHITE,INK],['תמהיל חדש',GREEN,WHITE]];
[7.0,3.85,0.7].forEach((x,i)=>{ card(s,x,1.55,2.5,1.0,st[i][1],'Step '+(i+1)); T(s,st[i][0],{x:x+0.1,y:1.55,w:2.3,h:1.0,align:'center',fontSize:16,bold:true,color:st[i][2]}); });
[6.55,3.4].forEach(x=>s.addShape(pres.shapes.LEFT_ARROW,{x,y:1.9,w:0.4,h:0.3,fill:{color:GOLD},line:{color:GOLD,width:0},objectName:'Arrow'}));
card(s,5.1,2.85,4.4,2.1,WHITE,'Card when');
T(s,'כדאי לבדוק כש...',{x:5.3,y:2.92,w:4.0,h:0.4,fontSize:16,bold:true,color:'047857'});
T(s,[{text:'הריבית בשוק ירדה',options:{bullet:true,breakLine:true}},{text:'מצב המשפחה או ההכנסות השתנה',options:{bullet:true,breakLine:true}},{text:'יש מסלולים יקרים בתיק',options:{bullet:true}}],{x:5.3,y:3.35,w:4.0,h:1.5,fontSize:15,color:INK,valign:'top',paraSpaceAfter:4});
card(s,0.5,2.85,4.4,2.1,'FEF3C7','Card caution');
T(s,'זהירות',{x:0.7,y:2.92,w:4.0,h:0.4,fontSize:16,bold:true,color:'92400E'});
T(s,[{text:'עמלת פירעון מוקדם בריבית קבועה',options:{bullet:true,breakLine:true}},{text:'הארכת התקופה עלולה לייקר',options:{bullet:true,breakLine:true}},{text:'מחשבים עלות כוללת נטו',options:{bullet:true}}],{x:0.7,y:3.35,w:4.0,h:1.5,fontSize:15,color:'92400E',valign:'top',paraSpaceAfter:4});
foot(s,'עמלת היוון בקבועה: מילון המונחים בדוחות Wise');
s.addNotes('מחזור הוא החלפת חוב קיים בחדש, לא הלוואה נוספת. עמלת פירעון מוקדם (היוון) עשויה לחול במסלולים קבועים כשהריבית בשוק נמוכה מריבית ההלוואה (מילון המונחים בדוח).');

// 4
s=pres.addSlide({masterName:'LIGHT'});
title(s,'משפחה 1: אותו החזר, חיסכון של 247 אלף ₪');
card(s,5.1,1.5,4.4,3.4,WHITE,'Chart card');
T(s,'סך עלות המשכנתה (₪)',{x:5.25,y:1.58,w:4.1,h:0.35,fontSize:13,bold:true,color:GRAY});
bar(s,5.2,1.95,4.2,2.9,['אחרי','לפני'],[2442985,2690564],[GREEN,GRAY],'#,##0');
tile(s,2.9,1.5,2.0,1.6,'8,036','החזר חודשי (לפני: 8,015)',false,'Tile pay',28);
tile(s,0.5,1.5,2.2,1.6,'4.84%','ריבית חזויה (לפני: 5.67%)',false,'Tile rate',28);
card(s,0.5,3.3,4.4,1.6,NAVY,'Callout');
T(s,'מסלול קבוע של 3.25% נשאר כמו שהוא. מחזרים רק את היקר, בלי לגעת בזול',{x:0.7,y:3.3,w:4.0,h:1.6,fontSize:16,bold:true,color:WHITE});
foot(s,'סימולציית יועץ, תחזית בנק ישראל, אינה הצעת בנק. סיום ללא שינוי: 03/2052. ללא עמלות פירעון מוקדם');
s.addNotes('מקור: דוח מיחזור פנימי 09.11.2026. ההחזר עלה ב-21 ₪ בלבד, העלות הכוללת ירדה ב-247,579 ₪ והריבית החזויה מ-5.67% ל-4.84%. נשאר מסלול קבוע 474 אלף ב-3.25%; נוספו שלושה מסלולים (פריים 4.25%, משתנה 4.50% כל 18 חודשים, קבועה 4.70%). הדוח לא כולל עמלות פירעון מוקדם.');

// 5
s=pres.addSlide({masterName:'LIGHT'});
title(s,'משפחה 2: ההחזר הראשון נמוך, העלות גבוהה ב-169 אלף ₪');
const ex=[4973,5065,5328,5412,5490,5563,5632,5762,5825,5885,5948,6007,6082,6143,6205,6265,6327,6393,6460,6524,5171,5209,3870,3910,3951,3993,4035];
const pr=[5148,5207,5327,5372,5454,5484,5536,5555,5584,5593,5611,5616,5623,5627,5632,5633,5634,5635,5637,5636,5637,5637,4024,1761,1761,0,0];
const yrs=[];for(let y=2026;y<=2052;y++)yrs.push(String(y));
card(s,3.9,1.5,5.6,3.4,WHITE,'Chart card');
T(s,'החזר חודשי לאורך השנים (₪)',{x:4.05,y:1.55,w:5.3,h:0.35,fontSize:13,bold:true,color:GRAY});
line(s,4.0,1.9,5.4,2.95,[{name:'משכנתה קיימת',labels:yrs,values:ex},{name:'מחזור מוצע',labels:yrs,values:pr}],[GRAY,GREEN]);
tile(s,0.5,1.5,3.2,1.05,'1,536,860','סך עלות מוצע (קיים: 1,705,844)',true,'Tile total',24);
tile(s,0.5,2.7,3.2,1.05,'0 ₪','הצמדה חזויה (קיים: 118,495)',false,'Tile index',24);
tile(s,0.5,3.9,3.2,1.0,'05/2051','סיום (קיים: 12/2052)',false,'Tile end',24);
foot(s,'סימולציית יועץ, תחזית בנק ישראל, אינה הצעת בנק · החזר ראשון: 5,041 מול 5,166 ₪');
s.addNotes('מקור: סימולציית משכנתא 06.11.2026. החזר חודשי ראשון: קיימת 5,041 מול מוצע 5,166 (+126). אבל ההחזר המקסימלי הוא 6,524 בקיימת ו-5,638 במוצע, העלות הכוללת 1,705,844 מול 1,536,860 (פער 168,984, כ-9.9%), ההצמדה החזויה 118,495 מול אפס, והחזר לכל שקל 1.90 מול 1.71. כל השנים הראשונות: ההחזר המוצע גבוה מעט, ובהמשך הקיים עולה מעליו.');

// 6
s=pres.addSlide({masterName:'LIGHT'});
title(s,'משפחה 3: 250 ₪ יותר בחודש, חיסכון של עד 88 אלף ₪');
card(s,4.9,1.5,4.6,3.4,WHITE,'Chart card');
T(s,'סך עלות המשכנתה (₪)',{x:5.05,y:1.58,w:4.3,h:0.35,fontSize:13,bold:true,color:GRAY});
bar(s,5.0,1.95,4.4,2.9,['מחזור + הקפאות','מחזור','קיימת'],[1087652,1120416,1175667],[GREEN,'34D399',GRAY],'#,##0',12);
tile(s,2.7,1.5,2.0,1.6,'252 ₪','תוספת בהחזר החודשי (מ-6,707 ל-6,959)',false,'Tile pay',26);
tile(s,0.5,1.5,2.0,1.6,'17.7','שנים, ללא שינוי בתקופה',false,'Tile term',28);
card(s,0.5,3.3,4.2,1.6,NAVY,'Callout');
T(s,'5 מתוך 10 המסלולים קטנים ונגמרים תוך 2.7 שנים. ריבוי מסלולים מקשה על ניהול',{x:0.7,y:3.3,w:3.8,h:1.6,fontSize:15,bold:true,color:WHITE});
foot(s,'סימולציית יועץ, אינה הצעת בנק · חיסכון: 55,251 במחזור ו-88,015 במחזור עם הקפאות');
s.addNotes('מקור: סימולציית מחזור 25.10.2026. קיימת: 10 מסלולים (משתנה צמודה, שלושה פריים וקבועות לא צמודות, מהן חמש קטנות של 32 חודשים). החזר חודשי 6,707 מול 6,961 ו-6,959; עלות 1,175,667 מול 1,120,416 ו-1,087,652; החזר לכל שקל 1.43 מול 1.36 ו-1.32; תקופה זהה 17.67 שנים. "הקפאות" כפי שהוגדר בדוח המקורי; לבדוק איתך משמעות לפני הצגה.');

// 7
s=pres.addSlide({masterName:'LIGHT'});
title(s,'איחוד הלוואות: החזר נמוך אינו תמיד חיסכון');
const hc={bold:true,color:WHITE,fill:{color:NAVY},fontSize:14,align:'center',valign:'middle'};
const lc={bold:true,color:INK,fontSize:14,align:'right',valign:'middle',fill:{color:WHITE}};
const cc=(c,f)=>({color:c||INK,fontSize:15,align:'center',valign:'middle',fill:{color:f||WHITE},bold:true});
s.addTable([
 [{text:'סך תשלומים',options:hc},{text:'החזר חודשי',options:hc},{text:'אפשרות (100,000 ₪)',options:hc}],
 [{text:'124,550 ₪',options:cc()},{text:'2,076 ₪',options:cc()},{text:'הלוואה קיימת: 9%, 5 שנים',options:lc}],
 [{text:'151,836 ₪ (יקר ב-27,286)',options:cc('B91C1C','FEE2E2')},{text:'633 ₪',options:cc()},{text:'איחוד: 4.5%, 20 שנה',options:lc}],
 [{text:'111,858 ₪ (חיסכון 12,692)',options:cc('065F46','D1FAE5')},{text:'1,864 ₪',options:cc()},{text:'איחוד: 4.5%, 5 שנים',options:lc}]
],{x:0.5,y:1.5,w:9,colW:[3.3,2.2,3.5],rowH:0.55,rtlMode:true,fontFace:'Arial',border:{type:'solid',color:'D1D5DB',pt:1},objectName:'Consolidation table'});
card(s,0.5,3.9,4.4,1.05,'FEF3C7','Warn 1');
T(s,'החזר נמוך ב-1,443 ₪ לחודש, ויקר ב-27 אלף ₪ סך הכול',{x:0.7,y:3.9,w:4.0,h:1.05,fontSize:15,bold:true,color:'92400E'});
card(s,5.1,3.9,4.4,1.05,NAVY,'Warn 2');
T(s,'חוב צרכני הופך לחוב מובטח בנכס. זה סיכון, לא רק מספר',{x:5.3,y:3.9,w:4.0,h:1.05,fontSize:15,bold:true,color:WHITE});
foot(s,'המחשה חישובית בלבד, לא מקרה לקוח. ריביות להמחשה, לוח שפיצר, ללא עמלות');
s.addNotes('חישוב שלי: שפיצר, 100,000 ₪. 9% ל-60 חודשים: 2,076 ₪ ו-124,550 ₪. 4.5% ל-240 חודשים: 633 ₪ ו-151,836 ₪. 4.5% ל-60 חודשים: 1,864 ₪ ו-111,858 ₪. הריביות הן הנחות להמחשה. המסר: איחוד שמאריך מקטין החזר ומגדיל עלות; איחוד שמשאיר את התקופה קצרה יכול לחסוך.');

// 8
s=pres.addSlide({masterName:'LIGHT'});
title(s,'גם ביטוח המשכנתה צריך איזון');
const yy=[];for(let y=2027;y<=2046;y++)yy.push(String(y));
const A=[962,1030,1415,1831,2309,2808,3368,4120,4295,4434,4756,4895,4952,4890,4720,4447,4051,3533,2848,2023];
const B=[863,1120,1243,1970,2186,3152,3457,3825,6509,7439,8429,9570,10792,12121,13598,15265,17098,19161,20512,21970];
card(s,3.9,1.5,5.6,3.4,WHITE,'Chart card');
T(s,'פרמיה חודשית לזוג (₪), בתחילת כל שנה',{x:4.05,y:1.55,w:5.3,h:0.35,fontSize:13,bold:true,color:GRAY});
line(s,4.0,1.9,5.4,2.95,[{name:'פוליסה א׳: סכום ביטוח יורד',labels:yy,values:A},{name:'פוליסה ב׳: סכום קבוע',labels:yy,values:B}],[NAVY,RED]);
tile(s,0.5,1.5,3.2,1.05,'962 ₪','פוליסה א׳ היום (ב׳: 863 ₪)',false,'Tile today',24);
tile(s,0.5,2.7,3.2,1.05,'2034','ב׳ זולה יותר עד כאן',false,'Tile cross',24);
tile(s,0.5,3.9,3.2,1.0,'23,561','₪ לחודש בב׳ ב-2046',true,'Tile peak',24);
foot(s,'חישוב שלי מלוחות הפרמיות במדד היום. הכיסוי שונה: בא׳ יורד עם החוב, בב׳ 1.05 מיליון קבוע');
s.addNotes('חישוב שלי מלוחות הפרמיות בשתי הפוליסות של אותה משפחה (במדד נוכחי, לפני הצמדה). פוליסה א׳: 962 ₪ היום, שיא כ-4,950 ₪ ב-2038, ואז יורדת; סכום הביטוח יורד מכ-1.05 מיליון לכ-63 אלף ב-2046. פוליסה ב׳: 863 ₪ היום, סכום קבוע 1.05 מיליון, ופרמיה שעולה עד כ-23,561 ₪ בחודש באוקטובר 2046. סך הפרמיות עד תום התקופה: כ-0.83 מיליון ₪ בא׳ מול כ-2.45 מיליון ₪ בב׳, אם לא משנים כלום. הכיסויים אינם זהים ולכן אין כאן המלצה על פוליסה. שים לב: לפי המסמכים שתי הפוליסות קיימות אצל אותה משפחה ושתיהן משועבדות; לוודא אם זו החלפה לפני הצגה.');

// 9
s=pres.addSlide({masterName:'LIGHT'});
title(s,'איזון בניהול חוב: שלושה משקלים');
circle(s,1.9,1.5,1.4,NAVY,'עלות כוללת',WHITE,15);
circle(s,0.5,3.4,1.4,GREEN,'תזרים חודשי',WHITE,15);
circle(s,3.3,3.4,1.4,GOLD,'סיכון וגמישות',NAVY,15);
const les=[['מחזרים רק את היקר','משפחה 1: מסלול זול נשאר'],['ההחזר הראשון אינו הסיפור','משפחה 2: נמוך תחילה, יקר בסוף'],['קצת יותר בחודש חוסך הרבה','משפחה 3: 252 ₪ יותר, חיסכון עד 88 אלף'],['ביטוח וחוב נבדקים יחד','פרמיה שקופצת בונה סיכון']];
les.forEach((l,i)=>{ const y=1.45+i*0.88; card(s,5.1,y,4.4,0.78,WHITE,'Lesson '+(i+1)); circle(s,8.7,y+0.14,0.5,GREEN,String(i+1),WHITE,18); T(s,l[0],{x:5.25,y:y+0.05,w:3.3,h:0.38,fontSize:15,bold:true,color:NAVY}); T(s,l[1],{x:5.25,y:y+0.4,w:3.3,h:0.32,fontSize:12,color:GRAY}); });
foot(s,'לקחים: פרשנות על בסיס המקרים בשקפים 4–8');
s.addNotes('איזון = שלושה דברים יחד: תזרים חודשי נוח, עלות כוללת סבירה, וסיכון נשלט (מסלולים משתנים, הצמדה, פרמיות עולות). אין להצביע על מספר אחד.');

// 10
s=pres.addSlide({masterName:'LIGHT'});
title(s,'לפני מחזור או איחוד בודקים 5 דברים');
const chk=['עמלת פירעון מוקדם במסלולים קבועים','האם התקופה מתארכת, ומה זה עושה לעלות','עלות כוללת נטו, לא רק החזר חודשי','הצמדה וריבית משתנה: מה קורה בתרחיש רע','ביטוח ועלויות סגירה, ומה נשאר יקר'];
chk.forEach((c,i)=>{ const y=1.45+i*0.7; card(s,0.5,y,9,0.6,WHITE,'Check '+(i+1)); circle(s,8.85,y+0.07,0.46,GREEN,String(i+1),WHITE,16); T(s,c,{x:0.7,y,w:7.9,h:0.6,fontSize:16,color:INK}); });
foot(s,'אם אין חיסכון נטו, לא מציגים מחזור כהצלחה');
s.addNotes('רשימת בדיקה. אם אין חיסכון נטו אחרי עלויות, המסקנה הנכונה היא לא לבצע.');

// 11
s=pres.addSlide({masterName:'DARK'});
title(s,'בדיקה אחת יכולה לשנות את התמונה',true);
T(s,'שלחו נתונים ונבדוק אם המשכנתה וההלוואות שלכם מאוזנות. הזמנה לבדיקה פרטנית, ללא התחייבות',{x:4.9,y:1.5,w:4.6,h:1.5,fontSize:18,color:WHITE});
T(s,[{text:'שיראל פרגר · Make Sense',options:{bold:true,color:GOLD,breakLine:true}},{text:'טלפון: 052-4415395',options:{color:WHITE,breakLine:true}},{text:'tinyurl.com/shirelpragerchat',options:{color:GREEN,hyperlink:{url:'https://tinyurl.com/shirelpragerchat'}}}],{x:4.9,y:3.2,w:4.6,h:1.2,fontSize:16});
card(s,0.5,1.45,3.9,3.4,WHITE,'QR card');
s.addImage({path:'qr2.png',x:0.85,y:1.6,w:3.2,h:3.2,hyperlink:{url:'https://tinyurl.com/shirelpragerchat'},altText:'קוד QR לפנייה ליועץ'});
foot(s,'המצגת להמחשה כללית ואינה ייעוץ פיננסי אישי. הסימולציות אינן הצעת בנק',true);
s.addNotes('סגירה: הזמנה לבדיקה. הטלפון והקישור הם פרטי העסק שלך כפי שמופיעים בדוחות.');

pres.writeFile({fileName:OUT}).then(async f=>{ await applyTheme(f,THEME); console.log('ok',f); });
