(function(){
  'use strict';
  // ---------- stores ----------
  const META = {
    SH:{id:'SH', name:'שופרסל אונליין', mode:'delivery', fee:35.9, min:250, area:'delivery'},
    CO:{id:'CO', name:'קרפור אונליין', mode:'delivery', fee:35.9, min:250, area:'delivery'},
    VI:{id:'VI', name:'ויקטורי אונליין', mode:'delivery', fee:35.9, min:250, area:'delivery', note:'דמי המשלוח הם הערכה'},
    CB:{id:'CB', name:'קרפור היפר בית שמש', mode:'store', fee:0, min:0, area:'bs'},
    RL:{id:'RL', name:'רמי לוי ביתר עילית', mode:'store', fee:0, min:0, area:'beitar'},
    OA:{id:'OA', name:'אושר עד ביתר עילית', mode:'store', fee:0, min:0, area:'beitar'},
    YO:{id:'YO', name:'יוחננוף תלפיות', mode:'store', fee:0, min:0, area:'jlm'},
    KT:{id:'KT', name:'קשת טעמים גבעת רם', mode:'store', fee:0, min:0, area:'jlm'},
    MH:{id:'MH', name:'מחסני השוק צור הדסה', mode:'store', fee:0, min:0, area:'local'}
  };
  let AREAS = [
    {id:'delivery', label:'משלוח עד הבית', sub:'שופרסל אונליין, קרפור אונליין'},
    {id:'local', label:'קנייה בצור הדסה', sub:'מחסני השוק, כשהיא מפרסמת מחירים'},
    {id:'bs', label:'קנייה או איסוף בבית שמש', sub:'קרפור היפר'},
    {id:'beitar', label:'קנייה בביתר עילית', sub:'רמי לוי, אושר עד'},
    {id:'jlm', label:'קנייה בירושלים', sub:'יוחננוף תלפיות, קשת טעמים'}
  ];
  // what we checked for each town (only Tzur Hadassah so far)
  const TOWNS = {
    'ראשון לציון': {
      region: 'rishon',
      deliv: [['ok','שופרסל אונליין','משלוח 35.90 ₪'], ['ok','חצי חינם אונליין','משלוח 35.90 ₪ · מינימום 500 ₪'], ['q','טיב טעם אונליין','דמי המשלוח הם הערכה'], ['q','קרפור אונליין','עוד לא בדקנו שמשלחת לכאן']],
      near: [['ok','שופרסל דיל ז׳בוטינסקי','ז׳בוטינסקי 16'], ['ok','רמי לוי ראשון לציון','מתחם סינימה, שד׳ משה דיין'], ['ok','אושר עד ראשון לציון','אצל 26'], ['ok','יוחננוף רמת אליהו','משורר השואה 15'], ['ok','קשת טעמים ראשל״צ מערב','לח״י 4'], ['ok','קרפור מרקט ראשל״צ','החלמונית 29']]
    },
    // checked 15/11/2026 on each chain's site (delivery areas, pickup branches) for Gilo, Jerusalem
    'ירושלים': {
      region: 'jlm',
      deliv: [['ok','שופרסל אונליין','משלוח 35.90 ₪','איסוף עצמי מהאומן 17, תלפיות (15 ₪)'],
              ['ok','קרפור אונליין','משלוח 35.90 ₪ · מינימום 200 ₪','איסוף עצמי מדניאל ינובסקי 4, תלפיות (15 ₪)'],
              ['ok','טיב טעם אונליין','משלוח 29.90 ₪ · לא כשר'],
              ['no','רמי לוי אונליין','לא משלחת לגילה לפי רשימת אזורי המשלוח'],
              ['no','אושר עד','אין הזמנה אונליין'], ['no','יוחננוף','אין הזמנה אונליין']],
      near: [['ok','שופרסל דיל · רמי לוי · אושר עד · יוחננוף תלפיות','כ־10 דקות מגילה ומהר חומה'], ['ok','סופר ספיר בית הנציב','דרך חברון 101']]
    },
    'פסגת זאב': {
      region: 'pisgat',
      deliv: [['ok','שופרסל אונליין','משלוח 35.90 ₪'],
              ['ok','קרפור אונליין','משלוח 35.90 ₪ · מינימום 200 ₪'],
              ['ok','טיב טעם אונליין','משלוח 29.90 ₪ · לא כשר'],
              ['ok','רמי לוי אונליין','משלוח לפסגת זאב (לפי בודקת מהשכונה)']],
      near: [['ok','שופרסל דיל פסגת זאב','שד׳ משה דיין 106'], ['ok','מעיין 2000 פסגת זאב','מאיר גרשון 46'], ['ok','מחסני השוק פסגת זאב · פסגת זאב מזרח',''], ['ok','רמי לוי עטרות','קניון עטרות']]
    },
    'עפולה': {
      region: 'afula',
      deliv: [['ok','שופרסל אונליין','משלוח 35.90 ₪','איסוף עצמי משד׳ יצחק רבין 5 או מכורש 5 (15 ₪)'],
              ['ok','קרפור אונליין','משלוח 35.90 ₪ · מינימום 200 ₪','איסוף עצמי משד׳ מנחם בגין 51 (15 ₪)'],
              ['ok','טיב טעם אונליין','משלוח 29.90 ₪ · לא כשר'],
              ['ok','קשת טעמים אונליין','משלוח 35.90 ₪ · ממרכז המשלוחים בצפון, המחירים שם עשויים להיות שונים מהסניף · לא כשר'],
              ['no','רמי לוי אונליין','לא משלחת לעפולה לפי רשימת אזורי המשלוח'],
              ['no','אושר עד','אין הזמנה אונליין'], ['no','יוחננוף','אין הזמנה אונליין']],
      near: [['ok','רמי לוי עפולה','יהושע חנקין 14'], ['ok','אושר עד עפולה','חיים לסקוב'], ['ok','יוחננוף עפולה','קהילת ציון 30'], ['ok','קשת טעמים עפולה','האומן 3']]
    },
    // checked 21/11/2026 on each chain's site (delivery areas, pickup branches) for Kiryat Bialik
    'חיפה': {
      region: 'krayot',
      deliv: [['q','שופרסל אונליין','לא נבדק אם משלחת לחיפה'],
              ['q','קרפור אונליין','לא נבדק אם משלחת לחיפה'],
              ['q','רמי לוי אונליין','לא נבדק אם משלחת לחיפה'],
              ['no','אושר עד','אין הזמנה אונליין']],
      near: [['ok','רמי לוי אדמירליטי','חלוצי התעשייה 73'], ['ok','רמי לוי עזריאלי חיפה','משה פלימן 4'], ['ok','רמי לוי נשר','דרך השלום 13'], ['ok','אושר עד חיפה','דרך בר יהודה 31'], ['ok','סניפי הקריות','רמי לוי עין המפרץ, יוחננוף, קשת טעמים']]
    },
    'עכו': {
      region: 'krayot',
      deliv: [['q','שופרסל אונליין','לא נבדק אם משלחת לעכו'],
              ['q','קרפור אונליין','לא נבדק אם משלחת לעכו'],
              ['q','טיב טעם אונליין','לא נבדק אם משלחת לעכו · לא כשר'],
              ['q','רמי לוי אונליין','לא נבדק אם משלחת לעכו · המחירים לפי סניף עין המפרץ'],
              ['no','אושר עד','אין הזמנה אונליין']],
      near: [['ok','רמי לוי עין המפרץ','בוליטמור 2'], ['ok','שופרסל שלי עכו','משה שפירא 28'], ['ok','קשת טעמים עכו','החרושת 2'], ['ok','ויקטורי עכו',''], ['ok','אושר עד קריית ביאליק','הנס מולר 6']]
    },
    'קריית ביאליק': {
      region: 'krayot',
      deliv: [['ok','שופרסל אונליין','משלוח 35.90 ₪','איסוף עצמי מדרך עכו 192, קריית ביאליק (15 ₪)'],
              ['ok','קרפור אונליין','משלוח 35.90 ₪ · מינימום 200 ₪'],
              ['ok','טיב טעם אונליין','משלוח 29.90 ₪ · לא כשר','איסוף עצמי מחוצות המפרץ (15 ₪)'],
              ['ok','רמי לוי אונליין','משלוח 35.90 ₪ · המחירים לפי סניף עין המפרץ, באתר עשויים להיות שונים'],
              ['ok','קשת טעמים אונליין','משלוח 35.90 ₪ · ממרכז המשלוחים בצפון, המחירים שם עשויים להיות שונים מהסניף · לא כשר'],
              ['no','סאלח דבאח','אין הזמנה אונליין'], ['no','אושר עד','אין הזמנה אונליין'], ['no','יוחננוף','אין הזמנה אונליין']],
      near: [['ok','סאלח דבאח עין המפרץ',''], ['ok','אושר עד קריית ביאליק','הנס מולר 6'], ['ok','רמי לוי עין המפרץ',''], ['ok','יוחננוף חוצות המפרץ',''], ['ok','קשת טעמים קריית חיים','איצטדיון 5']]
    },
    // checked 30/12/2026 for Modiin: Carrefour (from Ramla Online) and Tiv Taam deliver; Shufersal and Rami Levy online not checked yet
    'מודיעין': {
      region: 'modiin',
      deliv: [['q','שופרסל אונליין','עוד לא בדקנו את המשלוח למודיעין. כדאי לבדוק באתר לפני שמזמינים'],
              ['ok','קרפור אונליין','משלוח 35.90 ₪ · מינימום 200 ₪'],
              ['ok','טיב טעם אונליין','משלוח 29.90 ₪ · לא כשר'],
              ['q','רמי לוי אונליין','עוד לא בדקנו את המשלוח למודיעין'],
              ['no','יוחננוף','אין הזמנה אונליין']],
      near: [['ok','רמי לוי מודיעין','אזור התעשייה שילת'], ['ok','יוחננוף ישפרו','מרכז ישפרו'], ['ok','יוחננוף כרמים','']]
    },
    // checked 30/12/2026 for moshav Yesha (Eshkol): Carrefour's delivery areas don't include it; Shufersal not checked yet
    'ישע': {
      region: 'eshkol',
      deliv: [['q','שופרסל אונליין','עוד לא בדקנו אם יש משלוח לישע. כדאי לבדוק באתר לפני שמזמינים'],
              ['no','קרפור אונליין','לא משלחת לישע לפי אזורי המשלוח'],
              ['q','רמי לוי אונליין','עוד לא בדקנו אם יש משלוח לישע'],
              ['no','יוחננוף','אין הזמנה אונליין']],
      near: [['ok','רמי לוי נתיבות','צומת בית הגדי'], ['ok','רמי לוי אופקים','מנחם בגין 2'], ['ok','יוחננוף נתיבות','בעלי המלאכה 2, אזור התעשייה']]
    },
    'צור הדסה': {
      region: 'tzur',
      deliv: [['ok','שופרסל אונליין','משלוח 35.90 ₪'], ['ok','קרפור אונליין','משלוח 35.90 ₪'], ['ok','רמי לוי אונליין','משלוח 35.90 ₪ · המחירים לפי סניף ביתר עילית'], ['no','חצי חינם','לא משלחת לצור הדסה']],
      near: [['ok','מחסני השוק · סופר ספיר צור הדסה','בישוב'], ['ok','קרפור היפר בית שמש','קנייה בסניף'], ['ok','רמי לוי · אושר עד ביתר עילית','קנייה בסניף'], ['ok','רמי לוי גוש עציון','צומת הגוש · קנייה בסניף'], ['ok','יוחננוף · קשת טעמים ירושלים','קנייה בסניף']]
    }
  };
  // each chain's own website (online ordering, or the chain's site for in-store chains)
  const SITE = {
    SH: 'https://www.shufersal.co.il/online/', SD: 'https://www.shufersal.co.il/online/', SJ: 'https://www.shufersal.co.il/online/',
    CO: 'https://www.carrefour.co.il/', CB: 'https://www.carrefour.co.il/', CR: 'https://www.carrefour.co.il/',
    RL: 'https://www.rami-levy.co.il/he', RR: 'https://www.rami-levy.co.il/he',
    OA: 'https://www.osherad.co.il/', OR: 'https://www.osherad.co.il/', YO: 'https://yochananof.co.il/', YR: 'https://yochananof.co.il/',
    KT: 'https://www.keshet-teamim.co.il/', KR: 'https://www.keshet-teamim.co.il/', TO: 'https://www.tivtaam.co.il/',
    HH: 'https://shop.hazi-hinam.co.il/', VI: 'https://www.victoryonline.co.il/'
  };
  function siteBtn(s, label){ return SITE[s.id] ? el('a', {class:'chip', style:'min-height:44px;padding:0 14px;display:inline-flex;align-items:center;text-decoration:none', href: SITE[s.id], target:'_blank', rel:'noopener', text: label || ((s.mode === 'delivery' ? 'להזמנה באתר ' : 'לאתר ') + s.name + ' ↗')}) : null; }
  // where each online store's own site can open a product (search by barcode; by name for produce without one)
  const SHOP_LINK = {
    // Shufersal's product code is the barcode, minus a leading 729000 (and its zeros) on older Israeli barcodes
    SH: q => /^\d{8,14}$/.test(q) ? 'https://www.shufersal.co.il/online/he/p/P_' + (q.startsWith('729000') ? q.slice(6).replace(/^0+/, '') : q)
                                   : 'https://www.shufersal.co.il/online/he/search?text=' + encodeURIComponent(q),
    CO: q => 'https://www.carrefour.co.il/search/' + encodeURIComponent(q),
    CB: q => 'https://www.carrefour.co.il/search/' + encodeURIComponent(q),
    CR: q => 'https://www.carrefour.co.il/search/' + encodeURIComponent(q),
    // Keshet Teamim and Tiv Taam run on the same shop platform as Carrefour (/search/<words>), checked 11/2026
    KT: q => 'https://www.keshet-teamim.co.il/search/' + encodeURIComponent(q),
    KR: q => 'https://www.keshet-teamim.co.il/search/' + encodeURIComponent(q),
    TO: q => 'https://www.tivtaam.co.il/search/' + encodeURIComponent(q),
    // Rami Levy's prices come from its stores; the link opens Rami Levy Online, where prices can differ slightly
    RL: q => 'https://www.rami-levy.co.il/he/online/search?q=' + encodeURIComponent(q),
    RR: q => 'https://www.rami-levy.co.il/he/online/search?q=' + encodeURIComponent(q)
  };
  const isBarcode = c => /^\d{8,14}$/.test(c) && !/^0+$/.test(c);
  // produce and other weighed items carry the chain's own short codes, which its site search doesn't know: search by name
  const shopQuery = it => (isBarcode(it[0]) && it[3] !== 1 && !/^72900000\d{5}$/.test(it[0])) ? it[0] : it[1].split(' ').slice(0, 3).join(' ');
  // weighed products are priced per kg; one "unit" on the list is about this many kg
  const KG_PER_UNIT = [[/עוף שלם/, 1.8], [/בטטה|תפוח אדמה|תפו"א/, 1], [/./, 1]];
  const kgPerUnit = t => KG_PER_UNIT.find(([re]) => re.test(t))[1];
  const SPLIT_MIN = 15;     // don't suggest two shops for less than this
  const DELIV_PREF = 15;    // prefer home delivery when it costs at most this much more

  const SAMPLE = `קוטג'
2 חלב דל לקטוז
גבינה צהובה
גבינה בולגרית
ביצים
2 טונה בשמן
2 שמן קנולה
רסק עגבניות
פסטה
טחינה
מלפפונים
2 תפוחי אדמה
בצל יבש
אבוקדו
לימון
2 עוף שלם
חזה עוף
בשר טחון`;
  const SYN = [
    [/^קל שמן|^תרסיס שמן|^ספריי שמן|^שמן בתרסיס/, '%תרסיס.*שמן|תרסיס פאם'],
    [/^קמח ללא גלוטן|^קמח נטול גלוטן|^קמח לאפייה ללא גלוטן/, '%^(קמח|מיקס|תערובת קמחים).*(ללא|נטול) גלוטן'],
    [/^בולגרית קוביות|^קוביות בולגרית/, '%בולגרית.*קובי|קובי.*בולגרית'],
    [/^מלפפון חמוץ|^מלפפונים חמוצים|^חמוצים/, 'מלפפונים במלח'],
    [/^שוקו$/, 'שוקו ליטר'],
    [/^גבינה צהובה מגורדת|^צהובה מגורדת/, 'צהובה מגורדת'],
    [/^חלב עופרי|^חלב דל לקטוז|^חלב נטול לקטוז/, 'חלב לקטוז'],
    [/^חלב שי?בולת|^חלב שבולת|^משקה שיבולת/, 'משקה שיבולת שועל'],
    [/^חלב רגיל|^חלב$/, 'חלב 3%'],
    [/^קוטג'?\s*$/, 'קוטג 250'],
    [/^ביצים|^ביצה/, 'ביצים L'],
    [/^פרורי לחם|^פירורי לחם/, 'פירורי לחם'],
    [/^נייר כסף/, 'רדיד אלומיניום'],
    [/^נרות נשמה|^נר נשמה/, 'נר נשמה'],
    [/^גמבה|^פלפל אדום$/, '~פלפל אדום'],
    [/^פלפל שחור/, '%^פלפל שחור טחון'],
    [/^(פטרוזליה|פטרוזיליה|כוסברה|שמיר|נענע|בזיליקום|כרפס)$/, '%HERB'],
    [/^משקה חלב עם קקאו|^חלב עם קקאו|^משקה שוקו/, 'שוקו'],
    [/^סוכר$|^סוכר לבן/, '%^סוכר( סוגת)? לבן'],
    [/^נייר סופג|^מגבות נייר/, 'מגבות נייר'],
    [/^קורנפלקס (קופסאות|קופסא|מארז|אישי|קטנ)/, '%^מארז קורנפלקס|^קורנפלקס.*(מארז|אישי|מיני)'],
    [/^תמרים (עם|ו)אגוזים|^תמר(ים)? ממולא/, 'תמרים אגוזים'],
    [/^דגים$|^דג$|^פילה דג$/, '%^פילה (סלמון|אמנון|מושט|בקלה|הייק|נסיכת|לברק|דניס|טילפיה|מוסר)(?!.*(מעושן|מלוח|כבוש|בשמן|ברוטב|פרוס))'],
    [/^תפוחי אדמה|^תפוח אדמה/, '~תפוח אדמה|תפו"א'],
    [/^מלפפונים|^מלפפון/, '~מלפפון'],
    [/^עגבניות$|^עגבניה$/, '~עגבני'],
    [/^בצל יבש|^בצל$/, '~בצל יבש'],
    [/^בצל אדום/, '~בצל אדום'],
    [/^שוקית|^שוקיים/, '~שוקיים'],
    [/^סלומון|^סלמון|^דג סלומון/, '~סלמון'],
    [/^בשר טחון|^טחון/, '~בשר בקר טחון|טחון בקר|בשר טחון'],
    [/^עוף שלם/, '~עוף שלם'],
    [/^חזה עוף/, '~חזה עוף'],
    [/^כתף (בקר|עגל)/, '~כתף'],
    [/^פרגיות|^פרגית/, '~פרגי'],
    [/^שעועית אדומה קפואה/, 'שעועית אדומה'],
    [/^שום קלוף/, 'שום קלוף']
  ];
  const PRODUCE = ['אבוקדו','לימון','חציל','כרובית','בטטה','כרוב','גזר','פלפל','תפוח','תפוחים','דלעת','כרישה','פטרוזליה','כוסברה','כרפס','במיה','לוביה','רימון','תמרים','מנגולד','פטריות','חסה','בננה','אגס','קישוא','שמיר','נענע','ענבים','תפוז','קלמנטינה'];
  const DEPTS = [
    ['ירקות ופירות', m => m.mode === 'fresh' && !/עוף|בשר|טחון|שוקיים|פרגי|סלמון|דג/.test(m.line.text)],
    ['בשר, עוף ודגים', m => /עוף|בשר|טחון|שוקיים|פרגי|סלמון|דג |דגים|שניצל|קבב|המבורגר/.test(m.line.text)],
    ['מוצרי חלב וביצים', m => /חלב|גבינ|יוגורט|קוטג|ביצ|חמאה|שמנת|מוצרלה|בולגרית|צהובה|לבן|מעדן|שוקו/.test(m.line.text)],
    ['לחם ומאפים', m => /לחם|פיתה|פיתות|לחמני|חלה|בגט|טורטיה/.test(m.line.text)],
    ['ניקיון ונייר', m => /נייר|סבון|אקונומיקה|מרכך|אבקת כביסה|ג'ל כביסה|שקיות|ניקוי|מגבונים|טישו|רדיד|נר /.test(m.line.text)],
    ['מזווה ושאר המוצרים', () => true]
  ];

  // ---------- helpers ----------
  const $ = s => document.querySelector(s);
  const el = (tag, attrs, ...kids) => { const e = document.createElement(tag); if (attrs) for (const [k,v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } kids.flat().forEach(k => k != null && e.append(k)); return e; };
  const fmt = n => n.toLocaleString('he-IL',{minimumFractionDigits:2,maximumFractionDigits:2});
  const LS = {get(k){ try { return localStorage.getItem('hasal:' + k); } catch(e) { return null; } },
              set(k,v){ try { localStorage.setItem('hasal:' + k, v); return true; } catch(e) { return false; } },
              json(k, d){ try { const v = JSON.parse(localStorage.getItem('hasal:' + k)); return v == null ? d : v; } catch(e) { return d; } }};
  const keyOf = t => t.replace(/['״"׳`]/g,'').replace(/\s+/g,' ').trim();
  // a quiet live region for screen readers
  const LIVE = el('div', {'aria-live':'polite', style:'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'}); document.body.append(LIVE);
  function announce(t){ LIVE.textContent = ''; setTimeout(() => { LIVE.textContent = t; }, 50); }
  // "עודכן היום 17:42" instead of a full date that wraps on narrow phones
  function shortWhen(u){
    const m = /^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})/.exec(u || ''); if (!m) return u || '';
    const d = new Date(), today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return 'עודכן ' + (m[1] === today ? 'היום ' + m[2] : m[1].split('-').reverse().slice(0, 2).join('.') + ' ' + m[2]);
  }
  let hinted = false;
  function hintGo(){ if (hinted) return; hinted = true; toast('נשמר ✓ כשמסיימים, לוחצים למטה על "מצאו לי את הסל הזול"'); }
  function toast(msg){ const t = el('div', {class:'toast', role:'status', text: msg}); document.body.append(t); setTimeout(() => t.remove(), 5000); }
  const ICON = {
    ok: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8a4a2b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="כן"><path d="M5 12l5 5 9-10"/></svg>',
    no: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a33a2b" stroke-width="2.5" stroke-linecap="round" role="img" aria-label="לא"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    q:  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8a4b00" stroke-width="2.2" stroke-linecap="round" role="img" aria-label="לבדיקה"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>',
    x:  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  const iconEl = k => { const s = el('span', {style:'display:flex;flex:none'}); s.innerHTML = ICON[k]; return s; };

  // ---------- state ----------
  let SET = Object.assign({city:'צור הדסה', street:'', num:'', club:true, img:true, kosher:'regular', areas:{delivery:true, local:true, bs:true, beitar:true, etzion:true, jlm:true}}, LS.json('settings', {}));
  const saveSet = () => LS.set('settings', JSON.stringify(SET));
  // remembered choices: product name -> barcode, 'cheapest' or 'fresh'. Built without a prototype, and
  // anything else (a shared link is written by someone else) is dropped.
  const cleanChoices = c => { const o = Object.create(null); if (c && typeof c === 'object') Object.keys(c).slice(0, 500).forEach(k => { if (k.length <= 120 && typeof c[k] === 'string' && /^(cheapest|fresh|\d{1,20})$/.test(c[k])) o[k] = c[k]; }); return o; };
  let CHOICES = cleanChoices(LS.json('choices', {}));
  const saveChoices = () => LS.set('choices', JSON.stringify(CHOICES));
  // "our products": barcodes the family really buys (imported from a past order). Stay on this phone only.
  let FAV = new Set((LS.json('fav', []) || []).filter(x => typeof x === 'string' && /^\d{1,20}$/.test(x)).slice(0, 2000));
  const saveFav = () => LS.set('fav', JSON.stringify([...FAV]));
  let FAVIT = null;   // the catalog items of FAV, built when needed
  const favItems = () => FAVIT || (FAVIT = CAT.filter(it => FAV.has(it[0])));
  // personal discounts the family gets per chain (club, credit card), in percent
  const DISC_CHAINS = ['שופרסל', 'רמי לוי', 'קרפור', 'אושר עד', 'יוחננוף', 'טיב טעם', 'קשת טעמים', 'סאלח דבאח', 'ויקטורי', 'מחסני השוק', 'חצי חינם'];
  const chainOf = s => DISC_CHAINS.find(c => s && s.name && s.name.startsWith(c)) || null;
  const discOf = k => { const c = chainOf(STORES[k]); const v = c && SET.disc ? +SET.disc[c] : 0; return v > 0 && v <= 30 ? v / 100 : 0; };
  let LIST = [];  // [{text, qty}]
  let CAT = [], STORES = [], UPDATED = '', REPORT = {};
  let MATCHES = [], OPTIONS = [], REC = null, SEL = null, NOTE = '';
  let dirty = true;

  function parseList(text){
    const seen = new Map();
    text.split(/\n/).forEach(raw => {
      let l = raw.replace(/\[[ xX]?\]/g,'').replace(/\(.*?\)/g,'').replace(/^[\s•\-–*·]+/,'').replace(/\s+/g,' ').trim();
      if (!l) return;
      let q = 1, m;
      if ((m = l.match(/^(.*?)\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*$/))) { q = +m[2]; l = m[1].trim(); }
      else if ((m = l.match(/^(\d+(?:\.\d+)?)\s*[×xX*]\s*(.+)$/))) { q = +m[1]; l = m[2].trim(); }
      else if ((m = l.match(/^(\d+(?:\.\d+)?)\s+(.+)$/))) { q = +m[1]; l = m[2]; }
      else if ((m = l.match(/^(.+?)\s+(\d+(?:\.\d+)?)$/)) && +m[2] < 12 && !/^ביצ/.test(m[1])) { q = +m[2]; l = m[1]; }
      l = l.replace(/^[\s\-–:]+/, '').trim();   // "1.00 - חלב" (lists copied from other apps)
      if (!l) return;
      // "2 ק"ג גזר", "500 גרם גבינה", "חצי קילו עגבניות": the unit is about the quantity, not the product
      if ((m = l.match(/^(?:ק["״׳']?ג|קילו|kg)\s+(.+)$/i))) l = m[1];
      else if ((m = l.match(/^(?:גרם|גר['׳]?|g)\s+(.+)$/i)) && q >= 50) { q = +(q / 1000).toFixed(3); l = m[1]; }
      else if ((m = l.match(/^חצי (?:קילו|ק["״׳']?ג) (.+)$/))) { q = 0.5; l = m[1]; }
      const key = keyOf(l);
      if (seen.has(key)) seen.get(key).qty += q; else seen.set(key, {text:l, qty:q});
    });
    return [...seen.values()];
  }
  const listText = () => LIST.map(x => (x.qty !== 1 ? x.qty + ' ' : '') + x.text).join('\n');
  function saveList(){ LS.set('list', listText()); dirty = true; }

  // ---------- matching (same rules as before) ----------
  function queryFor(text){
    let t = text.replace(/['׳`]/g,'');
    const short = t.replace(/ (טרי|טריה|טריות|טריים|במשקל|יחידה|ארוז|ארוזה|ארוזים|ארוזות|מובחר|מובחרת)(?= |$)/g, '').replace(/\s+/g, ' ').trim();
    if (short) t = short;
    for (const [re, q] of SYN) if (re.test(t)) return q === '%HERB' ? '%HERB:' + t.trim() : q;
    if (!/ (עם|ו?אגוזים|ממולא|מיובש|קפוא|יבש|טחון|קלוי) /.test(' ' + t + ' ') && t.trim().split(/\s+/).length <= 2 && PRODUCE.some(p => t.startsWith(p))) return '~' + t.split(' ')[0].replace(/ים$|ות$/, '');
    return t;
  }
  const unit = (it, k, qty) => { const p = it[4][k]; if (!(p > 0)) return null; const pr = it[5][k]; return (pr && qty >= pr[0] && (SET.club || !pr[2])) ? pr[1] : p; };
  const promoAt = (it, k, qty) => { const pr = it[5][k]; return !!(pr && qty >= pr[0] && (SET.club || !pr[2]) && it[4][k] > 0); };

  // ---------- search: forgiving, like a supermarket site ----------
  const FINAL = {'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
  function norm(t){
    let x = (' ' + t + ' ').toLowerCase().replace(/[״"'׳`]/g, '').replace(/[ךםןףץ]/g, c => FINAL[c])
      .replace(/([\u05d0-\u05ea])(\d)/g, '$1 $2').replace(/(\d%?)([\u05d0-\u05ea])/g, '$1 $2').replace(/[+*]/g, ' ').replace(/\s+/g, ' ');
    x = x.replace(/ (ללס|ללתס|ללא תס)(?= )/g, ' ללא סוכר').replace(/ ללג(?= )/g, ' ללא גלוטנ');
    x = x.replace(/ (למריחה|מריחה|ממרחי)(?= )/g, ' ממרח').replace(/ עופ טוב(?= )/g, ' עופטוב');
    x = x.replace(/ (דבח|דאבח|דבאך|דאבאח|דבאכ|דבכ)(?= )/g, ' דבאח').replace(/ (סלאח|סאלכ|סלח)(?= דבאח )/g, ' סאלח');
    x = x.replace(/ (תחתוניות|תחתוניה|תחתונית|פנטילינר|פנטי ליינר|ליינרימ)(?= )/g, ' מגנ תחתונ').replace(/ מגני תחתונימ(?= )/g, ' מגנ תחתונ').replace(/ (אולווייז|אולוויז|אולויז|אולוייז|אולווז)(?= )/g, ' always');
    x = x.replace(/ ל[\/.]ס\.?(?= )/g, ' ללא סוכר').replace(/ (ללא|בלי) תוספת סוכר(?= )/g, ' ללא סוכר')
         .replace(/ (בלי|נטול|נטולת|נטולי)(?= )/g, ' ללא').replace(/ דיאט(?= )/g, ' ללא סוכר');
    return x.replace(/[^א-תa-z0-9%.]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const nameN = it => it._n || (it._n = ' ' + norm(it[1]) + ' ');
  const stem = w => w.length >= 5 ? w.replace(/(ימ|ות|יות)$/, '') : w;
  function oneEdit(a, b){  // a typo of one letter (swap, extra, missing or wrong)
    if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
    let i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++e > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { if (a[i+1] === b[j] && a[i] === b[j+1]) { i += 2; j += 2; continue; } i++; j++; }
    }
    return e + (a.length - i) + (b.length - j) <= 1;
  }
  function tokHit(tk, n){  // 3 = whole word, 2 = part of a word, 1 = singular/plural or typo, 0 = no
    if (n.includes(' ' + tk + ' ')) return 3;
    if (n.includes(tk)) return 2;
    const st = stem(tk); if (st !== tk && n.includes(st)) return 1;
    if (tk.length >= 4) { for (const w of n.trim().split(' ')) if (oneEdit(tk, w) || oneEdit(stem(tk), stem(w))) return 1; }
    return 0;
  }
  // rank catalog items for a free-text query; strict = every word must match
  // how rare a word is in the catalogue: a brand ("נוטלה") counts for more than a common word ("שוקולד")
  const DF = new Map();
  function rarity(tk){
    if (!DF.has(tk)) { let c = 0; for (const it of CAT) if (nameN(it).includes(tk)) c++; DF.set(tk, c); }
    return Math.log(1 + CAT.length / (1 + DF.get(tk)));
  }
  // words that describe the shopper, not the product
  const STOP = new Set(['לנשימ','לאישה','לגברימ','לגבר','לילדימ','לילד','לבית','רגיל','רגילה','טוב','טובה','שלי','של']);
  function searchCat(text, strict, limit){
    const toks = norm(text).split(' ').filter(t => t && t.length > 1 && !STOP.has(t));
    if (!toks.length) return [];
    const w = toks.map(t => { const r = rarity(t); return (!strict && DF.get(t) === 0) ? 0 : r; }), total = w.reduce((a, b) => a + b, 0);
    if (!total) return [];
    const qn = ' ' + toks.join(' ') + ' ';
    const out = [];
    for (const it of CAT) {
      const n = nameN(it);
      let hits = 0, got = 0, score = 0;
      for (let i = 0; i < toks.length; i++) { if (!w.at(i)) continue; const h = tokHit(toks.at(i), n); if (h) { hits++; got += w.at(i); score += h * 50 * w.at(i); } else if (strict) break; }
      // strict: every word; forgiving: the words found carry at least half the query's weight
      if (strict ? hits < toks.length : (!hits || got < total * 0.5)) continue;
      if (!strict && !got) continue;
      const ps = it[4].filter(p => p > 0).sort((a,b) => a-b);
      const brand = w.some(x => x >= 6 && x < 99);  // a rare word such as a brand name: the product type does not matter as much
      const combo = !brand && / עמ | סלט | ממרח | פסטה | רוטב | כריכ | ארוחה /.test(n) && !/ עמ | סלט | ממרח | פסטה | רוטב /.test(qn);
      const other = (n.match(/ (מעדנ|משקה|חטיפ|עוגיות|עוגיה|גלידה|דגני|קראנצ|ביסלי|פריכיות|ופל|וופל|קרמ|פודינג|טבלי|מוס|בראוני|ביסקוויט|ביסקוויטימ|ללא|לקטוז|לקטז|סויה|שקדימ|שיבולת|וניל|אבקת|קלוי|מעושנ|מלוח|כבוש|בחומצ|מיובש|טחונ|טחונה|סוכריות|סוכריה) /g) || []).some(w => !qn.includes(w));
      score += got / total * 400 + hits * 60 + (n.startsWith(' ' + toks[0]) ? 150 : 0) + ps.length * 40 - (ps[Math.floor(ps.length/2)] || 100) * 0.3 - (combo ? 600 : 0) - (other ? 400 : 0);
      const qp = qn.match(/ \d+(?:\.\d+)?% /g), ip = n.match(/ \d+(?:\.\d+)?% /g);
      if (qp && ip && !qp.some(x => ip.includes(x))) score -= 900;                                   // 5% asked, 9% found
      if (/ (קפוא|קפואה|קפואימ|קפואות|מוקפא|מוקפאת|מוקפאימ) /.test(n) && !/ (קפוא|מוקפא)/.test(qn)) score -= 500;
      const VAR = / (לימונ|וניל|דובדבנ|אפרסק|מנגו|תות|ענבימ|צמחי|צמחיימ|טבעוני|לייט|בטעמ|מפולפל|פסטרמה|מעושנ|פרוס|נקניק|זוגלובק) /g;
      for (const v of (n.match(VAR) || [])) if (!qn.includes(v)) score -= 350;
      out.push({it, score, hits});
    }
    out.sort((a,b) => b.score - a.score);
    return out.slice(0, limit || 12);
  }

  function match(line){
    const q = queryFor(line.text);
    if (q.startsWith('~')) {
      const alts = q.slice(1).split('|');
      const cands = CAT.filter(it => (it[3] === 1 || /1 ?ק"?ג|קג|\s1$/.test(it[1])) && alts.some(a => it[1].startsWith(a)) && !/אורגני|במשקל.*מלח|כבוש|חמוץ|מטוגן|שבבים|פסטרמה|מעושן|קפוא|נקניק|בגריל|מבושל|כבש/.test(it[1]));
      const w2 = norm(line.text).split(' ').slice(1).filter(w => w.length > 2 && !/^(טרי|טריה|טריות|טריימ|במשקל|יחידה|ארוז|ארוזימ|ארוזות)$/.test(w));
      if (w2.length) { const sub = cands.filter(it => w2.every(w => tokHit(w, nameN(it)))); if (sub.length) cands.splice(0, cands.length, ...sub); }
      const fm = {line, mode:'fresh', cands, chosen:'auto', kg: kgPerUnit(line.text)};
      // packed versions too (a 1 kg bag, baby carrots...), so the shopper can pick one
      const word = alts[0], fresh = new Set(cands);
      const packs = searchCat(word, true, 40).map(x => x.it)
        .filter(it => !fresh.has(it) && it[3] !== 1 && !/מיצ|מיץ|סלט|מרק|עוגה|עוגת|מחית|ממרח|חמוצ|כבוש|מוחמצ|רוטב|אבקת|תבלינ|קרקר|חטיפ|צ.?יפס|מטוגנ|מקלות|שבבי|בנזוגל|בייבי|פרוט|קוריאני|חתונה|קצוצ|מרוסק|קוביות|רסק|מקולפ|משומר|שימורי|יכין|זרעימ|זרעים|חמוץ|קורנישון|פיקנטי|מיובש|במלח|בחומצ|בחומץ|חתוכות|ספרינג|עיטור|לחות|סטיק|תחליב|סבונ|סבון|\d\s*(ל|ליטר|מל|מ"ל)(\s|$)/.test(it[1]) && norm(it[1]).startsWith(norm(word).slice(0, 3)))
        .slice(0, 8);
      // the fresh kinds themselves (loose, a packed bag...), each as its own choice
      const seen = new Set(), kinds = cands.slice().sort((a, b) => b[4].filter(p => p > 0).length - a[4].filter(p => p > 0).length)
        .filter(it => { const k = norm(it[1]); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
      packs.unshift(...kinds);
      fm.fresh = cands; fm.packs = packs;
      const c = CHOICES[keyOf(line.text)];
      if (c && c !== 'cheapest' && c !== 'fresh') {
        let i = packs.findIndex(it => it[0] === c);
        if (i < 0) { const it = CAT.find(x => x[0] === c); if (it) { packs.unshift(it); i = 0; } }
        if (i >= 0) return {line, mode:'pack', cands: packs, chosen: i, remembered: true, fresh: cands, packs, kg: fm.kg};
      }
      return fm;
    }
    if (q.startsWith('%')) {
      const re = q.startsWith('%HERB') ? new RegExp('^' + q.slice(6).replace(/['׳`]/g, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^פטרוזי?ליה/, 'פטרוזי?ליה') + '(?!.*(טחונ|צנצנת|מיובש|גרם|ג\'|קפוא|מוקפא|קצוצ|יבש|קוביות|תבלין))') : new RegExp(q.slice(1));
      let cands = CAT.filter(it => re.test(it[1]) && !/עוגה|בראוני|נאצ|אטריות|חטיף/.test(it[1]));
      const lowest = it => Math.min(...it[4].filter(p => p > 0));
      cands.sort((a,b) => (b[4].filter(p => p > 0).length - a[4].filter(p => p > 0).length) || (lowest(a) - lowest(b)));
      return remember({line, mode:'pack', cands: cands.slice(0, 20), chosen: cands.length ? 'cheapest' : -1, variety: true});
    }
    let found = searchCat(q, true, 12), approx = false;
    if (!found.length) { found = searchCat(q, false, 12); approx = found.length > 0; }
    // a long name copied from another app: try its first words ("פפריקה מתוקה בשמן בסגנון מרוקאי…")
    if (!found.length && q.split(/\s+/).length > 4) { found = searchCat(q.split(/\s+/).slice(0, 3).join(' '), true, 12); approx = found.length > 0; }
    const cands = found.map(x => x.it);
    const missing = approx ? norm(q).split(' ').filter(t => t.length > 1 && DF.get(t) === 0) : [];
    return remember({line, mode:'pack', cands, chosen: cands.length ? 0 : -1, approx, missing});
  }
  function remember(m){
    const c = CHOICES[keyOf(m.line.text)];
    if (!c) return ours(m);
    if (!m.cands.length) return m;
    if (c === 'cheapest') { m.chosen = 'cheapest'; m.remembered = true; return m; }
    let i = m.cands.findIndex(it => it[0] === c);
    if (i < 0) { const it = CAT.find(x => x[0] === c); if (it) { m.cands.unshift(it); i = 0; } }
    if (i >= 0) { m.chosen = i; m.remembered = true; }
    return m;
  }
  // no remembered choice: prefer a product the family really buys, if one fits this line
  function ours(m){
    if (!FAV.size || m.mode !== 'pack') return m;
    let i = m.cands.findIndex(it => FAV.has(it[0]));
    if (i < 0) {
      const toks = norm(queryFor(m.line.text).replace(/^[%~]/, '')).split(' ').filter(t => t.length > 1 && !STOP.has(t));
      if (!toks.length || m.variety) return m;
      const hit = favItems().find(it => { const n = ' ' + norm(it[1]) + ' '; return toks.every(t => n.includes(' ' + t) || n.includes(t + ' ')); });
      if (!hit) return m;
      m.cands = [hit, ...m.cands.filter(x => x !== hit)]; i = 0;
    }
    m.chosen = i; m.fav = true; m.approx = false;
    return m;
  }
  // package size in grams or ml, from the product name ("1קג", "500 גרם", "10*10 גרם", "1.5 ליטר"); null when unknown
  function sizeOf(it){
    if (it._sz !== undefined) return it._sz;
    const n = it[1].replace(/["״']/g, '');
    let v = null, m = n.match(/(\d+(?:\.\d+)?)\s*[*x×]\s*(\d+(?:\.\d+)?)\s*(גרם|גר|ג|מל|מ"ל)?(?![\d])/);
    if (m && m[3]) v = +m[1] * +m[2];
    else if ((m = n.match(/(\d+(?:\.\d+)?)\s*(קג|ק"ג|קילו|ליטר|ל)(?![א-ת])/))) v = +m[1] * 1000;
    else if ((m = n.match(/(\d+(?:\.\d+)?)\s*(גרם|גר|ג|מל|מ"ל)(?![א-ת])/))) v = +m[1];
    return (it._sz = v && v > 0 && v < 50000 ? v : null);
  }
  // the typical package size of a line's choices, so "cheapest" means cheapest per kilo among normal sizes,
  // not a 10-gram sachet and not a 5-kilo sack
  function typicalSize(m){
    if (m._typ !== undefined) return m._typ;
    const z = m.cands.map(sizeOf).filter(Boolean).sort((a, b) => a - b);
    return (m._typ = z.length ? z[Math.floor(z.length / 2)] : null);
  }
  function linePrice(m, k){
    const p = linePriceRaw(m, k), f = discOf(k);
    return p && f ? {...p, total: p.total * (1 - f), u: p.u * (1 - f), disc: f} : p;
  }
  function linePriceRaw(m, k){
    const qty = m.line.qty;
    if (m.mode === 'fresh') {
      let best = null;
      for (const it of m.cands) { const u = unit(it, k, qty); if (u != null && (best == null || u < best.u)) best = {u, it}; }
      return best ? {total: best.u * qty * m.kg, it: best.it, u: best.u, promo: promoAt(best.it, k, qty)} : null;
    }
    if (m.chosen === 'cheapest') {
      const typ = typicalSize(m);
      let best = null;
      for (const it of m.cands) {
        const u = unit(it, k, qty); if (u == null) continue;
        const z = it[3] === 1 ? 1000 : sizeOf(it);
        if (typ && z && it[3] !== 1 && (z < typ / 2.5 || z > typ * 2.5)) continue;   // a sachet or a sack: not the same buy
        const key = typ && z ? u / z : u + 1e6;                                     // per gram when the size is known
        if (best == null || key < best.key) best = {u, it, key};
      }
      return best ? {total: best.u * qty, it: best.it, u: best.u, promo: promoAt(best.it, k, qty)} : null;
    }
    const it = m.cands[m.chosen]; if (!it) return null;
    const u = unit(it, k, qty);
    if (u != null) return {total: u * qty, it, u, promo: promoAt(it, k, qty)};
    // the product we picked isn't sold here; if the shopper didn't pick it by hand, take the next close match this chain has
    if (m.remembered || m.approx) return null;
    const words = x => norm(x[1]).split(' ').filter(w => w.length > 1 && !/\d/.test(w) && !/^(גרמ|גר|מל|ליטר|קג|יח|מארז)$/.test(w));
    const mine = words(it);
    for (let i = 0; i < m.cands.length; i++) {
      const a = m.cands[i], aw = words(a);
      // only the same kind of product: same first word and at least one more word in common ("נייר טואלט ...")
      if (a === it || aw[0] !== mine[0] || aw.filter(w => mine.includes(w)).length < 2) continue;
      const KIND = / (מעושנ|מעושנת|פסטרמה|מפולפל|פרוס|נקניק|קפוא|מוקפא|צמחי|צמחיימ) /, an = ' ' + norm(a[1]) + ' ', inn = ' ' + norm(it[1]) + ' ';
      if ((an.match(KIND) || [])[1] && !inn.includes((an.match(KIND) || [])[1])) continue;   // not smoked/deli/frozen instead of fresh
      const za = sizeOf(a), zi = sizeOf(it); if (za && zi && (za < zi / 2.5 || za > zi * 2.5)) continue;
      const ua = unit(a, k, qty);
      if (ua != null) return {total: ua * qty, it: a, u: ua, promo: promoAt(a, k, qty), alt: true};
    }
    return null;
  }
  function ensureMatches(){
    if (!dirty || !CAT.length) return;
    MATCHES = LIST.map(match); dirty = false;
  }

  // ---------- optimizer ----------
  const active = () => STORES.map((s,k) => ({...s, k})).filter(s => SET.areas[s.area] !== false);
  // where to buy a line that the chosen option's stores don't sell: the cheapest other store
  function elsewhere(m, o){
    let best = null;
    active().forEach(s => { if (o.sub.some(x => x.id === s.id)) return; const p = linePrice(m, s.k); if (p && (!best || p.total < best.p.total)) best = {s, p}; });
    return best;
  }
  const missText = (m, o) => { const e = elsewhere(m, o); return m.line.text + (e ? ' (יש ב' + e.s.name + ' · ' + fmt(e.p.total) + ' ₪)' : ' (לא נמכר באף רשת)'); };
  function compute(){
    ensureMatches();
    const act = active(), found = MATCHES.filter(m => m.cands.length);
    const subsets = [];
    act.forEach((a,i) => { subsets.push([a]); act.slice(i+1).forEach(b => subsets.push([a,b])); });
    OPTIONS = subsets.map(sub => {
      const assign = new Map(sub.map(s => [s.id, []]));
      let total = 0, missing = 0; const miss = [];
      found.forEach(m => {
        let best = null;
        sub.forEach(s => { const p = linePrice(m, s.k); if (p && (best == null || p.total < best.p.total - 1e-9 || (Math.abs(p.total-best.p.total) < 1e-9 && s.mode === 'delivery'))) best = {s, p}; });
        if (!best) { missing++; miss.push(m); return; }
        total += best.p.total; assign.get(best.s.id).push({m, p: best.p});
      });
      const used = sub.filter(s => assign.get(s.id).length);
      const fees = used.reduce((a,s) => a + s.fee, 0);
      const minOk = used.every(s => s.mode !== 'delivery' || assign.get(s.id).reduce((a,x) => a + x.p.total, 0) >= s.min);
      return {id: sub.map(s => s.id).join('+'), sub, used, assign, products: total, fees, total: total + fees, missing, miss, minOk};
    }).filter(o => o.used.length === o.sub.length && o.used.length && (o.used.length === 1 || o.minOk));
    OPTIONS.sort((a,b) => (a.missing - b.missing) || ((b.minOk?1:0) - (a.minOk?1:0)) || (a.total - b.total));
    // recommendation rules: one shop unless splitting really pays; delivery if it costs only a little more
    NOTE = ''; REC = OPTIONS[0] || null;
    if (!REC) return;
    const sameMiss = o => o.missing === REC.missing && o.minOk;
    const singles = OPTIONS.filter(o => o.used.length === 1 && sameMiss(o));
    const bestSingle = singles[0];
    const bestSplit = OPTIONS.find(o => o.used.length === 2 && sameMiss(o));
    if (REC.used.length === 2 && bestSingle) {
      const gain = bestSingle.total - REC.total;
      if (gain < SPLIT_MIN) { REC = bestSingle; NOTE = 'פיצול בין שתי רשתות חוסך רק ' + fmt(Math.max(gain,0)) + ' ₪, ולכן לא מוצע.'; }
      else NOTE = 'הפיצול בין שתי הרשתות חוסך ' + fmt(gain) + ' ₪ לעומת קנייה במקום אחד (' + bestSingle.used[0].name + ').';
    } else if (bestSplit && REC.used.length === 1) {
      const gain = REC.total - bestSplit.total;
      if (gain >= 0) NOTE = 'פיצול בין שתי רשתות היה חוסך רק ' + fmt(gain) + ' ₪, ולכן לא מוצע.';
    }
    if (REC.used.length === 1 && REC.used[0].mode === 'store') {
      const del = singles.find(o => o.used[0].mode === 'delivery');
      if (del && del.total - REC.total <= DELIV_PREF) { NOTE = 'משלוח עד הבית עולה רק ' + fmt(del.total - REC.total) + ' ₪ יותר מנסיעה לסניף, ולכן הוא מומלץ.'; REC = del; }
    }
    // a single shop that lacks only one or two items can beat a split: say so
    const near = OPTIONS.filter(o => o.used.length === 1 && o.minOk && o.missing > REC.missing && o.missing - REC.missing <= 2 && o.total < REC.total).sort((a,b) => a.total - b.total)[0];
    if (near && REC.used.length === 2) {
      const lack = near.miss.filter(t => !REC.miss.includes(t)).map(m => m.line.text);
      NOTE += (NOTE ? ' ' : '') + 'אפשר גם רק ב' + near.used[0].name + ': ' + fmt(near.total) + ' ₪, אבל אין שם ' + lack.join(', ') + '.';
    }
  }
  const optName = o => o.used.map(s => s.name).join(' + ');
  // home delivery for a store, by what we checked for the shopper's town
  TOWNS['קרית ביאליק'] = TOWNS['קריית ביאליק'];  // common spelling
  TOWNS['מושב ישע'] = TOWNS['ישע'];
  TOWNS['מודיעין מכבים רעות'] = TOWNS['מודיעין'];
  TOWNS['ירושלים פסגת זאב'] = TOWNS['פסגת זאב'];
  TOWNS['קריית חיים'] = TOWNS['חיפה']; TOWNS['קרית חיים'] = TOWNS['חיפה'];   // part of Haifa, next to the Krayot
  const ONLINE = {SH:'שופרסל', SD:'שופרסל', SJ:'שופרסל', SN:'סופר ספיר', SZ:'סופר ספיר', SP:'שופרסל', SA:'שופרסל', KC:'קשת', VA:'ויקטורי', OH:'אושר עד', M2:'מעיין 2000', CO:'קרפור', CB:'קרפור', CR:'קרפור', RL:'רמי לוי', RR:'רמי לוי', VI:'ויקטורי', HH:'חצי חינם', TO:'טיב טעם', YO:'יוחננוף', YR:'יוחננוף', OA:'אושר עד', OR:'אושר עד', KT:'קשת', KR:'קשת', DB:'סאלח דבאח'};
  function delivFor(s){
    const town = TOWNS[SET.city], chain = ONLINE[s.id];
    if (!town || !chain) return null;
    const r = town.deliv.find(x => x[1].startsWith(chain));
    if (!r) return null;
    const fee = +((r[2].match(/משלוח ([\d.]+)/) || [])[1] || (s.mode === 'delivery' ? s.fee : 0));
    return {st: r[0], name: r[1].replace(/ אונליין$/, '') + ' אונליין', note: r[2], fee, pickup: r[3] || ''};
  }
  // one line per shop on the option card: how the shopping gets home
  function delivLines(o){
    return o.used.map(s => {
      const d = delivFor(s), sub = o.assign.get(s.id).reduce((a, x) => a + x.p.total, 0);
      const pre = o.used.length > 1 ? s.name + ': ' : '';
      if (s.mode === 'delivery') {
        const min = s.min && sub < s.min ? ' · חסרים ' + fmt(s.min - sub) + ' ₪ למינימום' : (s.min ? ' · מינימום ' + s.min + ' ₪ ✓' : '');
        return {ok: !(d && d.st === 'q'), site: s.id, name: s.name, t: '🚚 ' + pre + (d && d.st === 'q' ? 'משלוח (עוד לא בדקנו לישוב שלכם)' : 'יש משלוח עד הבית ל' + SET.city + ' ✓') + ' · ' + fmt(s.fee) + ' ₪' + min + (d && d.pickup ? ' · או ' + d.pickup : '') + (d && /לא כשר/.test(d.note) ? ' · לא כשר' : '')};
      }
      if (d && d.st === 'ok') return {ok: true, site: ({CB:'CO', CR:'CO', RR:'RL', SD:'SH', SJ:'SH', SP:'SH', SA:'SH', KC:'KT', VA:'VI', RE:'RL', RT:'RL', RH:'RL', RZ:'RL', RS:'RL', OH:'OA', RJ:'RL', RG:'RL', RA:'RL', RK:'RL', YA:'YO', YK:'YO', KA:'KT', KK:'KT'})[s.id] || s.id, name: d.name, t: '🚚 ' + pre + 'יש משלוח ל' + SET.city + ' ✓ דרך ' + d.name + (d.fee ? ' · +' + fmt(d.fee) + ' ₪ = ' + fmt(sub + d.fee) + ' ₪' : '') + (/שונים/.test(d.note) ? ' · המחירים באתר עשויים להיות שונים מהסניף' : '') + (/לא כשר/.test(d.note) ? ' · לא כשר' : '')};
      if (d && d.st === 'no') return {ok: false, t: '🏬 ' + pre + (/^אין/.test(d.note) ? (pre ? '' : d.name.replace(/ אונליין$/, '') + ': ') + d.note : d.name.replace(/ אונליין$/, '') + ' לא משלחת ל' + SET.city) + ' · קנייה בסניף'};
      return {ok: false, t: '🏬 ' + pre + 'קנייה בסניף · משלוח מהרשת הזו עוד לא נבדק'};
    });
  }
  function optMode(o){
    if (o.used.length === 2) return (o.used.every(s => s.mode === 'store') ? 'שתי נסיעות לסניפים' : o.used.map(s => s.mode === 'store' ? 'סניף' : 'משלוח').join(' + ')) + (o.fees ? ' · כולל ' + fmt(o.fees) + ' ₪ משלוח' : '');
    const s = o.used[0];
    return s.mode === 'store' ? 'קנייה בסניף' : 'משלוח עד הבית · כולל ' + fmt(s.fee) + ' ₪ משלוח';
  }

  // ---------- navigation ----------
  const VIEWS = ['address','list','results','store','settings'];
  function go(v, push = true){
    VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
    ({address: renderAddress, list: renderList, results: renderResults, store: renderStore, settings: renderSettings})[v]();
    window.scrollTo(0, 0);
    if (push) history.pushState({v}, '', location.pathname);
  }
  window.addEventListener('popstate', e => go((e.state && e.state.v) || 'list', false));
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });

  // ---------- 0 · address ----------
  function renderAddress(){
    $('#a-city').value = SET.city; $('#a-street').value = SET.street; $('#a-num').value = SET.num;
    renderTown();
  }
  function renderTown(){
    const town = TOWNS[$('#a-city').value.trim()];
    const d = $('#a-deliv'), n = $('#a-near'); d.textContent = ''; n.textContent = '';
    const row = ([k, name, sub]) => el('div', {class:'rowi'}, iconEl(k), el('span', {class:'t'}, el('b', {text:name}), el('small', {text:sub})));
    if (town) { town.deliv.forEach(r => d.append(row(r))); town.near.forEach(r => n.append(row(r))); $('#a-note').textContent = ''; }
    else { d.append(row(['q','עוד לא בדקנו את הישוב הזה','ההשוואה כרגע מותאמת לצור הדסה ולסביבה'])); n.append(row(['q','סניפים קרובים','נוסיף כשנרחיב לישובים נוספים'])); $('#a-note').textContent = 'אפשר להמשיך, אבל המשלוחים והסניפים יחושבו כמו בצור הדסה.'; }
  }
  $('#a-city').addEventListener('input', renderTown);
  $('#a-go').addEventListener('click', () => {
    SET.city = $('#a-city').value.trim() || 'צור הדסה'; SET.street = $('#a-street').value.trim(); SET.num = $('#a-num').value.trim();
    saveSet(); LS.set('onboarded', '1'); loadCatalog(); go('list');
  });

  // ---------- 1 · list ----------
  function chipFor(m){
    if (!CAT.length) return [];
    if (!m.cands.length) return [el('button', {type:'button', class:'chip bad', text:'לא נמצא · לתקן שם', onclick: () => openSheet(m)})];
    if (m.mode === 'fresh') {
      const t = 'במשקל · ' + (m.kg !== 1 ? '≈' + m.kg + ' ק״ג ליחידה · ' : 'כמות בק״ג · ') + 'הזול בכל רשת';
      if (!m.packs || !m.packs.length) return [el('span', {class:'chip plain', text: t})];
      return [el('button', {type:'button', class:'chip' + (m.remembered ? ' mem' : ''), text: t, onclick: () => openSheet(m), 'aria-label': 'בחירת מוצר: ' + t}),
              el('button', {type:'button', class:'chip more', text: 'או ארוז · ' + m.packs.length + ' אפשרויות', onclick: () => openSheet(m)})];
    }
    const out = [];
    let txt, cls = 'chip';
    if (m.chosen === 'cheapest') { txt = m.variety ? 'הכי זול · ' + m.cands.length + ' סוגים' : 'הכי זול בכל רשת'; if (m.remembered) cls += ' mem'; }
    else { const it = m.cands[m.chosen]; txt = shortName(it[1]) + (m.remembered ? ' · נזכר' : m.fav ? ' · שלנו' : ''); if (m.remembered || m.fav) cls += ' mem'; else if (m.approx) { cls += ' approx'; txt = 'הכי קרוב: ' + txt; } }
    out.push(el('button', {type:'button', class: cls, text: txt, onclick: () => openSheet(m), 'aria-label': 'בחירת מוצר: ' + txt}));
    const more = m.cands.length - 1 + (m.fresh && m.fresh.length ? 1 : 0);
    if (more > 0 && m.chosen !== 'cheapest') out.push(el('button', {type:'button', class:'chip more', text: 'עוד ' + more + ' אפשרויות', onclick: () => openSheet(m)}));
    if (m.chosen !== 'cheapest' && m.cands[m.chosen] && m.cands[m.chosen][6]) out.push(el('span', {class:'chip il', text:'תוצרת ישראל'}));
    if (STORES.some((s,k) => { const p = linePrice(m, k); return p && p.promo; })) out.push(el('span', {class:'chip promo', text:'מבצע'}));
    return out;
  }
  const shortName = n => n.length > 26 ? n.slice(0, 25) + '…' : n;
  // a picture for each line, so the list is easy to scan (emoji: no outside images to load)
  const ICONS = [
    [/מלפפון חמוצ|חמוצים|מלפפונים במלח/, '🫙'], [/מלפפו[נן]/, '🥒'], [/עגבני/, '🍅'], [/חציל/, '🍆'], [/גזר/, '🥕'], [/בצל ירוק/, '🌱'], [/בצל/, '🧅'], [/שום/, '🧄'],
    [/תפוח אדמה|תפו"?א|תפוחי אדמה|בטטה/, '🥔'], [/פלפל/, '🫑'], [/חסה|כרוב|עלי|תרד|ברוקולי/, '🥬'], [/אבוקדו/, '🥑'], [/תירס/, '🌽'], [/פטריות/, '🍄'],
    [/לימו[נן]/, '🍋'], [/תפוז|קלמנטינה|מנדרינה/, '🍊'], [/בננ|בנא?נה/, '🍌'], [/ענב/, '🍇'], [/אבטיח/, '🍉'], [/מלון/, '🍈'], [/תות/, '🍓'], [/אגס/, '🍐'], [/אפרסק|נקטרינה/, '🍑'], [/דובדב/, '🍒'], [/אננס/, '🍍'], [/מנגו/, '🥭'], [/קיווי/, '🥝'], [/קוקוס/, '🥥'], [/תפוח/, '🍎'],
    [/פטרוזליה|כוסברה|שמיר|נענע|בזיליקום|כרפס/, '🌿'],
    [/חלב/, '🥛'], [/קוטג|גבינה|גבינת|לבנה|בולגרית|צפתית|מוצרלה|פרמזן/, '🧀'], [/יוגורט|מעדן|אשל|^לבן|שמנת/, '🥣'], [/חמאה/, '🧈'], [/ביצ/, '🥚'],
    [/עוף|פרגית|שניצל|כרעיים|כנפיים|הודו/, '🍗'], [/בשר|טחון|סטייק|אנטריקוט|קבב|המבורגר/, '🥩'], [/נקניק|פסטרמה/, '🌭'], [/(^| )דג(ים|י ים)?( |$)|סלמון|אמנון|טונה|סרדינים|מושט|לברק/, '🐟'],
    [/לחם|חלה|לחמני|פיתה|באגט|טורטיה/, '🍞'], [/פסטה|ספגטי|פתיתים|אטריות|מקרוני|פוזילי/, '🍝'], [/אורז/, '🍚'], [/קמח|שמרים/, '🌾'], [/^(סוכר|מלח)/, '🧂'], [/דבש/, '🍯'],
    [/שמן/, '🫒'], [/זית/, '🫒'], [/טחינה|חומוס|ממרח|ריבה|קטשופ|מיונז|חרדל|רסק|רוטב/, '🥫'], [/שימור|תירס מתוק|שעועית|קטניות|עדשים/, '🥫'],
    [/שוקולד|במבה|ביסלי|חטיף|עוגי|ופל|ממתק|סוכרי|קרקר/, '🍫'], [/דגני|קורנפלקס|שיבולת|גרנולה/, '🥣'], [/קפה/, '☕'], [/(^| )תה( |$)/, '🫖'], [/(^| )מים( |$)|סודה/, '💧'], [/מיץ|שתייה|קולה|משקה/, '🧃'], [/יין|בירה/, '🍷'], [/גלידה|ארטיק/, '🍦'],
    [/נייר|טישו|מגבות/, '🧻'], [/סבון|שמפו|מרכך שיער|משחת שיניים|דאודורנט|טיפוח/, '🧴'], [/כביסה|כלים|אקונומיקה|ניקוי|מטליות|ספוג|שקיות/, '🧽'], [/חיתול|מגבונים/, '👶'], [/חתול|כלב/, '🐾']
  ];
  const iconFor = t => (ICONS.find(([re]) => re.test(t)) || [0, '🛒'])[1];
  // product photo by barcode: Rami Levy Online's image first, then Open Food Facts, else the emoji
  const OFF = LS.json('img-off', {});
  const realBarcode = c => /^\d{8,14}$/.test(c || '') && !/^72900000\d{5}$/.test(c);
  function offLookup(bc){
    if (bc in OFF) return Promise.resolve(OFF[bc]);
    return fetch('https://world.openfoodfacts.org/api/v2/product/' + bc + '.json?fields=image_front_small_url')
      .then(r => r.ok ? r.json() : {}).then(j => (j.product && /^https:\/\/images\.openfoodfacts\.org\//.test(j.product.image_front_small_url) && j.product.image_front_small_url) || '').catch(() => null)
      .then(u => { if (u !== null) { OFF[bc] = u; const k = Object.keys(OFF); if (k.length > 800) k.slice(0, 200).forEach(x => delete OFF[x]); LS.set('img-off', JSON.stringify(OFF)); } return u || ''; });
  }
  function pic(code, text, small){
    const box = el('span', {class:'ico' + (small ? ' sm' : ''), 'aria-hidden':'true', text: iconFor(text)});
    if (SET.img === false || !realBarcode(code)) return box;
    const img = new Image(); img.alt = ''; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';  // not lazy: a detached lazy image never loads
    let step = 0;
    img.onload = () => { if (img.naturalWidth > 8) { box.textContent = ''; box.append(img); } else img.onerror(); };
    img.onerror = () => { if (step++ > 0) return; offLookup(code).then(u => { if (u) img.src = u; }); };
    img.src = 'https://img.rami-levy.co.il/product/' + code + '/small.jpg';
    return box;
  }
  const lineCode = m => m && m.cands && m.cands.length && m.mode === 'pack' ? (m.chosen === 'cheapest' || m.chosen < 0 ? m.cands[0] : m.cands[m.chosen] || m.cands[0])[0] : null;
  // weighed lines (fruit and veg, meat sold by the kilo) go in half-kilo steps and take any amount
  const isKg = m => (m.mode === 'fresh' && m.kg === 1) || (m.mode === 'pack' && m.cands.length && m.chosen !== 'cheapest' && m.cands[m.chosen] && m.cands[m.chosen][3] == 1);
  function renderList(){
    ensureMatches();
    const box = $('#l-items'); box.textContent = '';
    LIST.forEach((x, i) => {
      const m = MATCHES[i] && MATCHES[i].line === x ? MATCHES[i] : {line:x, cands:[], mode:'pack'};
      const kg = isKg(m), step = kg ? 0.5 : 1;
      const setQ = (q, from) => { q = Math.round(q / (kg ? 0.1 : 1)) * (kg ? 0.1 : 1); x.qty = Math.max(kg ? 0.1 : 1, +q.toFixed(2)); saveList(); renderList();
        // the list is redrawn: put focus back on the same button and say the new amount
        if (from) { const b = document.querySelector('#l-items [data-q="' + i + from + '"]'); if (b) b.focus(); }
        announce('כמות ' + x.text + ': ' + x.qty + (kg ? ' ק״ג' : '')); };
      const minus = el('button', {type:'button', 'aria-label':'הפחתת ' + x.text, 'data-q': i + '-', text:'−', onclick: () => { if (x.qty > step - 1e-9) setQ(x.qty - step, '-'); }});
      const plus = el('button', {type:'button', 'aria-label':'הוספת ' + x.text, 'data-q': i + '+', text:'+', onclick: () => setQ(x.qty + step, '+')});
      const num = el('input', {type:'number', inputmode: kg ? 'decimal' : 'numeric', step: String(step), min: kg ? '0.1' : '1', value: String(x.qty), 'aria-label':'כמות ' + x.text + (kg ? ' בק״ג' : ''),
        onchange: e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (v > 0) setQ(v); else e.target.value = x.qty; }, onfocus: e => e.target.select()});
      const chips = [chipFor(m)].flat().filter(Boolean);
      const del = el('button', {type:'button', class:'del', 'aria-label':'מחיקת ' + x.text, onclick: () => { LIST.splice(i, 1); saveList(); renderList(); }}); del.innerHTML = ICON.x;
      box.append(el('div', {class:'item'},
        el('div', {class:'irow'}, pic(lineCode(m), x.text), el('div', {class:'t'}, el('b', {text:x.text}), el('div', {class:'chips'}, chips.filter(c => !c.classList.contains('more')))), del),
        el('div', {class:'irow2'}, ...chips.filter(c => c.classList.contains('more')), el('div', {class:'qty', role:'group', 'aria-label':'כמות ' + x.text}, minus, num, kg ? el('small', {text:'ק״ג'}) : '', plus))));
    });
    renderForgot();
    $('#l-empty').hidden = LIST.length > 0;
    const nf = CAT.length ? MATCHES.filter(m => !m.cands.length).length : 0;
    $('#l-count').textContent = LIST.length ? LIST.length + ' מוצרים' + (nf ? ' · ' + nf + ' לא נמצאו' : '') : '';
    $('#l-go').disabled = !CAT.length || !LIST.length;
    $('#l-go').textContent = 'מצאו לי את הסל הזול' + (LIST.length ? ' · ' + LIST.length + ' מוצרים' : '');
    $('#l-sub').textContent = CAT.length ? SET.city + ' · ' + shortWhen(UPDATED) : 'טוען מחירים…';
  }
  function addLine(text, code){
    const parsed = parseList(text); if (!parsed.length) return;
    parsed.forEach(p => { const ex = LIST.find(x => keyOf(x.text) === keyOf(p.text)); if (ex) ex.qty += p.qty; else LIST.push(p); if (code) { CHOICES[keyOf(p.text)] = code; saveChoices(); } });
    saveList(); renderList();
  }
  $('#l-addform').addEventListener('submit', e => { e.preventDefault(); const v = $('#l-add').value.trim(); if (!v) return; addLine(v); $('#l-add').value = ''; hideSugg(); $('#l-add').focus(); });
  // live suggestions: products with their lowest price, like the search box on a supermarket site
  let suggT, suggSel = -1, suggItems = [];
  const sugg = $('#l-sugg'), addIn = $('#l-add');
  function hideSugg(){ sugg.hidden = true; sugg.textContent = ''; suggItems = []; suggSel = -1; addIn.setAttribute('aria-expanded', 'false'); }
  function drawSugg(){
    const v = addIn.value.trim(); sugg.textContent = ''; suggItems = []; suggSel = -1;
    if (v.length < 2 || !CAT.length) return hideSugg();
    let res = searchCat(v, true, 8), approx = false;
    if (!res.length) { res = searchCat(v, false, 8); approx = res.length > 0; }
    const pick = (text, code) => { addLine(text, code); addIn.value = ''; hideSugg(); addIn.focus(); };
    const row = (main, side, fn) => { const b = el('button', {type:'button', role:'option', 'aria-selected':'false', onmousedown: e => e.preventDefault(), onclick: fn}, el('span', {class:'sn', style:'display:flex;align-items:center;gap:8px'}, typeof main === 'string' ? el('span', {text: main}) : [main[0], el('span', {style:'overflow:hidden;text-overflow:ellipsis', text: main[2]})]), side); suggItems.push(b); sugg.append(b); };
    row('להוסיף "' + v + '"', el('span', {class:'sp', text: res.length ? 'הזול מכל הסוגים' : ''}), () => pick(v));

    if (approx) sugg.append(el('div', {class:'head', text:'לא מצאנו בדיוק את זה. אולי התכוונתם ל:'}));
    res.forEach(({it}) => {
      const c = cheapestAt(it, 1);
      row([pic(it[0], it[1], true), ' ', it[1]], el('span', {class:'sp'}, c ? el('b', {text: fmt(c.u) + ' ₪'}) : '', c ? ' ' + c.s.name : ''), () => pick(it[1].split(' ').slice(0, 5).join(' '), it[0]));
    });
    if (!res.length) sugg.append(el('div', {class:'head', text:'לא מצאנו מוצר כזה במחירונים. אפשר להוסיף בכל זאת, או לנסות מילה אחרת.'}));
    sugg.hidden = false; addIn.setAttribute('aria-expanded', 'true');
  }
  addIn.addEventListener('input', () => { clearTimeout(suggT); suggT = setTimeout(drawSugg, 150); });
  addIn.addEventListener('focus', () => { if (addIn.value.trim().length >= 2) drawSugg(); });
  addIn.addEventListener('blur', () => setTimeout(hideSugg, 150));
  addIn.addEventListener('keydown', e => {
    if (sugg.hidden || !suggItems.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      suggSel = (suggSel + (e.key === 'ArrowDown' ? 1 : -1) + suggItems.length) % suggItems.length;
      suggItems.forEach((b, i) => b.setAttribute('aria-selected', i === suggSel ? 'true' : 'false'));
      suggItems[suggSel].scrollIntoView({block:'nearest'});
    } else if (e.key === 'Enter' && suggSel >= 0) { e.preventDefault(); suggItems[suggSel].click(); }
    else if (e.key === 'Escape') hideSugg();
  });
  $('#l-go').addEventListener('click', () => { rememberList(); compute(); SEL = REC; go('results'); });
  $('#l-settings').addEventListener('click', () => go('settings'));
  // short how-to: shown on the first visit, and from the ? button any time
  const how = $('#l-how');
  if (!LS.get('how-seen')) how.hidden = false;
  $('#l-how-ok').addEventListener('click', () => { how.hidden = true; LS.set('how-seen', '1'); $('#l-add').focus(); });
  $('#l-help').addEventListener('click', () => { how.hidden = !how.hidden; if (!how.hidden) { how.scrollIntoView({block:'start'}); $('#l-how-ok').focus(); } });
  $('#l-share').addEventListener('click', () => openWhatsApp('רשימת הקניות שלנו בהסל הזול:\n' + shareLink()));
  $('#l-paste').addEventListener('click', openPaste);
  $('#l-compare').addEventListener('click', () => openCompare($('#l-add').value.trim()));
  $('#l-photo').addEventListener('click', openPhoto);
  $('#l-clear').addEventListener('click', () => {
    if (!LIST.length || !confirm('למחוק את כל המוצרים מהרשימה?')) return;
    LIST = []; saveList(); renderList(); $('#l-add').focus();
  });
  $('#l-fixed').addEventListener('click', () => {
    const f = LS.get('fixed');
    if (f == null) { toast('עוד אין רשימה קבועה. שומרים אותה בהגדרות.'); return; }
    const before = LIST.length; addLine(f); toast('נוספו מוצרים מהרשימה הקבועה' + (before ? '' : '.'));
  });

  // ---------- sheets ----------
  let sheetEl = null;
  let sheetFrom = null;  // where focus goes back to when the sheet closes
  function closeSheet(){ if (sheetEl) { sheetEl.remove(); sheetEl = null; if (sheetFrom && document.contains(sheetFrom)) sheetFrom.focus(); sheetFrom = null; } }
  function showSheet(label, ...kids){
    const from = sheetEl ? sheetFrom : document.activeElement;
    if (sheetEl) { sheetEl.remove(); sheetEl = null; }
    sheetFrom = from;
    const sh = el('div', {class:'sheet', role:'dialog', 'aria-modal':'true', 'aria-label': label}, el('div', {class:'grab'}), ...kids);
    sheetEl = el('div', {class:'sheetwrap', onclick: e => { if (e.target === sheetEl) closeSheet(); }}, sh);
    // keep Tab inside the open sheet
    sheetEl.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = [...sh.querySelectorAll('a[href],button:not([disabled]),input,textarea,select,summary,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.body.append(sheetEl);
    const f = sh.querySelector('input,textarea,button'); if (f) f.focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  function cheapestAt(it, qty){
    let best = null; active().forEach(s => { const u = unit(it, s.k, qty); if (u != null && (!best || u < best.u)) best = {u, s}; });
    return best;
  }
  function openSheet(m){
    const key = keyOf(m.line.text);
    const nameIn = el('input', {type:'text', value: m.line.text, 'aria-label':'שם המוצר ברשימה', style:'height:46px;border:2px solid #9a8d82;border-radius:12px;padding:0 12px;font-size:16px'});
    let pick = m.mode === 'fresh' ? 'fresh' : m.chosen;
    const list = m.fresh ? (m.packs || []) : m.cands;
    const opts = el('div', {style:'display:flex;flex-direction:column;gap:8px'});
    const drawOpts = () => {
      opts.textContent = '';
      const mk = (val, title, sub) => {
        const on = String(pick) === String(val);
        const r = el('input', {type:'radio', name:'brandpick', checked: on, onchange: () => { pick = val; drawOpts(); }});
        return el('label', {class:'opt' + (on ? ' on' : '')}, r, el('span', {class:'t'}, el('b', {text:title}), sub ? el('small', {text:sub}) : null));
      };
      if (m.fresh && m.fresh.length) opts.append(mk('fresh', 'במשקל, בתפזורת', 'הזול בכל רשת · מחיר לק״ג'));
      if (m.fresh && list.length) opts.append(el('div', {class:'small muted', style:'font-weight:600;margin-top:4px', text:'או ארוז:'}));
      if (m.missing && m.missing.length) opts.append(el('p', {class:'small muted', style:'margin:0', text:'לא מצאנו במחירוני הרשתות: ' + m.missing.join(', ') + '. אלה המוצרים הקרובים ביותר:'}));
      if (list.length) {
        if (!m.fresh) opts.append(mk('cheapest', 'הכי זול בכל רשת', m.variety ? 'כל אחד מ־' + m.cands.length + ' הסוגים שנמצאו, הזול בכל סופר' : 'כל מוצר מתאים, הזול בכל סופר'));
        list.forEach((it, i) => { const c = cheapestAt(it, m.line.qty); opts.append(mk(i, it[1] + (it[2] && it[2] !== '---' && it[2].length > 1 ? ' · ' + it[2] : '') + (it[6] ? ' · 🇮🇱 תוצרת ישראל' : ''), c ? 'החל מ־' + fmt(c.u) + ' ₪ ב' + c.s.name : 'לא נמכר ברשתות שבחרתם')); if (c) opts.append(pricesBox(it, m.line.qty)); });
      } else if (!(m.fresh && m.fresh.length)) opts.append(el('p', {class:'small muted', style:'margin:0', text:'לא מצאנו מוצר בשם הזה במחירונים. נסו שם קצר או כללי יותר, למשל "טונה" במקום שם מלא של מותג.'}));
    };
    drawOpts();
    const rem = el('input', {type:'checkbox', checked: true, style:'width:22px;height:22px;accent-color:#8a4a2b;margin:0'});
    const save = el('button', {type:'button', class:'cta', style:'height:52px;font-size:18px', text:'שמירה', onclick: () => {
      const newName = nameIn.value.trim();
      if (newName && newName !== m.line.text) {
        const x = LIST.find(l => l === m.line); if (x) { x.text = newName; delete CHOICES[key]; saveChoices(); }
      } else if (m.fresh && pick !== -1) {  // loose by weight, or one of the packed versions
        if (rem.checked) { CHOICES[key] = pick === 'fresh' ? 'fresh' : list[pick][0]; saveChoices(); }
        else { delete CHOICES[key]; saveChoices();
          const nm = pick === 'fresh' ? {line: m.line, mode:'fresh', cands: m.fresh, chosen:'auto', kg: m.kg, fresh: m.fresh, packs: list}
                                      : {line: m.line, mode:'pack', cands: list, chosen: pick, fresh: m.fresh, packs: list, kg: m.kg};
          closeSheet(); saveList(); dirty = false; MATCHES = MATCHES.map(x => x === m ? nm : x); renderList(); hintGo(); return; }
      } else if (m.cands.length && pick !== -1) {
        if (rem.checked) { CHOICES[key] = pick === 'cheapest' ? 'cheapest' : m.cands[pick][0]; saveChoices(); }
        else { delete CHOICES[key]; saveChoices(); }
        if (!rem.checked) { m.chosen = pick; m.remembered = false; closeSheet(); saveList(); dirty = false; MATCHES = MATCHES.map(x => x === m ? m : x); renderList(); hintGo(); return; }
      }
      closeSheet(); saveList(); renderList(); hintGo();
    }});
    showSheet('בחירת מוצר עבור ' + m.line.text,
      el('div', {style:'display:flex;flex-direction:column;gap:2px'}, el('span', {class:'small muted', style:'font-weight:600', text:'איזה מוצר לקנות?'}), el('h2', {text: m.line.text + (m.line.qty !== 1 ? ' × ' + m.line.qty : '')})),
      el('label', {class:'field', style:'font-weight:600'}, 'שם המוצר ברשימה', nameIn),
      opts,
      (list.length || m.fresh) ? el('label', {style:'display:flex;align-items:center;gap:10px;font-size:15px;padding:4px 2px'}, rem, 'לזכור את הבחירה לפעם הבאה') : null,
      el('div', {class:'btnrow'}, save, el('button', {type:'button', class:'ghostbtn', text:'ביטול', onclick: closeSheet})));
  }
  function openPaste(){
    const ta = el('textarea', {'aria-label':'הרשימה להדבקה', placeholder:'הדביקו כאן את הרשימה. שורה לכל מוצר, אפשר עם כמות: "2 חלב" או "שמן ×2".'});
    showSheet('הדבקת רשימה',
      el('h2', {text:'הדבקת רשימה'}), ta,
      el('div', {class:'btnrow'},
        el('button', {type:'button', class:'cta', style:'height:52px;font-size:17px', text:'הוספה לרשימה', onclick: () => { addLine(ta.value); closeSheet(); }}),
        el('button', {type:'button', class:'ghostbtn', text:'החלפת הרשימה', onclick: () => { LIST = []; addLine(ta.value); closeSheet(); }})));
  }

  // one product's price at every store the shopper compares, cheapest first
  function priceTable(it, qty){
    const rows = active().map(s => ({s, u: unit(it, s.k, qty || 1)}));
    rows.sort((a, b) => (a.u == null) - (b.u == null) || (a.u || 0) - (b.u || 0));
    const best = rows.length && rows[0].u != null ? rows[0].u : null;
    return el('table', {class:'ptab'}, el('caption', {class:'sr-only', text:'מחיר ' + it[1] + ' בכל רשת'}),
      el('tbody', {}, ...rows.map(r => el('tr', {class: r.u == null ? 'none' : (r.u === best ? 'best' : '')},
        el('td', {text: r.s.name}),
        el('td', {class:'p', text: r.u == null ? 'לא נמכר' : fmt(r.u) + ' ₪' + (r.u === best ? ' · הכי זול' : '') + (promoAt(it, r.s.k, qty || 1) ? ' · מבצע' : '')})))));
  }
  function pricesBox(it, qty){
    const d = el('details', {class:'prices'}, el('summary', {text:'המחיר בכל רשת'}));
    d.addEventListener('toggle', () => { if (d.open && d.children.length < 2) d.append(priceTable(it, qty)); }, {once:false});
    return d;
  }

  // compare one product across makers and chains, without adding it to the list
  function openCompare(start){
    const inp = el('input', {type:'search', value: start || '', placeholder:'למשל: משקה פרו, קוטג׳, שמן זית', 'aria-label':'איזה מוצר להשוות', enterkeyhint:'search', style:'height:50px;border:2px solid #9a8d82;border-radius:12px;padding:0 12px;font-size:17px'});
    const status = el('div', {class:'small muted', role:'status', 'aria-live':'polite'});
    const res = el('div', {class:'cmpres'});
    const draw = () => {
      res.textContent = '';
      const v = inp.value.trim();
      if (v.length < 2) { status.textContent = 'מקלידים שם של מוצר, ורואים את כל היצרנים והמחיר בכל רשת.'; return; }
      let found = searchCat(v, true, 30), approx = false;
      if (!found.length) { found = searchCat(v, false, 30); approx = found.length > 0; }
      // products that have every typed word as a whole word come first ("פרו" ≠ "פרוטה"), then cheapest first
      const toks = norm(v).split(' ').filter(t => t.length > 1);
      const fit = it => toks.filter(t => tokHit(t, nameN(it)) === 3).length;
      const items = found.map(x => ({it: x.it, c: cheapestAt(x.it, 1), f: fit(x.it)})).filter(x => x.c);
      items.sort((a, b) => (b.f - a.f) || (a.c.u - b.c.u));
      status.textContent = items.length ? (approx ? 'לא מצאנו בדיוק את זה. הכי קרובים: ' : '') + items.length + ' מוצרים, מהזול ליקר.' : 'לא מצאנו מוצר כזה במחירונים. נסו מילה אחרת או קצרה יותר.';
      items.forEach(({it, c}, i) => {
        const add = el('button', {type:'button', class:'chip', text:'הוספה לרשימה', 'aria-label':'הוספה לרשימה: ' + it[1], onclick: () => { addLine(it[1].split(' ').slice(0, 5).join(' '), it[0]); toast('נוסף לרשימה: ' + it[1]); add.textContent = 'נוסף ✓'; add.disabled = true; }});
        const d = pricesBox(it, 1); if (i < 3) { d.open = true; d.append(priceTable(it, 1)); }
        res.append(el('div', {class:'cmpcard'},
          el('div', {class:'top'}, pic(it[0], it[1], true), el('div', {class:'nm'}, it[1] + (it[6] ? ' 🇮🇱' : ''), el('div', {class:'lo', text: (it[2] && it[2] !== '---' && it[2].length > 1 && !/לא ידוע/.test(it[2]) ? it[2] + ' · ' : '') + 'הכי זול: ' + fmt(c.u) + ' ₪ ב' + c.s.name}))),
          d, el('div', {}, add)));
      });
    };
    let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 200); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(t); draw(); } });
    showSheet('השוואת מוצר', el('h2', {text:'השוואת מוצר'}), inp, status, res,
      el('div', {class:'btnrow'}, el('button', {type:'button', class:'ghostbtn', text:'סגירה', onclick: closeSheet})));
    draw(); inp.focus();
    if (!CAT.length) status.textContent = 'המחירים עוד נטענים. נסו שוב בעוד רגע.';
  }

  // read a shopping list from a photo or screenshot, on the phone itself (Tesseract, Hebrew), then review before adding
  let ocrLib = null;
  function loadOCR(){
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (!ocrLib) ocrLib = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'vendor/tesseract/tesseract.min.js'; sc.onload = () => ok(window.Tesseract); sc.onerror = () => { ocrLib = null; no(new Error('load')); }; document.head.append(sc); });
    return ocrLib;
  }
  function cleanOCR(text){
    return text.split('\n').map(l => l.replace(/[\[\]☐☑✓✔•●▪◦*_|~=<>«»]+/g, ' ').replace(/^\s*[-–—.\d)]+\s+(?=\D)/, '').replace(/\s+/g, ' ').trim())
      .filter(l => /[֐-׿]/.test(l) && l.replace(/[^֐-׿A-Za-z]/g, '').length >= 2).join('\n');
  }
  function openPhoto(){
    const file = el('input', {type:'file', accept:'image/*', style:'display:none'});
    file.addEventListener('change', () => { const f = file.files && file.files[0]; file.remove(); if (f) readPhoto(f); });
    document.body.append(file); file.click();
  }
  function readPhoto(f, onText){
    const status = el('div', {class:'small', role:'status', 'aria-live':'polite', text:'מכין את זיהוי הטקסט… (בפעם הראשונה זה לוקח כמה שניות)'});
    const bar = el('progress', {max:'100', value:'0', style:'width:100%;height:14px', 'aria-label':'התקדמות הזיהוי'});
    const prev = el('img', {alt:'התמונה שנבחרה', style:'max-width:100%;max-height:180px;object-fit:contain;border-radius:12px;align-self:center'});
    prev.src = URL.createObjectURL(f);
    let cancelled = false;
    showSheet('צילום רשימה', el('h2', {text:'קוראים את הרשימה מהתמונה'}), prev, bar, status,
      el('div', {class:'small muted', text:'הזיהוי נעשה בטלפון עצמו. התמונה לא נשלחת לשום מקום.'}),
      el('div', {class:'btnrow'}, el('button', {type:'button', class:'ghostbtn', text:'ביטול', onclick: () => { cancelled = true; closeSheet(); }})));
    let worker = null;
    loadOCR().then(T => T.createWorker(['heb', 'eng'], 1, {workerPath: new URL('vendor/tesseract/worker.min.js', location.href).href, corePath: new URL('vendor/tesseract', location.href).href, langPath: new URL('vendor/tesseract', location.href).href, workerBlobURL: false, logger: m => { if (m.status === 'recognizing text') { bar.value = Math.round(m.progress * 100); status.textContent = 'קורא את הרשימה… ' + Math.round(m.progress * 100) + '%'; } else if (/load/.test(m.status)) status.textContent = 'טוען את זיהוי העברית…'; }}))
      .then(w => { worker = w; return cancelled ? null : w.recognize(f); })
      .then(r => {
        if (worker) worker.terminate();
        URL.revokeObjectURL(prev.src);
        if (cancelled || !r) return;
        const txt = cleanOCR(r.data.text || '');
        if (!txt) { showSheet('צילום רשימה', el('h2', {text:'לא הצלחנו לקרוא את הרשימה'}), el('p', {text:'נסו צילום חד יותר, באור טוב ומלמעלה, או צילום מסך של הרשימה. כתב יד קשה יותר לזיהוי.'}), el('div', {class:'btnrow'}, el('button', {type:'button', class:'cta', text:'צילום אחר', onclick: () => { closeSheet(); openPhoto(); }}), el('button', {type:'button', class:'ghostbtn', text:'סגירה', onclick: closeSheet}))); return; }
        if (onText) return onText(r.data.text || '');
        const ta = el('textarea', {'aria-label':'המוצרים שזוהו, אפשר לתקן', style:'min-height:180px'}); ta.value = txt;
        showSheet('צילום רשימה', el('h2', {text:'זה מה שזיהינו'}),
          el('div', {class:'small', text:'בודקים ומתקנים: שורה לכל מוצר, אפשר עם כמות ("2 חלב"). מוחקים שורות שאינן מוצרים.'}), ta,
          el('div', {class:'btnrow'},
            el('button', {type:'button', class:'cta', style:'height:52px;font-size:17px', text:'הוספה לרשימה', onclick: () => { const n = parseList(ta.value).length; addLine(ta.value); closeSheet(); toast(n + ' מוצרים נוספו לרשימה'); }}),
            el('button', {type:'button', class:'ghostbtn', text:'ביטול', onclick: closeSheet})));
      })
      .catch(() => { if (worker) worker.terminate(); if (!cancelled) { status.textContent = 'הזיהוי לא הצליח. צריך חיבור לאינטרנט בפעם הראשונה. נסו שוב, או הדביקו את הרשימה כטקסט.'; bar.hidden = true; } });
  }

  // ---------- 2 · results ----------
  function renderResults(){
    if (!OPTIONS.length) compute();
    const found = MATCHES.filter(m => m.cands.length).length;
    $('#r-sub').textContent = MATCHES.length + ' מוצרים · ' + found + ' נמצאו';
    if (!REC) { $('#r-name').textContent = 'אין תוצאות'; $('#r-total').textContent = ''; $('#r-why').textContent = 'בחרו בהגדרות לפחות דרך קנייה אחת.'; $('#r-alts').textContent = ''; $('#r-go').hidden = true; return; }
    $('#r-go').hidden = false;
    const o = SEL || REC, isRec = o === REC;
    $('#r-kicker').textContent = isRec ? 'הכי משתלם לסל שלכם' : 'האפשרות שבחרתם';
    $('#r-name').textContent = optName(o);
    const sites = $('#r-sites'); sites.textContent = ''; o.used.forEach(s => { const b = siteBtn(s); if (b) sites.append(b); });
    $('#r-total').textContent = fmt(o.total) + ' ₪';
    const complete = OPTIONS.filter(x => x.used.length === 1 && x.missing === o.missing && x.minOk);
    const worst = complete.length ? complete.reduce((a,b) => b.total > a.total ? b : a) : null;
    const save = $('#r-save');
    if (worst && worst.total - o.total > 0.5) { save.hidden = false; save.textContent = 'חוסך ' + fmt(worst.total - o.total) + ' ₪'; } else save.hidden = true;
    const why = [optMode(o)];
    if (worst && worst !== o && worst.total - o.total > 0.5) why.push('לעומת ' + worst.used[0].name + ', האפשרות היקרה');
    if (o.missing) why.push(o.missing + ' מוצרים לא נמצאו ואינם בחישוב');
    const dz = o.used.filter(s => discOf(s.k)).map(s => s.name + ' ' + Math.round(discOf(s.k) * 100) + '%');
    if (dz.length) why.push('כולל הנחה אישית: ' + dz.join(', '));
    if (!o.minOk) why.push('מתחת למינימום ההזמנה');
    $('#r-why').textContent = why.join(' · ');
    $('#r-note').hidden = !(NOTE && isRec); $('#r-note').textContent = NOTE;
    // alternatives
    const box = $('#r-alts'); box.textContent = '';
    const others = OPTIONS.filter(x => x !== REC && x.minOk);
    const list = [REC, ...others.filter(x => x.used.length === 1), ...others.filter(x => x.used.length === 2).slice(0, 2)].slice(0, 8);
    list.forEach(x => {
      const d = x.total - REC.total;
      const extra = [];
      if (x === REC) extra.push(el('span', {class:'small', style:'color:#8a4a2b;font-weight:800', text:'ההמלצה'}));
      if (x.missing) extra.push(el('span', {class:'small', style:'color:#a33a2b;font-weight:700', text:(x.missing === 1 ? 'חסר: ' : 'חסרים ' + x.missing + ': ') + x.miss.map(m => m.line.text).join(', ')}),
                                el('span', {class:'small muted', text: x.miss.map(m => { const e = elsewhere(m, x); return e ? m.line.text + ' – להשלים ב' + e.s.name + ' (' + fmt(e.p.total) + ' ₪)' : m.line.text + ' – לא נמכר באף רשת'; }).join(' · ')}));
      delivLines(x).forEach(l => extra.push(el('span', {class:'small dl' + (l.ok ? ' ok' : ''), text: l.t})));
      if (!x.minOk) extra.push(el('span', {class:'small', style:'color:#8a4b00;font-weight:700', text:'מתחת למינימום הזמנה'}));
      box.append(el('button', {type:'button', class:'alt' + (x === o ? ' sel' : ''), 'aria-pressed': x === o ? 'true' : 'false', onclick: () => { SEL = x; renderResults(); }},
        el('span', {class:'t'}, el('b', {style:'font-size:16px', text: optName(x)}), el('span', {class:'small muted', text: optMode(x)}), ...extra),
        el('span', {class:'p'}, el('b', {text: fmt(x.total) + ' ₪'}), x === REC ? null : el('span', {class:'diff', text: (d >= 0 ? '+' : '−') + fmt(Math.abs(d))}))));
    });
    // delivery times aren't published: they show up at checkout on the chain's site
    const dl = delivLines(o).filter(l => l.ok);
    $('#r-deliv').textContent = ''; $('#r-deliv').hidden = !dl.length;
    // where on each chain's site the free delivery slots are shown (checked 11/2026)
    const SLOTS = {SH:'באתר לוחצים למעלה "בחירת זמן משלוח"', CO:'באתר לוחצים למעלה "משלוח" ← "מועדי משלוח"', RL:'המועדים הפנויים נפתחים באתר אחרי שמוסיפים את המוצר הראשון לסל', VI:'המועדים מוצגים באתר בשלב סיום ההזמנה'};
    if (dl.length) $('#r-deliv').append(el('b', {text:'משלוח זמין לבחירה שלכם'}),
      ...dl.map(l => el('div', {style:'display:flex;flex-direction:column;gap:4px'}, el('span', {text: l.t}),
        SITE[l.site] ? el('a', {class:'chip', style:'min-height:44px;padding:0 14px;display:inline-flex;align-items:center;align-self:flex-start;text-decoration:none;font-weight:700', href: SITE[l.site], target:'hasal-shop', rel:'noopener', text:'לצפייה במועדי המשלוח ב' + l.name + ' ↗'}) : null,
        SLOTS[l.site] ? el('span', {class:'small muted', text: SLOTS[l.site] + '. צריך להיות מחוברים לחשבון.'}) : null)),
      el('div', {class:'small muted', text:'הרשתות לא מפרסמות את המועדים הפנויים מחוץ לאתר שלהן, ולכן הם לא מוצגים כאן.'}));
    renderTable();
    const weighed = MATCHES.some(m => m.mode === 'fresh' && m.cands.length);
    $('#r-foot').textContent = 'מחירים מקובצי השקיפות של הרשתות · עודכן ' + UPDATED + ' · המחיר בקופה עשוי להשתנות'
      + (weighed ? ' · מוצרים במשקל מחושבים לפי הערכת משקל (עוף שלם ≈1.8 ק״ג, השאר לפי ק״ג). המחיר בפועל לפי השקילה.' : '');
  }
  function renderTable(){
    const act = active(), t = $('#r-table'); t.textContent = '';
    t.append(el('thead', null, el('tr', null, el('th', {text:'מוצר'}), act.map(s => el('th', {text: s.name})))));
    const tb = el('tbody');
    MATCHES.forEach(m => {
      const ps = act.map(s => linePrice(m, s.k)); const vals = ps.filter(Boolean).map(p => p.u); const lo = vals.length ? Math.min(...vals) : null;
      tb.append(el('tr', null, el('td', {text: m.line.text + (m.line.qty !== 1 ? ' ×' + m.line.qty : '')}),
        ps.map(p => el('td', {class: p && vals.length > 1 && Math.abs(p.u - lo) < 1e-9 ? 'low' : '', text: p ? fmt(p.u) + (p.promo ? '*' : '') : '—'}))));
    });
    t.append(tb);
  }
  $('#r-go').addEventListener('click', () => { STORE_TAB = 0; go('store'); });

  // ---------- 4 · in the store ----------
  let STORE_TAB = 0;
  const checksKey = o => 'checks:' + o.id;
  // ---------- ordering online from the phone ----------
  // chains whose site takes a whole pasted list (tested 11/2026)
  const QUICK = {
    SH: {url: 'https://www.shufersal.co.il/online/he/quick-buy?isWishLists=false', steps: ['באתר שנפתח לוחצים לחיצה ארוכה בתיבה ← "הדבקה"', 'לוחצים "צרו לי רשימה"', 'בודקים את המוצרים מול הרשימה כאן למטה. האתר מחפש לפי שם ולפעמים בוחר מוצר אחר או מדלג: מוצר כזה מוחקים שם, ולוחצים כאן "לאתר" ליד המוצר הנכון', 'מתקנים כמויות ב־+ (האתר מתחיל ב־1) ולוחצים "הוספה לסל"']},
    RL: {url: 'https://www.rami-levy.co.il/he', steps: ['באתר שנפתח לוחצים "קניה מהירה" (למעלה)', 'לחיצה ארוכה בתיבה ← "הדבקה", ואז "המשך"', 'לכל שורה לוחצים + על המוצר המתאים (כמה פעמים כמו הכמות), ורק אז "הבא"'], warn: 'רמי לוי לא מוסיף לבד: ליד כל מוצר הכמות מתחילה ב־0. אם לוחצים רק "הבא" בלי +, הסל נשאר ריק.'}
  };
  QUICK.RR = QUICK.RL;
  const isOldIL = c => /^72900000\d{5}$/.test(c);
  // a short-barcode (imported) product is found exactly by its barcode; Israeli 729 codes by name
  const quickLine = (sid, r) => {
    const it = r.p.it, q = r.m.mode === 'fresh' ? Math.max(1, Math.round(r.m.line.qty)) : r.m.line.qty;
    const bar = sid === 'SH' && isBarcode(it[0]) && !it[0].startsWith('729') && it[3] !== 1;
    // the chains' quick buy ignores amounts (always 1); the number in front just shows on the line as a reminder.
    // Shufersal finds a barcode only when it stands alone, so barcode lines go without it.
    let name = it[1];
    if (sid === 'SH') name = name.replace(/[^a-zA-Z\u0590-\u05fe\d\s.%'"()\/-]/g, ' ');   // anything else is refused ("הוזן תו לא חוקי"); commas would split the line
    return (q !== 1 && !bar ? q + ' ' : '') + (bar ? it[0] : name.replace(/\s+/g, ' ').trim());
  };
  function copyText(txt){
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(txt).then(() => true, () => false);
    const ta = el('textarea', {style:'position:fixed;top:-100px'}); ta.value = txt; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch(e) {} ta.remove(); return Promise.resolve(ok);
  }
  // "רמי לוי ביתר עילית" → "רמי לוי אונליין": the branch's prices, ordered on the chain's online site
  const onlineName = s => s.mode === 'store' ? (ONLINE[s.id] && /^(RJ|RG|RA|RK|RE|RT|RH|RZ|RS|YA|YK|KA|KK)$/.test(s.id) ? ({'קשת':'קשת טעמים'})[ONLINE[s.id]] || ONLINE[s.id] : s.name.replace(/ (ביתר עילית|בית שמש|היפר.*)$/, '').replace(/ היפר$/, '')) + ' אונליין' : s.name;
  // chains whose website has no online shop at all (checked 11/2026)
  const NO_ONLINE = {OA:1, OR:1, DB:1, OH:1};
  // branches added for more towns: each behaves like its chain's first branch (site, online shop, how to order)
  const ALIAS = {SJ:'SH', SP:'SH', SA:'SH', KC:'KT', VA:'VI', RT:'RL', RH:'RL', RZ:'RL', RS:'RL', OH:'OA', RE:'RL', RM:'RL', YM:'YO', YC:'YO', RN:'RL', RF:'RL', YN:'YO', RJ:'RL', RA:'RL', RK:'RL', OT:'OA', OF:'OA', OK:'OA', YA:'YO', YK:'YO', KA:'KT', KK:'KT'};
  for (const [a, b] of Object.entries(ALIAS)) {
    if (SITE[b]) SITE[a] = SITE[b]; if (SHOP_LINK[b]) SHOP_LINK[a] = SHOP_LINK[b]; if (ONLINE[b]) ONLINE[a] = ONLINE[b];
    if (QUICK[b]) QUICK[a] = QUICK[b]; if (NO_ONLINE[b]) NO_ONLINE[a] = 1;
  }
  function orderBox(o, s0, rows, checks){
    if (NO_ONLINE[s0.id]) return el('div', {class:'note'}, el('b', {text: s0.name.replace(/ (ביתר עילית|ראשון לציון).*$/, '') + ' לא מוכרת אונליין.'}), el('div', {text:'קונים בסניף לפי הרשימה למטה, מסודרת לפי מחלקות. מסמנים כל מוצר שנכנס לעגלה.'}));
    const s = {...s0, name: onlineName(s0)};
    const qk = QUICK[s.id], left = rows.filter(r => !checks[keyOf(r.m.line.text)]);
    const box = el('div', {class:'order'});
    box.append(el('b', {style:'font-size:16px', text: 'הזמנה ב' + s.name}));
    if (qk) {
      box.append(el('div', {class:'small', text:'הכי מהיר: מעתיקים את כל הרשימה ומדביקים באתר הרשת. שלושה צעדים:'}),
        el('ol', {class:'steps'}, ...qk.steps.map(t => el('li', {text: t}))),
        qk.warn ? el('div', {class:'note', role:'note', style:'border:2px solid var(--accent)'}, el('b', {text:'⚠️ חשוב: '}), qk.warn) : '',
        el('button', {type:'button', class:'cta', style:'height:52px;font-size:17px', text:'1. העתקת הרשימה ופתיחת ' + s.name.replace(/ אונליין$/, ''), onclick: () => {
          const txt = rows.map(r => quickLine(s.id, r)).join('\n');
          const w = window.open(qk.url, 'hasal-shop');  // open first, inside the tap, so phones don't block it
          copyText(txt).then(ok => { if (!ok) { if (w) w.close(); prompt('העתיקו את הרשימה (לחיצה ארוכה ← העתקה), ואז פתחו את האתר:', txt); } else toast(qk.warn ? 'הרשימה הועתקה ✓ באתר: "קניה מהירה" ← הדבקה ← "המשך". בכל מוצר לוחצים +, ורק אז "הבא"' : 'הרשימה הועתקה ✓ באתר שנפתח: לחיצה ארוכה בתיבה ← "הדבקה"'); });
        }}));
      const many = rows.filter(r => r.m.line.qty !== 1);
      if (many.length) box.append(el('div', {class:'qtyrem'}, el('b', {text:'כמויות לעדכן באתר (שם הכול מתחיל ב־1):'}),
        el('ul', {}, ...many.map(r => el('li', {}, el('b', {text: (r.m.mode === 'fresh' ? '≈' + +(r.m.line.qty * r.m.kg).toFixed(2) + ' ק״ג' : isKg(r.m) ? r.m.line.qty + ' ק״ג' : r.m.line.qty + ' יח׳')}), ' ' + r.p.it[1])))));
    } else box.append(
      SHOP_LINK[s.id] ? '' : el('div', {class:'small', text: s.mode === 'store' ? 'אפשר לקנות בסניף לפי הרשימה למטה (מסודרת לפי מחלקות), או להזמין באתר הרשת. לא בדקנו אם היא משלחת לישוב שלכם.' : ''}),
      el('div', {class:'small', text:'האתר של ' + s.name + ' לא מקבל רשימה מודבקת, אז נעבור יחד מוצר אחר מוצר: כל לחיצה פותחת את המוצר הבא באתר, מוסיפים לעגלה וחוזרים לכאן.'}));
    box.append(el('button', {type:'button', class: qk ? 'ghostbtn' : 'cta', style:'height:48px;font-size:16px', text: (qk ? 'או: ' : '') + 'מילוי מוצר אחר מוצר' + (left.length < rows.length ? ' (נשארו ' + left.length + ')' : ''), onclick: () => openGuide(o, s0, rows)}),
      el('div', {class:'small muted', text:'בסוף בוחרים מועד משלוח ומשלמים באתר הרשת. בפעם הראשונה צריך להתחבר שם לחשבון, והטלפון זוכר.'}),
      howTo(s, !!qk), feedback(s, rows));
    return box;
  }
  // the full walk-through, from the list to a booked delivery
  function howTo(s, quick){
    const name = s.name.replace(/ אונליין$/, '');
    const steps = [
      ['לפני הכול', 'נכנסים פעם אחת לאתר ' + name + ' ומתחברים לחשבון (או נרשמים). הטלפון זוכר את ההתחברות לפעמים הבאות.'],
      ...(quick ? [
        ['העתקת הרשימה', 'כאן לוחצים "1. העתקת הרשימה ופתיחת ' + name + '". הרשימה מועתקת והאתר נפתח בלשונית חדשה.'],
        ['הדבקה באתר', s.id === 'SH' ? 'בעמוד "הזמנה מהירה" לוחצים לחיצה ארוכה בתיבה ובוחרים "הדבקה", ואז "צרו לי רשימה".' : 'לוחצים "קניה מהירה" בראש האתר, לחיצה ארוכה בתיבה ← "הדבקה", ואז "המשך".'],
        ['בדיקת המוצרים', s.id === 'SH' ? 'עוברים על הרשימה שהאתר מצא: אם מוצר לא נכון לוחצים "החלפה", ומתקנים כמויות ב־+ / −. בסוף לוחצים "הוספה לסל".' : 'לכל שורה האתר מציג כמה מוצרים, וליד כולם הכמות 0. לוחצים + על המוצר המתאים (כמה פעמים כמו הכמות), ורק אז "הבא". בלי + המוצר לא נכנס לסל. בסוף פותחים את העגלה ובודקים שהכול שם.'],
        ['מה שלא נמצא', 'מוצר שהאתר לא זיהה אפשר להוסיף כאן ב"מילוי מוצר אחר מוצר", שפותח אותו ישר באתר.']
      ] : [
        ['מוצר אחר מוצר', 'כאן לוחצים "מילוי מוצר אחר מוצר". לכל מוצר לוחצים "פתיחה ב' + name + '", מוסיפים לעגלה בכמות שמופיעה, חוזרים לכאן ולוחצים "✓ נוסף – הבא".']
      ]),
      ['מועד משלוח', 'באתר ' + name + ' פותחים את העגלה (סמל העגלה למעלה), לוחצים "לתשלום" או "המשך", ובוחרים יום ושעה למשלוח. כדאי לבדוק שהכתובת נכונה.'],
      ['תשלום', 'מזינים אמצעי תשלום באתר הרשת עצמו ומאשרים את ההזמנה. הסל הזול לא רואה את פרטי התשלום ולא מבצע את ההזמנה.'],
      ['אחרי ההזמנה', 'המחיר הסופי נקבע בליקוט (מוצרים במשקל ומבצעים), ועשוי להיות מעט שונה מהמחיר כאן. נשמח לשמוע מה היה שונה.']
    ];
    return el('details', {class:'howto'}, el('summary', {text:'הסבר מלא: הזמנה, מועד משלוח ותשלום'}),
      el('ol', {class:'steps'}, ...steps.map(([t, d]) => el('li', {}, el('b', {text: t + ': '}), d))));
  }
  // pilot feedback: one tap opens a ready WhatsApp message to the pilot manager (no server, nothing stored)
  const FEEDBACK_WA = '972506276306';
  function feedback(s, rows){
    return el('div', {class:'fb', role:'group', 'aria-label':'דיווח אחרי ההזמנה'},
      el('b', {text:'סיימתם להזמין? 30 שניות של דיווח עוזרות מאוד'}),
      el('button', {type:'button', class:'chip', text:'דיווח אחרי ההזמנה', onclick: () => openReport(s, rows)}),
      el('span', {class:'small muted', text:'כמה יצא בפועל ומה התחלף. נפתחת הודעת ווטסאפ מוכנה למשה.'}));
  }
  function openReport(s, rows){
    const expect = rows.reduce((a, r) => a + r.p.total, 0) + (s.mode === 'delivery' ? s.fee || 0 : 0);
    const paid = el('input', {type:'text', inputmode:'decimal', 'aria-label':'כמה שילמתם בפועל בש״ח, כולל משלוח', placeholder:'למשל 412.50'});
    const swaps = el('textarea', {'aria-label':'מוצרים שהתחלפו, נפלו או סומנו חסרים', placeholder:'למשל: סלמון התחלף במעושן, ביצים לא נכנסו לסל', style:'min-height:80px'});
    const mins = el('input', {type:'number', inputmode:'numeric', min:'1', 'aria-label':'כמה דקות לקח מהרשימה עד סל מוכן', placeholder:'דקות'});
    const again = el('div', {class:'seg', role:'group', 'aria-label':'תזמינו שוב דרך האפליקציה?'}, ...['כן', 'אולי', 'לא'].map(a => el('button', {type:'button', 'aria-pressed':'false', text:a, onclick: e => { again.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e.target ? 'true' : 'false')); }})));
    const note = el('textarea', {'aria-label':'משהו שלא היה ברור או לא עבד', placeholder:'משהו שלא היה ברור או לא עבד?', style:'min-height:60px'});
    showSheet('דיווח אחרי ההזמנה', el('h2', {text:'איך יצאה ההזמנה ב' + s.name + '?'}),
      el('div', {class:'small', text:'האפליקציה צפתה: ' + fmt(expect) + ' ₪' + (s.mode === 'delivery' ? ' (כולל משלוח)' : '')}),
      el('label', {class:'small', text:'כמה שילמתם בפועל?'}), paid,
      el('label', {class:'small', text:'מה התחלף, נפל או "חסר" למרות שיש?'}), swaps,
      el('label', {class:'small', text:'כמה דקות זה לקח?'}), mins,
      el('label', {class:'small', text:'תזמינו שוב דרך האפליקציה?'}), again, note,
      el('div', {class:'btnrow'},
        el('button', {type:'button', class:'cta', style:'height:52px;font-size:17px', text:'שליחה בווטסאפ', onclick: () => {
          const v = parseFloat(String(paid.value).replace(/[^\d.,]/g, '').replace(',', '.'));
          const ag = again.querySelector('[aria-pressed="true"]');
          const gap = v > 0 ? ' (' + (v >= expect ? '+' : '') + fmt(v - expect) + ' ₪, ' + (Math.round((v - expect) / expect * 1000) / 10) + '%)' : '';
          const txt = 'דיווח הזמנה – הסל הזול\nרשת: ' + s.name + '\nמוצרים: ' + rows.length + '\nצפי באפליקציה: ' + fmt(expect) + ' ₪\nשולם בפועל: ' + (v > 0 ? fmt(v) + ' ₪' + gap : '—') +
            '\nהתחלף / נפל / חסר: ' + (swaps.value.trim() || '—') + '\nדקות: ' + (mins.value || '—') + '\nיזמינו שוב: ' + (ag ? ag.textContent : '—') + '\nהערות: ' + (note.value.trim() || '—');
          if (v > 0) { const h = LS.json('orders', []); h.unshift({d: new Date().toISOString().slice(0, 10), s: s.name, e: +expect.toFixed(2), p: v}); LS.set('orders', JSON.stringify(h.slice(0, 20))); }
          window.open('https://wa.me/' + FEEDBACK_WA + '?text=' + encodeURIComponent(txt), '_blank', 'noopener'); closeSheet(); toast('תודה! ההודעה מוכנה בווטסאפ.');
        }}),
        el('button', {type:'button', class:'ghostbtn', text:'ביטול', onclick: closeSheet})));
  }
  // price memory: the first price seen each day per product and chain, to flag what went up since the last visit
  function priceUp(r, s){
    if (r.m.mode !== 'pack') return 0;
    const seen = LS.json('seen', {}), key = r.p.it[0] + '@' + s.id, today = new Date().toISOString().slice(0, 10), u = +r.p.u.toFixed(2);
    let x = seen[key];
    if (!x || x.d !== today) { x = {p: u, d: today, prev: x ? x.p : 0}; seen[key] = x; const k = Object.keys(seen); if (k.length > 1500) k.slice(0, 300).forEach(z => delete seen[z]); LS.set('seen', JSON.stringify(seen)); }
    return x.prev && u > x.prev * 1.03 && u - x.prev >= 0.5 ? x.prev : 0;
  }
  // "maybe you forgot": items in at least two of the last lists, not in this one
  function rememberList(){
    const keys = [...new Set(LIST.map(l => l.text.trim()).filter(Boolean))].slice(0, 120);
    if (!keys.length) return;
    const h = LS.json('hist', []), today = new Date().toISOString().slice(0, 10);
    if (h[0] && h[0].d === today) h.shift();
    h.unshift({d: today, k: keys}); LS.set('hist', JSON.stringify(h.slice(0, 8)));
  }
  function renderForgot(){
    const box = $('#l-forgot'); if (!box) return;
    box.textContent = ''; box.hidden = true;
    if (!LIST.length) return;
    const h = LS.json('hist', []), have = new Set(LIST.map(l => keyOf(l.text))), count = new Map(), name = new Map();
    h.forEach(e => (e.k || []).forEach(t => { const k = keyOf(t); if (have.has(k)) return; count.set(k, (count.get(k) || 0) + 1); name.set(k, t); }));
    const top = [...count].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (!top.length) return;
    box.hidden = false;
    box.append(el('span', {class:'small', style:'font-weight:700', text:'אולי שכחתם?'}),
      ...top.map(([k]) => el('button', {type:'button', class:'chip', text:'+ ' + name.get(k), 'aria-label':'הוספת ' + name.get(k) + ' לרשימה', onclick: () => { addLine(name.get(k)); toast(name.get(k) + ' נוסף לרשימה'); }})));
  }
  // "our products" from a past order: paste the order (email or receipt) or photograph it
  function openOurs(){
    const ta = el('textarea', {'aria-label':'הטקסט של הזמנה קודמת', placeholder:'מדביקים כאן את פירוט ההזמנה מהמייל של הרשת או מהאתר (שורה לכל מוצר), או מצלמים קבלה', style:'min-height:160px'});
    showSheet('המוצרים שלנו', el('h2', {text:'המוצרים שאתם באמת קונים'}),
      el('div', {class:'small', text:'מדביקים פירוט של הזמנה קודמת, והאפליקציה תעדיף את המוצרים האלה כשתכתבו רק "סוכר" או "שניצל". הכול נשמר בטלפון בלבד.'}), ta,
      el('div', {class:'btnrow'},
        el('button', {type:'button', class:'cta', style:'height:52px;font-size:17px', text:'זיהוי המוצרים', onclick: () => reviewOurs(ta.value)}),
        el('button', {type:'button', class:'ghostbtn', text:'צילום קבלה', onclick: () => { const file = el('input', {type:'file', accept:'image/*', style:'display:none'}); file.addEventListener('change', () => { const f = file.files && file.files[0]; file.remove(); if (f) readPhoto(f, txt => { openOurs(); $('.sheet textarea').value = txt; }); }); document.body.append(file); file.click(); }}),
        el('button', {type:'button', class:'ghostbtn', text:'ביטול', onclick: closeSheet})));
  }
  function reviewOurs(text){
    if (!CAT.length) return toast('המחירים עוד נטענים, נסו שוב בעוד רגע.');
    const byCode = new Map(CAT.map(it => [it[0], it]));
    const found = [], seen = new Set();
    text.split('\n').map(l => l.trim()).filter(l => l.length > 1 && !/סה"?כ|סה״כ|משלוח|דמי |הנחה|מע"?מ|מע״מ|קופון|תשלום|לתשלום|עודף|אשראי|ויזה|מאסטרקארד|חשבונית|מספר הזמנה|שירות/.test(l)).slice(0, 300).forEach(l => {
      let it = null;
      const code = (l.match(/\b(\d{7,13})\b/) || [])[1];
      if (code) it = byCode.get(code) || byCode.get('729' + code.padStart(10, '0'));
      if (!it) {
        const name = l.replace(/₪|ש"ח|ש״ח|יח['׳]?|יחידות|ק"ג|ק״ג|כמות|מחיר|%|\d+([.,]\d+)?\s*(x|×|\*)?|(?<=\s|^)(גרם|גר['׳]?|ג['׳]|מ"ל|מ״ל|מל|ליטר|ל['׳])(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
        if (name.replace(/[^א-ת]/g, '').length < 3) return;
        const want = sizeOf([0, l.replace(/["״']/g, '')]), rs = searchCat(name, true, 6);
        const r = (want && rs.find(x => sizeOf(x.it) === want)) || rs[0]; if (r) it = r.it;
      }
      if (it && !seen.has(it[0])) { seen.add(it[0]); found.push({it, line: l}); }
    });
    if (!found.length) return showSheet('המוצרים שלנו', el('h2', {text:'לא זיהינו מוצרים'}), el('p', {text:'נסו להדביק את פירוט ההזמנה כפי שהוא, עם שורה לכל מוצר.'}), el('button', {type:'button', class:'ghostbtn', text:'סגירה', onclick: closeSheet}));
    const boxes = found.map(f => ({f, cb: el('input', {type:'checkbox', checked: true, 'aria-label':'לשמור: ' + f.it[1]})}));
    showSheet('המוצרים שלנו', el('h2', {text:'זיהינו ' + found.length + ' מוצרים'}),
      el('div', {class:'small', text:'מורידים את הסימון ממה שזוהה לא נכון:'}),
      el('div', {style:'display:flex;flex-direction:column;gap:6px;max-height:45vh;overflow:auto'}, ...boxes.map(({f, cb}) => el('label', {class:'srow'}, cb, el('span', {class:'n'}, el('b', {text: f.it[1]}), el('br'), el('small', {class:'muted', text: f.line.slice(0, 80)}))))),
      el('div', {class:'btnrow'},
        el('button', {type:'button', class:'cta', style:'height:52px;font-size:17px', text:'שמירה', onclick: () => {
          let n = 0; boxes.forEach(({f, cb}) => { if (cb.checked && !FAV.has(f.it[0])) { FAV.add(f.it[0]); n++; } });
          saveFav(); FAVIT = null; dirty = true; closeSheet(); renderSettings(); toast(n + ' מוצרים נשמרו כ"המוצרים שלנו"');
        }}),
        el('button', {type:'button', class:'ghostbtn', text:'ביטול', onclick: closeSheet})));
  }
  function openGuide(o, s0, rows){
    const s = {...s0, name: onlineName(s0)};
    const checks = LS.json(checksKey(o), {});
    let i = rows.findIndex(r => !checks[keyOf(r.m.line.text)]); if (i < 0) i = 0;
    const done = () => rows.filter(r => checks[keyOf(r.m.line.text)]).length;
    const save = () => LS.set(checksKey(o), JSON.stringify(checks));
    const draw = () => {
      if (i >= rows.length) {
        showSheet('סיום מילוי העגלה', el('h2', {text: 'כל המוצרים עברו ✓'}),
          el('p', {style:'margin:0', text: done() + ' מתוך ' + rows.length + ' סומנו בעגלה. עכשיו באתר ' + s.name + ': פותחים את העגלה, בודקים, בוחרים מועד משלוח ומשלמים.'}),
          el('a', {class:'cta', style:'height:52px;font-size:17px', href: SITE[s.id], target:'hasal-shop', text: 'לעגלה ולבחירת מועד ב' + s.name}),
          feedback(s, rows),
          el('button', {type:'button', class:'ghostbtn', text:'סגירה', onclick: () => { closeSheet(); renderStore(); }}));
        return;
      }
      const r = rows[i], k = keyOf(r.m.line.text), it = r.p.it;
      const qty = r.m.mode === 'fresh' ? '≈' + +(r.m.line.qty * r.m.kg).toFixed(2) + ' ק״ג' : r.m.line.qty + (isKg(r.m) ? ' ק״ג' : ' יח׳');
      const url = SHOP_LINK[s.id] ? SHOP_LINK[s.id](shopQuery(it)) : SITE[s.id];
      const nameOnly = !SHOP_LINK[s.id];
      showSheet('מילוי עגלה: ' + it[1],
        el('div', {style:'display:flex;justify-content:space-between;font-weight:700;font-size:14px'}, el('span', {text: 'מוצר ' + (i + 1) + ' מתוך ' + rows.length}), el('span', {class:'muted', text: done() + ' בעגלה'})),
        el('div', {class:'prog'}, el('div', {style:'width:' + Math.round(i / rows.length * 100) + '%'})),
        el('div', {style:'display:flex;gap:12px;align-items:center'}, pic(r.m.mode === 'pack' ? it[0] : null, r.m.line.text),
          el('div', {style:'display:flex;flex-direction:column;gap:2px;min-width:0'}, el('b', {style:'font-size:18px', text: it[1]}),
            el('span', {style:'font-size:16px', text: 'כמות: ' + qty + ' · ' + fmt(r.p.total) + ' ₪'}), checks[k] ? el('span', {class:'small', style:'color:#8a4a2b;font-weight:700', text:'כבר סומן בעגלה ✓'}) : null)),
        el('a', {class:'cta', style:'height:54px;font-size:18px', href: url, target:'hasal-shop', rel:'noopener', text: 'פתיחה ב' + s.name + ' ↗', onclick: () => { if (nameOnly) copyText(it[1]); }}),
        el('div', {class:'small muted', text: nameOnly ? 'שם המוצר מועתק כשלוחצים. באתר: לחיצה ארוכה בחיפוש ← "הדבקה", מוסיפים לעגלה (בכמות שלמעלה) וחוזרים לכאן.' : 'מוסיפים לעגלה באתר (בכמות שלמעלה) וחוזרים לכאן.'}),
        el('div', {class:'btnrow'},
          el('button', {type:'button', class:'cta', style:'height:52px;font-size:17px', text:'✓ נוסף – הבא', onclick: () => { checks[k] = true; save(); i++; draw(); }}),
          el('button', {type:'button', class:'ghostbtn', text:'דילוג', onclick: () => { i++; draw(); }})),
        el('div', {style:'display:flex;justify-content:space-between'},
          i > 0 ? el('button', {type:'button', class:'link', text:'→ הקודם', onclick: () => { i--; draw(); }}) : el('span'),
          el('button', {type:'button', class:'link', text:'סגירה', onclick: () => { closeSheet(); renderStore(); }})));
    };
    draw();
  }
  function renderStore(){
    const o = SEL || REC; if (!o) return go('results');
    const checks = LS.json(checksKey(o), {});
    const tabs = $('#s-tabs'); tabs.textContent = ''; tabs.hidden = o.used.length < 2;
    o.used.forEach((s, i) => tabs.append(el('button', {type:'button', 'aria-pressed': i === STORE_TAB ? 'true' : 'false', text: s.name, onclick: () => { STORE_TAB = i; renderStore(); }})));
    const s = o.used[Math.min(STORE_TAB, o.used.length - 1)];
    const rows = o.assign.get(s.id);
    $('#s-sub').textContent = s.name + (s.mode === 'delivery' ? ' · משלוח' : '');
    const box = $('#s-list'); box.textContent = '';
    let done = 0, left = 0;
    const groups = DEPTS.map(([name]) => ({name, rows: []}));
    rows.forEach(r => { const gi = DEPTS.findIndex(([, f]) => f(r.m)); groups[gi].rows.push(r); });
    groups.filter(g => g.rows.length).forEach(g => {
      box.append(el('h3', {style:'margin:8px 2px 2px;font-size:14px;color:#635850', text: g.name}));
      g.rows.forEach(r => {
        const k = keyOf(r.m.line.text), on = !!checks[k];
        if (on) done++; else left += r.p.total;
        const cb = el('input', {type:'checkbox', checked: on, onchange: () => { checks[k] = cb.checked; LS.set(checksKey(o), JSON.stringify(checks)); renderStore(); }});
        const name = r.m.mode === 'fresh' ? '≈' + +(r.m.line.qty * r.m.kg).toFixed(2) + ' ק״ג ' + r.p.it[1]
                                          : (r.m.line.qty !== 1 ? r.m.line.qty + ' × ' : '') + r.p.it[1];
        const up = priceUp(r, s);
        const link = SHOP_LINK[s.id] ? el('a', {class:'golink', href: SHOP_LINK[s.id](shopQuery(r.p.it)), target:'_blank', rel:'noopener', 'aria-label':'פתיחה באתר ' + s.name + ': ' + r.p.it[1], text:'לאתר'}) : null;
        box.append(el('div', {style:'display:flex;gap:6px;align-items:center'},
          el('label', {class:'srow', style:'flex:1;min-width:0'}, cb, pic(r.m.mode === 'pack' ? r.p.it[0] : null, r.m.line.text, true), el('span', {class:'n'}, name, r.p.promo ? ' ' : '', r.p.promo ? el('span', {class:'tag', text:'מבצע'}) : null, r.p.alt ? ' ' : '', r.p.alt ? el('span', {class:'tag', title:'המוצר שבחרנו לא נמכר כאן, זה הכי דומה', text:'חלופה'}) : null, up ? ' ' : '', up ? el('span', {class:'tag up', text:'התייקר מ־' + fmt(up) + ' ₪'}) : null), el('span', {class:'pr', text: fmt(r.p.total) + ' ₪'})), link));
      });
    });
    if (SITE[s.id]) box.prepend(orderBox(o, s, rows, checks));
    if (!SITE[s.id] || NO_ONLINE[s.id]) box.append(feedback(s, rows));
    // lines this option can't supply: tick them off here too, and see where to get them
    if (o.miss && o.miss.length && STORE_TAB === o.used.length - 1) {
      box.append(el('h3', {style:'margin:12px 2px 2px;font-size:14px;color:#a33a2b', text:'חסר כאן – להשלים במקום אחר'}));
      o.miss.forEach(m => {
        const k = keyOf(m.line.text), on = !!checks[k], e = elsewhere(m, o);
        const cb = el('input', {type:'checkbox', checked: on, onchange: () => { checks[k] = cb.checked; LS.set(checksKey(o), JSON.stringify(checks)); renderStore(); }});
        box.append(el('label', {class:'srow'}, cb, pic(e && m.mode === 'pack' ? e.p.it[0] : null, m.line.text, true),
          el('span', {class:'n'}, (m.line.qty !== 1 ? m.line.qty + ' × ' : '') + (e ? e.p.it[1] : m.line.text), el('br'), el('small', {class:'muted', text: e ? 'להשלים ב' + e.s.name : 'לא נמכר באף רשת שבחרתם'})),
          el('span', {class:'pr', text: e ? fmt(e.p.total) + ' ₪' : '—'})));
      });
    }
    const missing = MATCHES.filter(m => !m.cands.length);
    if (missing.length && STORE_TAB === 0) box.append(el('p', {class:'small muted', text:'לא נמצאו במחירונים: ' + missing.map(m => m.line.text).join(', ')}));
    $('#s-done').textContent = done + ' מתוך ' + rows.length + ' בעגלה';
    $('#s-left').textContent = 'נשאר ' + fmt(left) + ' ₪';
    $('#s-prog').style.width = (rows.length ? Math.round(done / rows.length * 100) : 0) + '%';
    const sum = rows.reduce((a,r) => a + r.p.total, 0) + s.fee;
    $('#s-total').textContent = fmt(sum) + ' ₪';
  }
  $('#s-share').addEventListener('click', () => {
    const o = SEL || REC; if (!o) return;
    const parts = o.used.map(s => { const rows = o.assign.get(s.id); return s.name + ':\n' + rows.map(r => '• ' + (r.m.mode === 'fresh' ? '≈' + +(r.m.line.qty * r.m.kg).toFixed(2) + ' ק״ג ' : (r.m.line.qty !== 1 ? r.m.line.qty + ' × ' : '')) + r.p.it[1] + ' – ' + fmt(r.p.total) + ' ₪').join('\n'); });
    openWhatsApp('הסל הזול – מה קונים ואיפה (' + fmt(o.total) + ' ₪):\n\n' + parts.join('\n\n'));
  });

  // ---------- 5 · settings ----------
  function renderSettings(){
    $('#set-addr').textContent = (SET.street ? SET.street + (SET.num ? ' ' + SET.num : '') + ', ' : '') + SET.city;
    $('#set-club').checked = SET.club;
    $('#set-img').checked = SET.img !== false;
    document.querySelectorAll('#set-kosher button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === SET.kosher ? 'true' : 'false'));
    const box = $('#set-modes'); box.textContent = '';
    AREAS.forEach(a => {
      const has = STORES.some(s => s.area === a.id);
      const cb = el('input', {type:'checkbox', checked: SET.areas[a.id] !== false, onchange: () => { SET.areas[a.id] = cb.checked; saveSet(); OPTIONS = []; }});
      box.append(el('label', {class:'rowi'}, el('span', {class:'t'}, el('b', {text:a.label}), el('small', {text: has ? a.sub : a.sub + ' · אין מחירים היום'})), cb));
    });
    const f = LS.get('fixed');
    $('#set-fixed-sub').textContent = f == null ? 'עוד לא נשמרה' : parseList(f).length + ' מוצרים · נטענת בכפתור במסך הרשימה';
    $('#set-choices-sub').textContent = Object.keys(CHOICES).length + ' מוצרים';
    $('#set-ours-sub').textContent = FAV.size ? FAV.size + ' מוצרים · מועדפים כשכותבים רק שם כללי' : 'עוד לא יובאו';
    $('#set-ours-clear').hidden = !FAV.size;
    const db = $('#set-disc'); db.textContent = '';
    const chains = [...new Set(STORES.map(chainOf).filter(Boolean))];
    chains.forEach(c => {
      const inp = el('input', {type:'number', inputmode:'decimal', min:'0', max:'30', step:'0.5', style:'width:80px', value: SET.disc && SET.disc[c] ? String(SET.disc[c]) : '', placeholder:'0', 'aria-label':'הנחה אישית באחוזים ב' + c,
        onchange: () => { const v = Math.min(30, Math.max(0, parseFloat(String(inp.value).replace(',', '.')) || 0)); SET.disc = Object.assign({}, SET.disc, {[c]: v}); saveSet(); OPTIONS = []; inp.value = v ? String(v) : ''; }});
      db.append(el('label', {class:'rowi'}, el('span', {class:'t'}, el('b', {text: c})), el('span', {style:'display:flex;align-items:center;gap:6px'}, inp, el('span', {text:'%'}))));
    });
    if (!chains.length) db.append(el('div', {class:'small muted', style:'padding:10px 14px', text:'המחירים עוד נטענים.'}));
  }
  $('#set-club').addEventListener('change', e => { SET.club = e.target.checked; saveSet(); OPTIONS = []; dirty = true; });
  $('#set-img').addEventListener('change', e => { SET.img = e.target.checked; saveSet(); });
  $('#set-kosher').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SET.kosher = b.dataset.k; saveSet(); renderSettings(); });
  $('#set-fixed-save').addEventListener('click', () => { LS.set('fixed', listText()); renderSettings(); toast('הרשימה הנוכחית נשמרה כרשימה הקבועה.'); });
  $('#set-ours-add').addEventListener('click', openOurs);
  $('#set-ours-clear').addEventListener('click', () => { FAV = new Set(); saveFav(); FAVIT = null; dirty = true; renderSettings(); toast('"המוצרים שלנו" נמחקו מהטלפון.'); });
  $('#set-choices-clear').addEventListener('click', () => { CHOICES = {}; saveChoices(); dirty = true; renderSettings(); toast('בחירות המותג אופסו.'); });

  // ---------- sharing ----------
  const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
  function shareLink(){
    const keys = new Set(LIST.map(l => keyOf(l.text)));
    const c = Object.create(null); Object.keys(CHOICES).forEach(k => { if (keys.has(k)) c[k] = CHOICES[k]; });
    return location.origin + location.pathname + '#l=' + b64e(JSON.stringify({t: listText(), c}));
  }
  function openWhatsApp(text){ window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
  window.addEventListener('hashchange', () => { if (/^#l=/.test(location.hash)) location.reload(); });
  $('#shared-undo').addEventListener('click', () => {
    LIST = parseList(LS.get('backup-list') || '');
    CHOICES = cleanChoices(LS.json('backup-choices', {})); saveChoices(); saveList(); $('#shared-banner').hidden = true; renderList();
  });

  // ---------- barcode (Android Chrome) ----------
  if ('BarcodeDetector' in window && navigator.mediaDevices) $('#l-scan').hidden = false;
  $('#l-scan').addEventListener('click', async () => {
    let stream, stop = false, det;
    try { det = new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']}); stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}); }
    catch(e) { toast('אין גישה למצלמה.'); return; }
    const video = el('video', {playsinline:true, muted:true, autoplay:true}); video.srcObject = stream;
    const close = () => { stop = true; stream.getTracks().forEach(t => t.stop()); wrap.remove(); };
    const wrap = el('div', {class:'scan', role:'dialog', 'aria-label':'סריקת ברקוד'}, video, el('div', {class:'frame', 'aria-hidden':'true'}),
      el('div', {class:'foot'}, el('button', {type:'button', class:'ghostbtn', style:'color:#fff;border-color:#fff', text:'ביטול', onclick: close})));
    document.body.append(wrap);
    const tick = async () => {
      if (stop) return;
      try { const r = await det.detect(video); if (r.length) { const code = r[0].rawValue.replace(/^0+/, ''); const it = CAT.find(x => x[0].replace(/^0+/, '') === code);
        close(); if (it) { addLine(it[1].split(' ').slice(0, 4).join(' '), it[0]); toast('נוסף: ' + it[1]); } else toast('הברקוד ' + code + ' לא נמצא במחירונים.'); return; } } catch(e) {}
      setTimeout(tick, 250);
    };
    video.addEventListener('playing', tick, {once:true});
  });

  // ---------- install as an app ----------
  // Android Chrome offers its own install prompt; everywhere else (iPhone, Samsung Internet, Firefox) we explain the menu steps
  let installEvt = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isPhone = isIOS || /Android/.test(navigator.userAgent);
  if (!standalone) $('#l-install').hidden = false;
  if (!standalone && isPhone && !LS.get('install-x')) $('#install-banner').hidden = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (!LS.get('install-x')) $('#install-banner').hidden = false; });
  window.addEventListener('appinstalled', () => { $('#install-banner').hidden = true; $('#l-install').hidden = true; });
  async function installHelp(){
    if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; if (r && r.outcome === 'accepted') { $('#install-banner').hidden = true; $('#l-install').hidden = true; } return; }
    const steps = isIOS ? [
      'פותחים את הסל הזול בדפדפן Safari (לא ב־Chrome).',
      'לוחצים על כפתור השיתוף: ריבוע עם חץ למעלה, בתחתית המסך.',
      'גוללים למטה ובוחרים "הוספה למסך הבית", ואז "הוסף".'
    ] : [
      'פותחים את הסל הזול בדפדפן Chrome.',
      'לוחצים על שלוש הנקודות ⋮ בפינה העליונה.',
      'בוחרים "התקנת אפליקציה" או "הוספה למסך הבית", ואז "התקנה".'
    ];
    showSheet('התקנה בנייד', el('h2', {style:'margin:0;font-size:20px', text:'התקנת הסל הזול בטלפון'}),
      el('div', {class:'small', text: isIOS ? 'באייפון:' : isPhone ? 'באנדרואיד:' : 'פותחים את הקישור בטלפון, ואז:'}),
      el('ol', {class:'steps'}, ...steps.map(t => el('li', {text: t}))),
      isPhone ? null : el('div', {class:'small muted', text:'באייפון: ב־Safari ← כפתור השיתוף ← "הוספה למסך הבית".'}),
      el('div', {class:'small', text:'מעכשיו הסל הזול מופיע במסך הבית ונפתח כמו אפליקציה. הרשימה נשמרת בטלפון.'}),
      el('div', {class:'btnrow'}, el('button', {type:'button', class:'cta', style:'min-height:48px', text:'הבנתי', onclick: closeSheet})));
  }
  $('#install-btn').addEventListener('click', installHelp);
  $('#l-install').addEventListener('click', installHelp);
  const si = $('#set-install'); if (si) { if (!standalone) si.hidden = false; si.addEventListener('click', installHelp); }
  $('#install-x').addEventListener('click', () => { $('#install-banner').hidden = true; LS.set('install-x', '1'); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // ---------- catalog (one per region, chosen by the town) ----------
  let REGION = null;
  const regionOf = city => (TOWNS[(city || '').trim()] || TOWNS['צור הדסה']).region;
  function loadCatalog(){
    const region = regionOf(SET.city);
    if (region === REGION && CAT.length) return;
    REGION = region; CAT = []; OPTIONS = []; dirty = true;
    if (!$('#v-list').hidden) renderList();
    fetch(region === 'tzur' ? 'catalog.json' : 'catalog-' + region + '.json', {cache:'no-cache'}).then(r => r.json()).then(d => {
      if (REGION !== region) return;
      CAT = d.items; FAVIT = null; UPDATED = d.updated; REPORT = d.report || {};
      STORES = d.meta ? d.meta.map(m => Object.assign({fee:0, min:0}, m)) : d.stores.map(id => META[id]).filter(Boolean);
      if (d.areas) AREAS = d.areas.map(([id, label, sub]) => ({id, label, sub}));
      dirty = true; OPTIONS = [];
      const v = VIEWS.find(x => !$('#v-' + x).hidden);
      if (v === 'list') renderList(); else if (v === 'settings') renderSettings();
    }).catch(() => { $('#l-sub').textContent = 'טעינת המחירים נכשלה. נסו לרענן.'; });
  }

  // ---------- start ----------
  (function initList(){
    const m = location.hash.match(/^#l=([A-Za-z0-9_-]+)/);
    if (m && m[1].length <= 40000) {
      try {
        const d = JSON.parse(b64d(m[1]));
        if (!d || typeof d.t !== 'string' || d.t.length > 10000) throw new Error('bad link');
        const prev = LS.get('list');
        if (prev != null) { LS.set('backup-list', prev); LS.set('backup-choices', LS.get('choices') || '{}'); }
        LIST = parseList(d.t || ''); Object.assign(CHOICES, cleanChoices(d.c)); saveChoices(); saveList();
        $('#shared-banner').hidden = false; $('#shared-undo').hidden = prev == null;
        history.replaceState(null, '', location.pathname);
        return;
      } catch(e) {}
    }
    const saved = LS.get('list');
    LIST = parseList(saved != null ? saved : SAMPLE);
  })();
  const first = LS.get('onboarded') ? 'list' : 'address';
  history.replaceState({v:first}, '', location.pathname);
  go(first, false);

  loadCatalog();
})();
