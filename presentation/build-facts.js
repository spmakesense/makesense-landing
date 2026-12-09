const pptxgen = require('pptxgenjs');
const fs = require('fs');
const SK = '/root/.claude/skills/synced/a5537acf-8186-4b9f-a684-1168c77828ea_97619628-a050-490f-9695-25139b893304/pptx';
const { applyTheme } = require(SK + '/scripts/apply_theme.js');
const NAVY='0B132B', GREEN='10B981', GOLD='D4AF37', LIGHT='F4F6F8', INK='1F2937', GRAY='64748B', WHITE='FFFFFF', RED='C2410C', NAVY2='1C2541';
const THEME={name:'MoneyOnTheFloor',headFontFace:'Arial',bodyFontFace:'Arial',colors:{dk1:NAVY,lt1:WHITE,dk2:NAVY2,lt2:LIGHT,accent1:GREEN,accent2:GOLD,accent3:RED,accent4:GRAY,accent5:'3B82F6',accent6:INK,hlink:GREEN,folHlink:GRAY}};
const OUT='/home/user/makesense-landing/presentation/facts-and-lessons.pptx';
const WA=fs.readFileSync('url.txt','utf8').trim();
const CHAT='https://tinyurl.com/shirelpragerchat';

const pres=new pptxgen();
pres.layout='LAYOUT_16x9'; // 10 x 5.625
pres.rtlMode=true;
pres.theme={headFontFace:'Arial',bodyFontFace:'Arial'};
pres.title='עובדות ולקחים: מחזור משכנתאות וניהול חוב'; pres.author='שיראל פרגר';
pres.defineSlideMaster({title:'DARK',background:{color:NAVY},slideNumber:{x:0.3,y:5.3,w:0.5,h:0.25,fontFace:'Arial',fontSize:10,color:'6B7280'}});
pres.defineSlideMaster({title:'LIGHT',background:{color:LIGHT},slideNumber:{x:0.3,y:5.3,w:0.5,h:0.25,fontFace:'Arial',fontSize:10,color:'9CA3AF'}});

const base={fontFace:'Arial',rtlMode:true,lang:'he-IL',isTextBox:true,margin:0,align:'right',valign:'middle'};
function T(s,text,o){ s.addText(text,Object.assign({},base,o)); }
function title(s,text,dark){ T(s,text,{x:0.5,y:0.3,w:9,h:1.05,fontSize:32,bold:true,color:dark?WHITE:NAVY,objectName:'Title'}); }
function foot(s,text,dark){ T(s,text,{x:0.5,y:5.15,w:9,h:0.3,fontSize:11,color:dark?'9CA3AF':GRAY,objectName:'Footnote'}); }
function card(s,x,y,w,h,fill,name){ s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x,y,w,h,fill:{color:fill},line:{color:fill,width:0},rectRadius:0.12,shadow:{type:'outer',color:'000000',opacity:0.12,blur:8,offset:2,angle:90},objectName:name||'Card'}); }
function circle(s,x,y,d,fill,txt,fc,fs_){ s.addShape(pres.shapes.OVAL,{x,y,w:d,h:d,fill:{color:fill},line:{color:fill,width:0},objectName:'Badge'}); if(txt) T(s,txt,{x,y,w:d,h:d,align:'center',fontSize:fs_||18,bold:true,color:fc||WHITE}); }

const SRC='מקור: משכנתאן אוקטובר 2026, התאחדות יועצי המשכנתאות (נתוני בנק ישראל, משרד האוצר, הלמ״ס)';
function tile(s,x,y,w,h,num,label,dark,name){ card(s,x,y,w,h,dark?NAVY:WHITE,name); T(s,num,{x:x+0.1,y:y+0.1,w:w-0.2,h:h*0.5,align:'center',fontSize:34,bold:true,color:dark?GREEN:NAVY}); T(s,label,{x:x+0.15,y:y+h*0.55,w:w-0.3,h:h*0.4,align:'center',fontSize:13,color:dark?WHITE:INK}); }
function bar(s,x,y,w,h,labels,values,colors,fmt){ s.addChart(pres.charts.BAR,[{name:'ערך',labels,values}],{x,y,w,h,barDir:'col',chartColors:colors,showValue:true,dataLabelFormatCode:fmt,dataLabelFontSize:14,dataLabelFontBold:true,dataLabelFontFace:'Arial',dataLabelColor:INK,dataLabelPosition:'outEnd',valAxisHidden:true,valGridLine:{style:'none'},catGridLine:{style:'none'},catAxisLabelFontSize:12,catAxisLabelFontFace:'Arial',catAxisLabelColor:INK,showLegend:false,valAxisMinVal:0,showTitle:false}); }

