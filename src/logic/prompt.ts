import { AXIS_HE, CURATED_HE, STYLE_HE, TAG_HE } from '../data/he';
import { AXES, CURATED, ENGINES, ORIGIN, STYLES, TAGS, TAG_GROUPS, styleById, type EngineId, type Synth, type TagGroup } from '../data/styles';

export type Project = {
  id: string; number: number; updatedAt: number;
  name: string; styleA: string; styleB: string;
  tags: Partial<Record<TagGroup, string>>;
  inspiration: string;
  outputs: Partial<Record<EngineId, { prompt?: string; promptHe?: string; image?: string }>>;
};

export const pairKey = (a: string, b: string) => [a, b].sort().join('+');

// מתח: מרחק בין שני סגנונות בחמישה צירים, מנורמל ל-0 עד 100. הכלל מוצג בדף "מקורות".
const MAX = Math.sqrt(AXES.length * 16);
export function tension(a: string, b: string) {
  const A = styleById(a), B = styleById(b);
  if (!A || !B || a === b) return { score: 0, axis: -1, diffs: AXES.map(() => 0) };
  const diffs = A.axes.map((v, i) => v - B.axes[i]);
  const score = Math.round((Math.sqrt(diffs.reduce((s, d) => s + d * d, 0)) / MAX) * 100);
  let axis = 0;
  diffs.forEach((d, i) => { if (Math.abs(d) > Math.abs(diffs[axis])) axis = i; });
  return { score, axis, diffs };
}

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/** גוון הצירוף: מיזוג של שני צבעי הסגנונות באור ליניארי, חצי־חצי. סגנון אחד נותן את הצבע שלו. */
export function mix(a?: string, b?: string): string {
  const A = styleById(a)?.color, B = styleById(b)?.color;
  if (!A || !B) return A || B || '#d9d7d1';
  const x = rgb(A), y = rgb(B);
  return '#' + x.map((v, i) => Math.round(gam((lin(v) + lin(y[i])) / 2) * 255).toString(16).padStart(2, '0')).join('');
}

/** זהות הצירוף: לא ממוצע של שני הסגנונות, אלא תפיסה חדשה שנולדת במפגש של מקומותיהם. פרשנות של הכלי. */
export function identity(a: string, b: string) {
  const A = styleById(a), B = styleById(b);
  if (!A || !B || a === b) return null;
  const O1 = ORIGIN[a], O2 = ORIGIN[b];
  // שם נוצר אוטומטית מהמילה המייצגת של כל מקור, וממיקום הצירוף על מפת המתח. בלי עריכה ידנית.
  const score = tension(a, b).score;
  const name = score < 34 ? `${O1.noun} ו${O2.noun}` : score < 67 ? `${O1.noun} של ${O2.noun}` : `${O1.noun} מול ${O2.noun}`;
  return {
    name,
    place: `${O1.place} × ${O2.place}`,
    world: `${A.he} × ${B.he}: ${tensionLine(a, b)}`,
    meaning: `${name}: מפגש של ${O1.place} ושל ${O2.place} מוליד תפיסה משלה, שלא קיימת באף אחד מהשניים לבד.`,
    src: `${O1.src}; ${O2.src}`,
  };
}

/** משפט המתח בעברית: הציר שבו שני הסגנונות הכי רחוקים. */
export function tensionLine(a: string, b: string) {
  const A = styleById(a), B = styleById(b);
  const t = tension(a, b);
  if (!A || !B || t.axis < 0 || t.diffs[t.axis] === 0) return '';
  const ax = AXES[t.axis];
  const aHigh = t.diffs[t.axis] > 0;
  return `${ax.he}: ${A.he} ${aHigh ? ax.high : ax.low}, ${B.he} ${aHigh ? ax.low : ax.high}`;
}

export function synth(a: string, b: string): Synth | null {
  const A = styleById(a), B = styleById(b);
  if (!A && !B) return null;
  if (!A || !B || a === b) {
    const S = (A || B)!;
    return { token: `${S.essence}, ${S.en} spatial language`, light: S.light, material: S.material, tension: `${S.en} compositional logic`, architect: `${S.architect} sensibility` };
  }
  const cur = CURATED[pairKey(a, b)];
  if (cur) return cur;
  const t = tension(a, b);
  const ax = AXES[t.axis];
  const aHigh = t.diffs[t.axis] > 0;
  return {
    token: `${A.essence} in dialogue with ${B.essence}`,
    light: `${A.light}, tempered by ${B.light}`,
    material: `${A.material}, ${B.material}`,
    tension: `${aHigh ? ax.enHigh : ax.enLow} meets ${aHigh ? ax.enLow : ax.enHigh}`,
    architect: `${A.architect} sensibility meeting ${B.architect} sensibility`,
  };
}

