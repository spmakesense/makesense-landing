const pptxgen = require('pptxgenjs');
const fs = require('fs');
const SK = '/root/.claude/skills/synced/a5537acf-8186-4b9f-a684-1168c77828ea_97619628-a050-490f-9695-25139b893304/pptx';
const { applyTheme } = require(SK + '/scripts/apply_theme.js');
const NAVY='0B132B', GREEN='10B981', GOLD='D4AF37', LIGHT='F4F6F8', INK='1F2937', GRAY='64748B', WHITE='FFFFFF', RED='C2410C', NAVY2='1C2541';
const THEME={name:'MoneyOnTheFloor',headFontFace:'Arial',bodyFontFace:'Arial',colors:{dk1:NAVY,lt1:WHITE,dk2:NAVY2,lt2:LIGHT,accent1:GREEN,accent2:GOLD,accent3:RED,accent4:GRAY,accent5:'3B82F6',accent6:INK,hlink:GREEN,folHlink:GRAY}};
const OUT='/home/user/makesense-landing/presentation/shirel-money-on-the-floor.pptx';
const WA=fs.readFileSync('url.txt','utf8').trim();
const CHAT='https://tinyurl.com/shirelpragerchat';

const pres=new pptxgen();
pres.layout='LAYOUT_16x9'; // 10 x 5.625
pres.rtlMode=true;
pres.theme={headFontFace:'Arial',bodyFontFace:'Arial'};
pres.title='יש לכם כסף על הרצפה'; pres.author='שיראל פרגר';
pres.defineSlideMaster({title:'DARK',background:{color:NAVY},slideNumber:{x:0.3,y:5.3,w:0.5,h:0.25,fontFace:'Arial',fontSize:10,color:'6B7280'}});
pres.defineSlideMaster({title:'LIGHT',background:{color:LIGHT},slideNumber:{x:0.3,y:5.3,w:0.5,h:0.25,fontFace:'Arial',fontSize:10,color:'9CA3AF'}});

const base={fontFace:'Arial',rtlMode:true,lang:'he-IL',isTextBox:true,margin:0,align:'right',valign:'middle'};
function T(s,text,o){ s.addText(text,Object.assign({},base,o)); }
function title(s,text,dark){ T(s,text,{x:0.5,y:0.3,w:9,h:1.05,fontSize:32,bold:true,color:dark?WHITE:NAVY,objectName:'Title'}); }
function foot(s,text,dark){ T(s,text,{x:0.5,y:5.15,w:9,h:0.3,fontSize:11,color:dark?'9CA3AF':GRAY,objectName:'Footnote'}); }
function card(s,x,y,w,h,fill,name){ s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x,y,w,h,fill:{color:fill},line:{color:fill,width:0},rectRadius:0.12,shadow:{type:'outer',color:'000000',opacity:0.12,blur:8,offset:2,angle:90},objectName:name||'Card'}); }
function circle(s,x,y,d,fill,txt,fc,fs_){ s.addShape(pres.shapes.OVAL,{x,y,w:d,h:d,fill:{color:fill},line:{color:fill,width:0},objectName:'Badge'}); if(txt) T(s,txt,{x,y,w:d,h:d,align:'center',fontSize:fs_||18,bold:true,color:fc||WHITE}); }