// 1
let s=pres.addSlide({masterName:'DARK'});
T(s,[{text:'עובדות ולקחים: ',options:{color:WHITE}},{text:'מחזור משכנתאות',options:{color:GOLD}},{text:' וניהול חוב',options:{color:WHITE}}],{x:0.7,y:1.1,w:8.6,h:1.9,fontSize:44,bold:true});
T(s,'סקירת שוק, עובדות על מחזור, ולקחים על ניהול חוב לא נכון',{x:0.7,y:3.1,w:8.6,h:0.7,fontSize:20,color:'D1D5DB'});
T(s,'לפי משכנתאן אוקטובר 2026 · התאחדות יועצי המשכנתאות',{x:0.7,y:4.8,w:8.6,h:0.3,fontSize:13,color:GOLD});
s.addNotes('מקור כל העובדות: הדוח שצירפת. הלקחים הם פרשנות.');

// 2
s=pres.addSlide({masterName:'LIGHT'});
title(s,'שוק המשכנתאות באוקטובר 2026 בשקף אחד');
tile(s,7.4,1.4,2.1,1.45,'9.3','מיליארד ₪ ביצועי משכנתאות באוקטובר',true,'Tile originations');
tile(s,5.1,1.4,2.1,1.45,'14%','עלייה בביצועים מתחילת השנה',false,'Tile YTD');
tile(s,2.8,1.4,2.1,1.45,'4.75%','ריבית הפריים באוקטובר 2026',false,'Tile prime');
tile(s,0.5,1.4,2.1,1.45,'6,246','עסקאות דירות בספטמבר, שוק יציב',false,'Tile deals');
card(s,4.9,3.05,4.6,1.95,WHITE,'Chart card');
T(s,'ריבית הפריים (%)',{x:5.05,y:3.1,w:4.3,h:0.3,fontSize:13,bold:true,color:GRAY});
bar(s,5.0,3.35,4.4,1.6,['אוק׳ 2026','השיא (2025)','תחילת 2022'],[4.75,6.0,1.6],[GREEN,GRAY,NAVY],'0.00');
T(s,'במילים פשוטות',{x:0.5,y:3.05,w:4.2,h:0.35,fontSize:16,bold:true,color:NAVY});
T(s,[{text:'הריבית ירדה מהשיא, אך עדיין גבוהה משפל 2022',options:{bullet:true,breakLine:true}},{text:'הבנקים נותנים הנחה על הפריים, וגובהה משתנה',options:{bullet:true,breakLine:true}},{text:'מחירי הדירות יציבים וביקושים מתונים',options:{bullet:true}}],{x:0.5,y:3.45,w:4.2,h:1.5,fontSize:14,color:INK,valign:'top',paraSpaceAfter:6});
foot(s,SRC+' · עמ׳ 2–4');
s.addNotes('עמ׳ 2: ביצועים 9.3 מיליארד ₪ באוקטובר, 97.5 מיליארד ₪ מתחילת השנה (+14%). עמ׳ 3: פריים משפל 1.6% בתחילת 2022 לשיא 6.00% ולאחר מכן 4.75% באוקטובר 2026. עמ׳ 4: 6,246 עסקאות דירות בספטמבר.');

// 3
s=pres.addSlide({masterName:'LIGHT'});
title(s,'מחזור משכנתא הפך לנפוץ יותר, אך עדיין במיעוט');
card(s,5.2,1.5,4.3,3.4,WHITE,'Chart card');
T(s,'משקל מחזורים חיצוניים מסך הביצועים (%)',{x:5.35,y:1.58,w:4.0,h:0.4,fontSize:13,bold:true,color:GRAY});
bar(s,5.3,2.0,4.1,2.8,['אוק׳ 2026','2024–25','כעשור עד 2022'],[8.1,7,4],[GREEN,GRAY,NAVY],'0.0"%"');
tile(s,0.5,1.5,4.5,1.6,'794','מיליון ₪ בוצעו כמחזורים חיצוניים באוקטובר 2026',true,'Tile refi volume');
tile(s,0.5,3.3,4.5,1.6,'165 אלף','לווים עם הלוואה לכל מטרה, כ-12.5% מלווי תיק המשכנתאות',false,'Tile any-purpose');
foot(s,SRC+' · עמ׳ 5–7');
s.addNotes('עמ׳ 5: משקל מחזורים חיצוניים כעשור סביב 4%, ועלה עם עליית הריבית. עמ׳ 6: מ-400 ל-620 מיליון ₪ בחודש, ומ-4% לכ-7%; הגרף מראה 794 מיליון ₪ ו-8.1% באוקטובר 2026. עמ׳ 7: 165 אלף לווים, 12.5% מ-1.33 מיליון. הדוח לא מודד כמה לווים בדקו או חסכו.');