const tagEn = (g: TagGroup, id?: string) => TAGS[g].options.find((o) => o.id === id)?.en || '';

const CAMERA = 'Shot on Hasselblad X2D 100C, Zeiss Otus 28mm f/1.4, f/8, ISO 100, natural light, no flash, no HDR';
const COMPOSITION = 'Composition: rule of thirds, deep spatial layers, natural depth, clean architecture.';
const ROOM: Record<string, { subject: string; view: string }> = {
  living: { subject: 'living room interior', view: 'eye-level interior perspective, 28mm, capturing spatial flow' },
  kitchen: { subject: 'kitchen interior', view: 'three-quarter view showing counter and volume, 35mm tilt-shift' },
  bedroom: { subject: 'master bedroom interior', view: 'low angle from entry threshold looking toward fenestration, 28mm' },
  bathroom: { subject: 'bathroom interior', view: 'tight architectural detail, 50mm, material and light focus' },
};
const join = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** הפרומפט המחושב למנוע אחד. נגזר כולו מבחירות הפרויקט, ולכן מתעדכן מיד. */
export function buildPrompt(engine: EngineId, p: Pick<Project, 'styleA' | 'styleB' | 'tags' | 'inspiration'>): string {
  const s = synth(p.styleA, p.styleB);
  const m = tagEn('materials', p.tags.materials), c = tagEn('palette', p.tags.palette);
  const l = tagEn('light', p.tags.light), w = tagEn('atmosphere', p.tags.atmosphere);
  const ref = p.inspiration ? p.inspiration + ' ' : '';
  const core = [m, c, w].filter(Boolean).join(', ');

  if (engine === 'materials') return ref + join([
    'Architectural material sample board, close-up flat-lay overhead 90°.',
    m && `Hero material: ${m}.`, s && `Material palette: ${s.material}.`, c && `Color tendency: ${c}.`,
    'Tactile surface study: visible grain, texture, imperfection, veining, weave.',
    'No room context, no furniture, no human presence. Pure material abstraction.',
    'Shot on Phase One IQ4 150MP, 100mm Macro, f/11, studio diffused light, zero shadows.',
    'Editorial material photography, Dezeen magazine quality, ultra sharp.']);
  if (engine === 'colors') return ref + join([
    'Architectural color field study board, pure tonal composition.',
    c && `Dominant palette: ${c}.`, s && `Color sensibility derived from: ${s.token}.`, w && `Atmosphere tone: ${w}.`, l && `Light behavior: ${l}.`,
    'Abstract architectural color arrangement: painted plaster, washed wall surfaces, color blocking.',
    'No textures, no furniture, no people. Flat color planes with subtle light graduation.',
    'Shot on Hasselblad X2D, 60mm, f/5.6, soft box, no harsh shadows.',
    'Color theory composition, Swiss typographic precision, Architectural Digest color editorial.']);
  if (engine === 'mood') return ref + join([
    'Cinematic architectural mood board: spatial atmosphere, human scale, emotional resonance.',
    s && `Design narrative: ${s.token}, ${s.tension}.`, w && `Spatial feeling: ${w}.`, l ? `Lighting condition: ${l}.` : s && `Lighting condition: ${s.light}.`,
    s && `Architect reference: ${s.architect}.`,
    'Evocative interior fragment: depth, shadow, mystery, lived-in quality.',
    'Shallow depth of field, leading lines, atmospheric haze allowed. Traces of habitation acceptable.',
    'Shot on Leica SL3, 50mm Summilux f/1.4, available light only.',
    'Cinematic architectural photography, Wallpaper* magazine mood editorial.']);
  if (engine === 'private' || engine === 'building') {
    const priv = engine === 'private';
    return ref + join([
      `${priv ? 'residential house exterior' : 'commercial building facade'}, ${s?.token || ''}.`,
      core && core + '.', s && `${s.architect}, ${s.tension}.`, s && s.material + '.',
      `${l || s?.light || 'considered natural light'}, ${priv ? 'intimate residential scale, human proportioned volumes' : 'architectural monumental scale, civic proportions'}.`,
      `Architectural exterior view, ${priv ? 'residential scale' : 'civic proportions'}, ${CAMERA}.`,
      COMPOSITION, 'Photorealistic architectural photography, magazine quality.']);
  }
  const r = ROOM[engine];
  return ref + join([
    `${r.subject}, ${s?.token || ''}.`, core && core + '.', s && `${s.architect}, ${s.tension}.`, s && s.material + '.',
    `${l || s?.light || 'considered natural light'}, intimate residential scale, human proportioned volumes.`,
    `${r.view}, ${CAMERA}.`, COMPOSITION, 'Photorealistic architectural interior photography, magazine quality.']);
}