// 1
let s=pres.addSlide({masterName:'DARK'});
[['8A6D1F',-9,0.55,2.35],['B08F2A',-4,0.5,2.2],['C9A431',2,0.45,2.05],[GOLD,8,0.4,1.9]].forEach((n,i)=>{ s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x:n[2],y:n[3],w:3.5,h:1.7,rotate:n[1],fill:{color:n[0]},line:{color:'F5E7A3',width:2},rectRadius:0.1,shadow:{type:'outer',color:'000000',opacity:0.45,blur:12,offset:5,angle:90},objectName:'Banknote '+(i+1)}); });
T(s,'200 ₪',{x:0.4,y:1.9,w:3.5,h:1.7,rotate:8,align:'center',fontSize:52,bold:true,color:NAVY,objectName:'Banknote value'});
T(s,[{text:'יש לכם כסף ',options:{color:WHITE}},{text:'על הרצפה',options:{color:GOLD}},{text:' — ואתם לא טורחים להרים אותו',options:{color:WHITE}}],{x:4.5,y:0.9,w:5.0,h:2.6,fontSize:40,bold:true,objectName:'Title'});
T(s,'שאלה של 15 שניות על המשכנתה, ההלוואות והביטוחים שלכם',{x:4.5,y:3.65,w:5.0,h:0.8,fontSize:18,color:'D1D5DB',objectName:'Subtitle'});
T(s,'שיראל פרגר · ייעוץ פיננסי ומשכנתאות',{x:4.5,y:4.75,w:5.0,h:0.3,fontSize:13,bold:true,color:GOLD,objectName:'Byline'});
T(s,'BNI טבעון',{x:0.5,y:0.35,w:2,h:0.3,align:'left',fontSize:12,color:'9CA3AF'});
s.addNotes('[45 שנ׳] להניח שטר של 200 ₪ על הרצפה. "מי היה מרים? ואם היו שם אלפי שקלים?" הסכום האמיתי נמצא בתוך המשכנתה. (השטרות בשקף מצוירים להמחשה ואינם שטרות רשמיים.)');

// 2
s=pres.addSlide({masterName:'LIGHT'});
title(s,'מתרגשים מקפה ב-20% יותר, שותקים על אלפי שקלים בחודש');
card(s,5.3,1.7,4.2,3.1,WHITE,'Card coffee');
T(s,'התייקרות בקפה / נוטלה',{x:5.5,y:1.85,w:3.8,h:0.45,fontSize:18,bold:true,color:GRAY});
T(s,'20%',{x:5.5,y:2.35,w:3.8,h:1.2,fontSize:66,bold:true,color:GOLD});
T(s,'מיד מחפשים מתחרה ומחליפים מותג',{x:5.5,y:3.7,w:3.8,h:0.9,fontSize:16,color:INK});
card(s,0.5,1.7,4.2,3.1,NAVY,'Card debt');
T(s,'סלולר · חשמל · משכנתה · הלוואות',{x:0.7,y:1.85,w:3.8,h:0.45,fontSize:15,bold:true,color:'9CA3AF'});
T(s,'אלפי ₪',{x:0.7,y:2.35,w:3.8,h:1.2,fontSize:60,bold:true,color:GREEN});
T(s,'יורדים בהוראת קבע ואף אחד לא בודק',{x:0.7,y:3.7,w:3.8,h:0.9,fontSize:16,color:WHITE});
circle(s,4.45,2.85,0.8,GOLD,'VS',NAVY,16);
s.addNotes('[45 שנ׳] ברגע שנוטלה מתייקרת ב-20% אנחנו מחפשים מתחרה. אבל תעריף סלולר, חשמל או משכנתה שיורד שנים בהוראת קבע — אף אחד לא בודק. (הומור, בלי אשמה.)');

// 3
s=pres.addSlide({masterName:'LIGHT'});
title(s,'ההחזר החודשי לא מספר את כל הסיפור');
s.addShape(pres.shapes.ISOSCELES_TRIANGLE,{x:2.0,y:1.45,w:2.2,h:1.3,fill:{color:WHITE},line:{color:'CBD5E1',width:1.5},shadow:{type:'outer',color:'000000',opacity:0.15,blur:6,offset:2,angle:90},objectName:'Iceberg tip'});
card(s,0.5,2.75,5.1,2.2,NAVY,'Water');
T(s,'2,188,836 ₪',{x:0.7,y:2.9,w:4.7,h:1.1,align:'center',fontSize:46,bold:true,color:GREEN});
T(s,'עלות כוללת לאורך 28 שנים',{x:0.7,y:4.05,w:4.7,h:0.5,align:'center',fontSize:16,color:WHITE});
T(s,'11,720 ₪',{x:4.35,y:1.75,w:1.4,h:0.5,align:'left',fontSize:20,bold:true,color:NAVY});
T(s,'מעל המים',{x:6.1,y:1.55,w:3.4,h:0.4,fontSize:15,bold:true,color:GRAY});
T(s,'החזר חודשי: הסכום שיורד ב-10 לחודש',{x:6.1,y:1.95,w:3.4,h:0.9,fontSize:18,bold:true,color:NAVY});
T(s,'מתחת למים',{x:6.1,y:3.2,w:3.4,h:0.4,fontSize:15,bold:true,color:GRAY});
T(s,'קרן, ריביות והצמדות לאורך עשרות שנים',{x:6.1,y:3.6,w:3.4,h:0.9,fontSize:18,bold:true,color:'047857'});
foot(s,'סימולציה להמחשה בלבד · חוב של 1,280,000 ₪ · נתוני הבריף, טרם אומתו מול המחברת');
s.addNotes('[45 שנ׳] כולנו מסתכלים על קצה הקרחון: הסכום שיורד ב-10 לחודש. העלות האמיתית נמצאת מתחת למים: סך מה ששילמנו עד הסוף.');