// 4
s=pres.addSlide({masterName:'LIGHT'});
title(s,'ההנחה על הפריים משתנה: מי שלקח ב-2022 קיבל פחות');
card(s,5.2,1.5,4.3,3.4,WHITE,'Chart card');
T(s,'הנחה ממוצעת על הפריים בהלוואות לדיור (נק׳ אחוז)',{x:5.35,y:1.58,w:4.0,h:0.4,fontSize:13,bold:true,color:GRAY});
bar(s,5.3,2.0,4.1,2.8,['אוק׳ 2026','2025','2022'],[0.67,0.83,0.10],[GRAY,GREEN,NAVY],'0.00"%"');
T(s,'מה זה אומר',{x:0.5,y:1.5,w:4.5,h:0.4,fontSize:16,bold:true,color:GRAY});
T(s,'הנחה גדולה יותר פירושה ריבית נמוכה יותר על אותו מסלול פריים',{x:0.5,y:1.95,w:4.5,h:1.2,fontSize:18,bold:true,color:NAVY,valign:'top'});
card(s,0.5,3.4,4.5,1.5,NAVY,'Callout');
T(s,'משכנתה שנלקחה בהנחה קטנה, שווה השוואה לתנאי היום',{x:0.7,y:3.4,w:4.1,h:1.5,fontSize:17,bold:true,color:WHITE});
foot(s,SRC+' · עמ׳ 3 (גרף: הנחה על הפריים)');
s.addNotes('עמ׳ 3: תוספת שלילית לפריים של 0.10% ב-2022, 0.83% ב-2025 ו-0.67% באוקטובר 2026. הפרשנות: השוואה בין תנאי עבר להיום היא סיבה לבדיקה, לא הוכחה לחיסכון.');

// 5
s=pres.addSlide({masterName:'LIGHT'});
title(s,'עובדות ולקחים: איפה חוב מנוהל לא נכון');
T(s,'עובדה מהדוח',{x:5.0,y:1.35,w:4.5,h:0.3,fontSize:13,bold:true,color:GRAY});
T(s,'לקח (פרשנות)',{x:0.5,y:1.35,w:4.2,h:0.3,fontSize:13,bold:true,color:'047857'});
const rows=[
 ['הנחה על הפריים: 0.10% ב-2022 ו-0.83% ב-2025','תנאי עבר עלולים להיות יקרים מהיום, ולכן משווים'],
 ['הפריים: 1.6% ב-2022, שיא 6.00%, והיום 4.75%','התנאים משתנים מהר. מי שלא בודק, משלם על העבר'],
 ['הלוואות לכל מטרה: כ-6.4%, כ-2 נקודות מעל משכנתה לרכישה','החוב הנוסף יקר מהמשכנתה, ולכן בודקים אותו ראשון'],
 ['מחזורים חיצוניים: מ-4% ל-8.1% מהביצועים','בודקים יותר, אך רוב המשפחות עדיין לא']
];
rows.forEach((r,i)=>{ const y=1.7+i*0.82; card(s,5.0,y,4.5,0.72,WHITE,'Fact '+(i+1)); T(s,r[0],{x:5.15,y,w:4.2,h:0.72,fontSize:13,color:INK}); s.addShape(pres.shapes.LEFT_ARROW,{x:4.75,y:y+0.22,w:0.3,h:0.28,fill:{color:GOLD},line:{color:GOLD,width:0},objectName:'Arrow'}); card(s,0.5,y,4.2,0.72,'D1FAE5','Lesson '+(i+1)); T(s,r[1],{x:0.65,y,w:3.9,h:0.72,fontSize:13,bold:true,color:'065F46'}); });
foot(s,'העובדות מהדוח (עמ׳ 3, 6, 7). הלקחים הם פרשנות ולא מסקנות הדוח. הדוח לא מודד חיסכון בפועל.');
s.addNotes('הפער של כ-2 נקודות: ריבית משוקללת של הלוואות לכל מטרה כ-6.4%, הפער מול הלוואות לרכישה התרחב לכ-2.0 נקודות אחוז ב-2026 (עמ׳ 7). "רוב המשפחות עדיין לא" הוא הסקה: הדוח מראה שמחזורים הם 8.1% מהביצועים החודשיים, לא כמה לווים בדקו.');

// 6
s=pres.addSlide({masterName:'DARK'});
title(s,'3 מקרי קצה: איך חוב מנוהל, או לא',true);
['מקרה 3','מקרה 2','מקרה 1'].forEach((c,i)=>{ const x=0.5+i*3.1; card(s,x,1.5,2.9,3.4,NAVY2,'Case '+(3-i)); T(s,c,{x:x+0.15,y:1.6,w:2.6,h:0.45,fontSize:20,bold:true,color:GOLD}); T(s,[{text:'המשפחה והחובות',options:{bold:true,color:WHITE,breakLine:true}},{text:'[להשלמה]',options:{color:'9CA3AF',breakLine:true}},{text:' ',options:{breakLine:true}},{text:'איך מנוהלים, או לא',options:{bold:true,color:WHITE,breakLine:true}},{text:'[להשלמה]',options:{color:'9CA3AF',breakLine:true}},{text:' ',options:{breakLine:true}},{text:'הלקח',options:{bold:true,color:GREEN,breakLine:true}},{text:'[להשלמה]',options:{color:'9CA3AF'}}],{x:x+0.15,y:2.1,w:2.6,h:2.7,fontSize:14,valign:'top'}); });
foot(s,'ממתין לתיאור שלוש המשפחות. ללא פרטים מזהים.',true);
s.addNotes('תבנית ריקה. כשיגיעו המקרים: סימולציה מסומנת או נתונים מתועדים, ללא פרטים מזהים.');

pres.writeFile({fileName:OUT}).then(async f=>{ await applyTheme(f,THEME); console.log('ok',f); });