export type Lang = 'he' | 'en';

function synthHe(a: string, b: string): Synth | null {
  const A = styleById(a), B = styleById(b);
  if (!A && !B) return null;
  if (!A || !B || a === b) {
    const S = (A || B)!, h = STYLE_HE[S.id];
    return { token: `${h.essence}, בשפה המרחבית של ${S.he}`, light: h.light, material: h.material, tension: `היגיון קומפוזיציוני של ${S.he}`, architect: `ברוח ${S.architect}` };
  }
  const cur = CURATED_HE[pairKey(a, b)];
  if (cur) return cur;
  const t = tension(a, b), ax = AXIS_HE[AXES[t.axis].id], aHigh = t.diffs[t.axis] > 0;
  const ha = STYLE_HE[A.id], hb = STYLE_HE[B.id];
  return {
    token: `${ha.essence} בדיאלוג עם ${hb.essence}`,
    light: `${ha.light}, מתמתן ב${hb.light}`,
    material: `${ha.material}, ${hb.material}`,
    tension: `${aHigh ? ax.high : ax.low} פוגש ${aHigh ? ax.low : ax.high}`,
    architect: `ברוח ${A.architect} במפגש עם ${B.architect}`,
  };
}

const CAMERA_HE = 'צולם ב-Hasselblad X2D 100C, עדשת Zeiss Otus 28mm f/1.4, צמצם f/8, ISO 100, אור טבעי, בלי מבזק, בלי HDR';
const COMPOSITION_HE = 'קומפוזיציה: חוק השלישים, שכבות עומק מרחביות, עומק טבעי, אדריכלות נקייה.';
const ROOM_HE: Record<string, { subject: string; view: string }> = {
  living: { subject: 'פנים של סלון', view: 'פרספקטיבת פנים בגובה העיניים, 28 מ"מ, שתופסת את זרימת החלל' },
  kitchen: { subject: 'פנים של מטבח', view: 'מבט שלושת־רבעי על המשטח והנפח, 35 מ"מ טילט־שיפט' },
  bedroom: { subject: 'פנים של חדר שינה ראשי', view: 'זווית נמוכה מסף הכניסה אל עבר החלונות, 28 מ"מ' },
  bathroom: { subject: 'פנים של חדר רחצה', view: 'פרט אדריכלי צפוף, 50 מ"מ, מיקוד בחומר ובאור' },
};