// 4
s=pres.addSlide({masterName:'LIGHT'});
title(s,'משכנתה היא לא חתונה קתולית');
const steps=[['חוב ישן ויקר',WHITE,INK],['בדיקה מחודשת',WHITE,INK],['תמהיל מותאם להיום',GREEN,WHITE]];
[7.0,3.85,0.7].forEach((x,i)=>{ card(s,x,1.6,2.5,1.0,steps[i][1],'Step '+(i+1)); T(s,steps[i][0],{x:x+0.1,y:1.6,w:2.3,h:1.0,align:'center',fontSize:17,bold:true,color:steps[i][2]}); });
[6.55,3.4].forEach(x=>s.addShape(pres.shapes.LEFT_ARROW,{x,y:1.95,w:0.4,h:0.3,fill:{color:GOLD},line:{color:GOLD,width:0},objectName:'Arrow'}));
T(s,'מה משתנה בין לקיחת המשכנתה להיום?',{x:0.5,y:2.85,w:9,h:0.4,fontSize:16,bold:true,color:GRAY});
['הריבית בשוק','מצב המשפחה','הכנסות ושנים שנותרו'].forEach((t,i)=>{ const x=[6.9,3.75,0.6][i]; card(s,x,3.3,2.5,0.7,WHITE,'Chip'); T(s,t,{x:x+0.1,y:3.3,w:2.3,h:0.7,align:'center',fontSize:15,color:INK}); });
card(s,0.5,4.25,9,0.75,'FEF3C7','Warning');
T(s,'זהירות: פריסה מחדש ל-30 שנה בצמוד מדד עלולה דווקא לייקר את החוב',{x:0.7,y:4.25,w:8.6,h:0.75,fontSize:16,bold:true,color:'92400E'});
s.addNotes('[45 שנ׳] מחזור/מיטוב = להחליף חוב ישן ויקר בתמהיל שמתאים להיום. משכנתה היא לא נישואים קתוליים: אפשר לבדוק מחדש כשהשוק או המשפחה משתנים. אבל: פריסה ל-30 שנה בצמוד מדד יכולה להגדיל את העלות הכוללת.');

// 5
s=pres.addSlide({masterName:'LIGHT'});
title(s,'אותו החזר חודשי — חיסכון של 13 שנות תשלום');
T(s,'לפני',{x:7.7,y:1.5,w:1.8,h:0.75,fontSize:18,bold:true,color:GRAY});
T(s,'אחרי מיטוב',{x:7.7,y:2.45,w:1.8,h:0.75,fontSize:18,bold:true,color:'047857'});
s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x:0.5,y:1.5,w:7.0,h:0.75,fill:{color:GRAY},line:{color:GRAY,width:0},rectRadius:0.08,objectName:'Bar before (28y)'});
T(s,'28 שנים · 2,188,836 ₪',{x:0.7,y:1.5,w:6.6,h:0.75,fontSize:20,bold:true,color:WHITE});
s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x:3.75,y:2.45,w:3.75,h:0.75,fill:{color:GREEN},line:{color:GREEN,width:0},rectRadius:0.08,objectName:'Bar after (15y)'});
T(s,'15 שנים · 1,737,084 ₪',{x:3.9,y:2.45,w:3.5,h:0.75,fontSize:18,bold:true,color:WHITE});
s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x:0.5,y:2.45,w:3.1,h:0.75,fill:{color:LIGHT},line:{color:GOLD,width:2,dashType:'dash'},rectRadius:0.08,objectName:'Saved years'});
T(s,'13 שנים פחות',{x:0.5,y:2.45,w:3.1,h:0.75,align:'center',fontSize:20,bold:true,color:'8A6D1F'});
card(s,5.1,3.55,4.4,1.4,WHITE,'Tile payment');
T(s,'החזר פתיחה כמעט זהה',{x:5.25,y:3.62,w:4.1,h:0.35,fontSize:14,color:GRAY});
T(s,'11,720 ← 12,011 ₪',{x:5.25,y:4.0,w:4.1,h:0.75,fontSize:30,bold:true,color:NAVY});
card(s,0.5,3.55,4.4,1.4,NAVY,'Tile saving');
T(s,'הפרש ברוטו, לפני עמלות ועלויות',{x:0.65,y:3.62,w:4.1,h:0.35,fontSize:14,color:'D1D5DB'});
T(s,'451,752 ₪',{x:0.65,y:4.0,w:4.1,h:0.75,fontSize:38,bold:true,color:GOLD});
foot(s,'סימולציית סילוקין להמחשה · חוב 1,280,000 ₪ · חיסכון נטו יתכן נמוך יותר ותלוי תרחיש ריבית והצמדה');
s.addNotes('[90 שנ׳ — רגע ה-WOW] 1) להציג את המצב הקיים: 28 שנים, ~2.19 מיליון ₪. 2) לשאול את הקהל: "כמה אפשר לחסוך באותו החזר?" 3) לחשוף: 15 שנים, ~1.74 מיליון, הפרש ברוטו ~451,752 ₪ לפני עמלות. 4) לדייק: זו סימולציה; הערך נטו נקבע בבדיקה פרטנית.');

// 6
s=pres.addSlide({masterName:'LIGHT'});
title(s,'טלאי על טלאי: כשהלוואות קצרות חונקות את התזרים');
const hc={bold:true,color:WHITE,fill:{color:NAVY},fontSize:15,align:'center',valign:'middle'};
const lc={bold:true,color:INK,fontSize:15,align:'right',valign:'middle',fill:{color:WHITE}};
const c1={color:INK,fontSize:15,align:'center',valign:'middle',fill:{color:WHITE}};
const c2={color:'065F46',bold:true,fontSize:15,align:'center',valign:'middle',fill:{color:'D1FAE5'}};
const row=(a,b,c)=>[{text:c,options:c2},{text:b,options:c1},{text:a,options:lc}]; // visual left→right = after, before, label
s.addTable([
 [{text:'איחוד ומיטוב',options:hc},{text:'מצב קיים',options:hc},{text:'',options:hc}],
 row('משך החוב','28 שנים','17 או 15 שנים'),
 row('מבנה','משכנתה + הלוואות נפרדות','תמהיל אחד מותאם'),
 row('לבדוק לפני ביצוע','—','עמלות פירעון מוקדם וכדאיות נטו')
],{x:0.5,y:1.55,w:9,colW:[3.4,3.0,2.6],rowH:0.62,rtlMode:true,fontFace:'Arial',border:{type:'solid',color:'D1D5DB',pt:1},objectName:'Comparison table'});
T(s,'איחוד מקטין החזר חודשי, אך עלול להגדיל עלות כוללת. בודקים נטו, לא רק החזר.',{x:0.5,y:4.3,w:9,h:0.5,fontSize:15,bold:true,color:'92400E'});
foot(s,'נתוני משך מהבריף · חסרים יתרות וריביות לחישוב מלא: להשלמה מהמחברת או סימולציה מסומנת');
s.addNotes('[60 שנ׳] משכנתה + הלוואת רכב + שיפוץ + מסגרת = כמה החזרים שחונקים את התזרים. איחוד ומיטוב יכול לקצר מ-28 ל-17 או 15 שנים, אבל חייבים לבדוק עמלות פירעון מוקדם, ואיחוד שמקטין החזר אך מגדיל עלות כוללת הוא פשרה, לא חיסכון. הערה: מקרה הבוחן השני טעון נתונים מהמחברת.');