/** אותו פרומפט, בעברית. מבנה זהה לאנגלית, שדה מול שדה. */
export function buildPromptHe(engine: EngineId, p: Pick<Project, 'styleA' | 'styleB' | 'tags' | 'inspiration'>): string {
  const s = synthHe(p.styleA, p.styleB);
  const tg = (g: TagGroup) => TAG_HE[p.tags[g] || ''] || '';
  const m = tg('materials'), c = tg('palette'), l = tg('light'), w = tg('atmosphere');
  const ref = p.inspiration ? p.inspiration + ' ' : '';
  const core = [m, c, w].filter(Boolean).join(', ');

  if (engine === 'materials') return ref + join([
    'לוח דוגמאות חומרים אדריכלי, תקריב מונח שטוח, מבט על ב-90 מעלות.',
    m && `החומר המוביל: ${m}.`, s && `פלטת החומרים: ${s.material}.`, c && `נטייה צבעונית: ${c}.`,
    'מחקר משטחים מישושי: סיבים, מרקם, אי-שלמות, עורקים ואריגה גלויים.',
    'בלי הקשר של חדר, בלי רהיטים, בלי נוכחות אנושית. הפשטה חומרית טהורה.',
    'צולם ב-Phase One IQ4 150MP, עדשת מקרו 100 מ"מ, צמצם f/11, אור סטודיו מפוזר, בלי צללים.',
    'צילום חומרים מערכתי, באיכות מגזין Dezeen, חד במיוחד.']);
  if (engine === 'colors') return ref + join([
    'לוח מחקר של שדות צבע אדריכליים, קומפוזיציה טונלית טהורה.',
    c && `הפלטה השלטת: ${c}.`, s && `רגישות צבעונית שנגזרת מ: ${s.token}.`, w && `גוון האווירה: ${w}.`, l && `התנהגות האור: ${l}.`,
    'מערך צבע אדריכלי מופשט: טיח צבוע, קירות שטופי צבע, גושי צבע.',
    'בלי מרקמים, בלי רהיטים, בלי אנשים. מישורי צבע שטוחים עם מדרג אור עדין.',
    'צולם ב-Hasselblad X2D, 60 מ"מ, צמצם f/5.6, סופטבוקס, בלי צללים קשים.',
    'קומפוזיציה של תורת הצבע, דיוק טיפוגרפי שווייצרי, כתבת צבע בסגנון Architectural Digest.']);
  if (engine === 'mood') return ref + join([
    'לוח אווירה אדריכלי קולנועי: אווירה מרחבית, קנה מידה אנושי, תהודה רגשית.',
    s && `הנרטיב העיצובי: ${s.token}, ${s.tension}.`, w && `תחושת המרחב: ${w}.`, l ? `תנאי התאורה: ${l}.` : s && `תנאי התאורה: ${s.light}.`,
    s && `הפניה אדריכלית: ${s.architect}.`,
    'פרגמנט פנים מעורר: עומק, צל, מסתורין, תחושה של חיים במקום.',
    'עומק שדה רדוד, קווים מובילים, מותר אובך אווירתי. מותרים עקבות של מגורים.',
    'צולם ב-Leica SL3, עדשת Summilux 50 מ"מ f/1.4, אור זמין בלבד.',
    'צילום אדריכלי קולנועי, כתבת אווירה בסגנון מגזין Wallpaper*.']);
  if (engine === 'private' || engine === 'building') {
    const priv = engine === 'private';
    return ref + join([
      `${priv ? 'חזית של בית מגורים פרטי' : 'חזית של בניין מסחרי'}, ${s?.token || ''}.`,
      core && core + '.', s && `${s.architect}, ${s.tension}.`, s && s.material + '.',
      `${l || s?.light || 'אור טבעי שקול'}, ${priv ? 'קנה מידה ביתי ואינטימי, נפחים בפרופורציה אנושית' : 'קנה מידה אדריכלי מונומנטלי, פרופורציות אזרחיות'}.`,
      `מבט חוץ אדריכלי, ${priv ? 'קנה מידה של מגורים' : 'פרופורציות אזרחיות'}, ${CAMERA_HE}.`,
      COMPOSITION_HE, 'צילום אדריכלי פוטוריאליסטי, באיכות מגזין.']);
  }
  const r = ROOM_HE[engine];
  return ref + join([
    `${r.subject}, ${s?.token || ''}.`, core && core + '.', s && `${s.architect}, ${s.tension}.`, s && s.material + '.',
    `${l || s?.light || 'אור טבעי שקול'}, קנה מידה ביתי ואינטימי, נפחים בפרופורציה אנושית.`,
    `${r.view}, ${CAMERA_HE}.`, COMPOSITION_HE, 'צילום פנים אדריכלי פוטוריאליסטי, באיכות מגזין.']);
}

export const computed = (engine: EngineId, p: Pick<Project, 'styleA' | 'styleB' | 'tags' | 'inspiration'>, lang: Lang) => (lang === 'he' ? buildPromptHe(engine, p) : buildPrompt(engine, p));
export const overrideKey = (lang: Lang) => (lang === 'he' ? 'promptHe' : 'prompt') as 'promptHe' | 'prompt';
export const promptOf = (engine: EngineId, p: Project, lang: Lang = 'en') => p.outputs[engine]?.[overrideKey(lang)] || computed(engine, p, lang);

export function title(p: Pick<Project, 'name' | 'styleA' | 'styleB' | 'number'>) {
  if (p.name) return p.name;
  const pair = [styleById(p.styleA)?.he, styleById(p.styleB)?.he].filter(Boolean).join(' × ');
  return pair || `פרויקט ${p.number || 'חדש'}`;
}

/** השורה הפואטית של הפרויקט: מתח, חומר, אור, פלטה, אווירה. */
export function poem(p: Pick<Project, 'styleA' | 'styleB' | 'tags'>) {
  const out: string[] = [];
  const t = tensionLine(p.styleA, p.styleB);
  if (t) out.push(t);
  TAG_GROUPS.forEach((g) => { const o = TAGS[g].options.find((x) => x.id === p.tags[g]); if (o) out.push(o.poem); });
  return out;
}

export const progress = (p: Project) => {
  const images = ENGINES.filter((e) => p.outputs[e.id]?.image).length;
  const inputs = (p.styleA ? 1 : 0) + (p.styleB ? 1 : 0) + TAG_GROUPS.filter((g) => p.tags[g]).length;
  return { images, inputs };
};