// 7
s=pres.addSlide({masterName:'LIGHT'});
title(s,'אותו כיסוי, אותו סכום — פער של עשרות אלפי שקלים');
card(s,3.6,1.5,5.9,3.4,WHITE,'Chart card');
s.addChart(pres.charts.BAR,[{name:'פרמיה חודשית (₪)',labels:['ב׳ בשנים המאוחרות','ב׳ היום','א׳ היום'],values:[23500,863,962]}],{x:3.7,y:1.6,w:5.7,h:3.2,barDir:'col',chartColors:[RED,NAVY,GRAY],showValue:true,dataLabelFormatCode:'#,##0',dataLabelFontSize:14,dataLabelFontBold:true,dataLabelFontFace:'Arial',dataLabelColor:INK,dataLabelPosition:'outEnd',valAxisHidden:true,valGridLine:{style:'none'},catGridLine:{style:'none'},catAxisLabelFontSize:12,catAxisLabelFontFace:'Arial',catAxisLabelColor:INK,showLegend:false,valAxisMinVal:0,showTitle:false});
T(s,'פוליסה א׳ · ריסק משכנתה',{x:0.5,y:1.55,w:2.9,h:0.4,fontSize:15,bold:true,color:GRAY});
T(s,[{text:'לחודש: 962 ₪',options:{bold:true,breakLine:true}},{text:'סכום הביטוח יורד בהדרגה'}],{x:0.5,y:1.95,w:2.9,h:0.9,fontSize:15,color:INK});
T(s,'פוליסה ב׳ · חיים זוגי',{x:0.5,y:3.05,w:2.9,h:0.4,fontSize:15,bold:true,color:RED});
T(s,[{text:'היום: 863 ₪',options:{breakLine:true}},{text:'בהמשך: מעל 23,500 ₪'}],{x:0.5,y:3.45,w:2.9,h:0.9,fontSize:15,bold:true,color:INK});
foot(s,'פרמיה חודשית בשקלים · כיסוי ~1.05 מיליון ₪ למבוטח · שתי פוליסות ללא פרטים מזהים · נתוני הבריף');
s.addNotes('[60 שנ׳] גם הביטוחים ליד המשכנתה עולים הון. פוליסה זולה היום עלולה להיות יקרה מאוד בעוד שנים; ופוליסה אחרת מורידה את סכום הביטוח עם הזמן. המסר: לא משאירים על אוטומט. לא לתת המלצה על פוליסה ספציפית.');

// 8
s=pres.addSlide({masterName:'LIGHT'});
title(s,'מה אפשר לעשות עם כסף שנשאר במשפחה?');
[['עתיד ולימודים לילדים','חיסכון שגדל איתם'],['כרית ביטחון לעסק ולמשפחה','שקט נפשי בזמנים לא צפויים'],['חופש כלכלי','סיום חובות שנים לפני הזמן']].forEach((c,i)=>{ const x=[6.7,3.6,0.5][i]; card(s,x,1.65,2.8,3.1,WHITE,'Card '+(i+1)); circle(s,x+1.0,1.9,0.8,GOLD,String(i+1),NAVY,26); T(s,c[0],{x:x+0.15,y:2.95,w:2.5,h:0.9,align:'center',fontSize:18,bold:true,color:NAVY}); T(s,c[1],{x:x+0.15,y:3.85,w:2.5,h:0.7,align:'center',fontSize:14,color:GRAY}); });
s.addNotes('[30 שנ׳] 451 אלף ₪ (ברוטו, בדוגמה) הם לא מספר בטבלה, הם לימודים לילדים, כרית ביטחון, וסיום חובות שנים לפני הזמן. לא הבטחה, אפשרות.');

// 9
s=pres.addSlide({masterName:'LIGHT'});
title(s,'4 סימנים שכדאי לבדוק את החוב');
const signs=['משכנתה ותיקה שלא נבדקה מחדש מעולם','משכנתה + הלוואת רכב, שיפוץ או מסגרת','שינוי בהכנסות או רצון לקצר תקופה','עומס ותחושת מחנק מההחזר החודשי'];
signs.forEach((t,i)=>{ const x=i%2===0?5.0:0.5, y=i<2?1.5:3.25; card(s,x,y,4.5,1.55,WHITE,'Sign '+(i+1)); circle(s,x+3.65,y+0.45,0.65,GREEN,String(i+1),WHITE,22); T(s,t,{x:x+0.2,y:y+0.15,w:3.25,h:1.25,fontSize:16,color:INK}); });
foot(s,'אלה סימנים לבדיקה, לא הוכחה שקיים חיסכון');
s.addNotes('[45 שנ׳] ארבעה סימנים. חשוב: סימן הוא סיבה לבדוק, לא הבטחה לחיסכון. כל אחד מכם מכיר לפחות אחד כזה, ואולי זה גם אתם.');

// 10
s=pres.addSlide({masterName:'DARK'});
title(s,'מי בסביבה שלכם משאיר כסף על הרצפה?',true);
T(s,'חשבו על 3–5 אנשים שאתם אוהבים ורוצים לעזור להם לחסוך. חברים, משפחה, לקוחות. וגם על עצמכם.',{x:0.5,y:1.5,w:9,h:0.9,fontSize:20,color:WHITE});
for(let i=0;i<5;i++){ s.addShape(pres.shapes.OVAL,{x:7.9-i*1.85,y:2.75,w:1.3,h:1.3,fill:{color:NAVY2},line:{color:GOLD,width:2.5,dashType:'dash'},objectName:'Name slot '+(i+1)}); T(s,String(i+1),{x:7.9-i*1.85,y:2.75,w:1.3,h:1.3,align:'center',fontSize:30,bold:true,color:GOLD}); }
T(s,'רשמו בדף שלפניכם · הדף אישי ונשאר אצלכם',{x:0.5,y:4.4,w:9,h:0.5,fontSize:16,color:GREEN,bold:true});
s.addNotes('[45 שנ׳] להשתיק את החדר ולתת 30 שניות לכתיבה. לא אוספים שמות: הדף נשאר אצלכם. לשאול: מי לקח משכנתה לפני שנים? מי משלם משכנתה וכמה הלוואות? מי אמר שההחזר מכביד?');

// 11
s=pres.addSlide({masterName:'DARK'});
title(s,'מרימים את הכסף מהרצפה — עוזרים לאנשים שאוהבים (וגם לעצמכם)',true);
T(s,'מכירים אנשים שאתם אוהבים ורוצים לעזור להם לחסוך כסף? ואולי גם לעצמכם?',{x:4.9,y:1.5,w:4.6,h:1.2,fontSize:18,color:WHITE});
T(s,'סרקו את קוד ה-QR עכשיו, בחרו איש קשר בוואטסאפ ושלחו הודעה חברית ב-15 שניות.',{x:4.9,y:2.8,w:4.6,h:1.3,fontSize:18,bold:true,color:GREEN});
card(s,0.5,1.45,3.9,3.5,WHITE,'QR card');
s.addImage({path:'qr.png',x:0.85,y:1.6,w:3.2,h:3.2,hyperlink:{url:WA},altText:'קוד QR להודעת וואטסאפ מוכנה',objectName:'QR code'});
T(s,[{text:'שיראל פרגר – ייעוץ פיננסי ומשכנתאות',options:{bold:true,color:GOLD,breakLine:true}},{text:'לבדיקה אישית: '+CHAT,options:{color:WHITE,hyperlink:{url:CHAT}}}],{x:4.9,y:4.2,w:4.6,h:0.8,fontSize:13});
s.addNotes('[120 שנ׳ — לפחות שתי דקות לפעולה] "אני לא מבקש שתמכרו משכנתאות. אני מבקש שתחשבו על אדם אחד שאולי כדאי לו לבדוק כמה הוא משלם." לסרוק, לבחור איש קשר, לשלוח. אם הבחירה לא נתמכת במכשיר: להעתיק את ההודעה ולשלוח ידנית. לסגור את המעגל: הרמתם את השטר.');

pres.writeFile({fileName:OUT}).then(async f=>{ await applyTheme(f,THEME); console.log('ok',f); });