/** כל 120 הצירופים, ממוינים לפי מתח. */
export const ALL_PAIRS = (() => {
  const out: { a: string; b: string; score: number }[] = [];
  STYLES.forEach((A, i) => STYLES.slice(i + 1).forEach((B) => out.push({ a: A.id, b: B.id, score: tension(A.id, B.id).score })));
  return out.sort((x, y) => y.score - x.score);
})();

const FROM: Record<EngineId, string> = {
  materials: 'היא נקודת המוצא, והיא מתורגמת כאן לשפה חומרית: מרקם, משקל ומגע שמחזירים את הרעיון אל הגוף.',
  colors: 'מכתיבה את הפלטה: הצבע כאן אינו קישוט אלא זיכרון של המקום שממנו הכול התחיל.',
  mood: 'היא האווירה שקדמה לתכנון. הלוח מנסה לתפוס אותה לפני שהפכה לקירות.',
  living: 'נכנסת אל הסלון, המקום שבו ההשראה פוגשת את חיי היומיום.',
  kitchen: 'עוברת דרך המטבח, שם הרעיון נבחן מול השגרה.',
  bedroom: 'מתכנסת אל חדר השינה: ההשראה בגרסתה השקטה והפרטית.',
  bathroom: 'מזוקקת בחדר הרחצה, המקום שבו ההשראה נוגעת ישירות בגוף.',
  private: 'מקבלת חזית: הבית הפרטי הוא ההשראה שהפכה לגבול בין פנים לחוץ.',
  building: 'עולה לקנה מידה עירוני: כך השראה אישית הופכת לאמירה ציבורית.',
};

/**
 * הכתבה של כל מנוע במגזין. פרשנות של הכלי, נגזרת מהבחירות.
 * פרויקט עם שם (למשל "בהשראת המדבר") נפתח במשפט ההשראה מהאפליקציה הקודמת.
 */
export function essay(engine: EngineId, p: Project): string {
  const A = styleById(p.styleA)?.he, B = styleById(p.styleB)?.he;
  const pair = A && B ? `${A} ו${B}` : A || B || '';
  const mat = TAGS.materials.options.find((o) => o.id === p.tags.materials)?.he;
  const lead = p.name ? `**${p.name}** ${FROM[engine]} ` : '';
  const texts: Record<EngineId, string> = {
    materials: `${pair ? `**${pair}** מגדירים יחד את ההיגיון החומרי. ` : ''}${mat ? `**${mat}** כאן הוא עמדה: ` : ''}כל חומר נושא זיכרון, עמידות ודעיכה. בלוח הזה הפרויקט מפסיק להיות מופשט: הוא נוגע, מחמם ומשאיר עקבות.`,
    colors: `הצבע כאן הוא **מבנה, לא קישוט**. הפלטה משוחחת עם האור הטבעי ומשתנה עם שעות היום, עם העונות ועם הנוכחות האנושית. צבע שמשרת אדריכלות לא צועק, הוא מאפשר.`,
    mood: `האווירה היא **תנאי מוקדם לתכנון**, לא תוצאה שלו. הדפים האלה לא מסבירים את הפרויקט. הם מרגישים אותו לפני שהוא קיים.`,
    living: `הסלון הוא **הפוליטיקה הפנימית של הבית**${pair ? `, ובו ${pair} נפגשים עם חיי היומיום` : ''}. השאלה: מה אנשים עושים כשהם יחד? התשובה קובעת כל קיר, כל פינה וכל מרחק בין ספה לחלון.`,
    kitchen: `המטבח **מסרב להיות שירות**. אם הסלון הוא הפנים הציבוריים של הבית, כאן היומיום חשוף, והתפקוד מוצג בכבוד.`,
    bedroom: `חדר השינה שואל: **כמה אור, כמה ריק, כמה גוף**. ${mat ? `${mat} כאן הוא טמפרטורה, לא חומר. ` : ''}מה שצריך כדי לנוח חושף ערכים.`,
    bathroom: `חדר הרחצה הוא **מבחן האמת**: כל משטח נוגע בגוף, ולכן בחירת החומר כמעט מוסרית. זה מקום שכולו פרטיות, ולכן כולו אמת.`,
    private: `החזית היא **קו דיאלוג** בין פנים לחוץ. הבית שואל, והרחוב שואל בחזרה: כמה לחשוף, כמה להגן.`,
    building: `בקנה מידה עירוני שפה פרטית הופכת ל**אמירה ציבורית**: מה חובתנו לרחוב, לשמיים, ולמי שיגיע אחרינו.`,
  };
  return lead + texts[engine];
}
