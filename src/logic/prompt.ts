import { AXES, CURATED, ENGINES, STYLES, TAGS, TAG_GROUPS, styleById, type EngineId, type Synth, type TagGroup } from '../data/styles';

export type Project = {
  id: string; number: number; updatedAt: number;
  name: string; styleA: string; styleB: string;
  tags: Partial<Record<TagGroup, string>>;
  inspiration: string;
  outputs: Partial<Record<EngineId, { prompt?: string; image?: string }>>;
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

export const promptOf = (engine: EngineId, p: Project) => p.outputs[engine]?.prompt || buildPrompt(engine, p);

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

/** טקסט המגזין לכל מנוע. פרשנות של הכלי, נגזרת מהבחירות. */
export function essay(engine: EngineId, p: Project): string {
  const A = styleById(p.styleA)?.he, B = styleById(p.styleB)?.he;
  const pair = A && B ? `${A} ו${B}` : A || B || 'הסגנון שנבחר';
  const mat = TAGS.materials.options.find((o) => o.id === p.tags.materials)?.he;
  const texts: Record<EngineId, string> = {
    materials: `**${pair}** מגדירים יחד את ההיגיון החומרי. ${mat ? `**${mat}** כאן הוא עמדה: ` : ''}כל חומר נושא זיכרון, עמידות ודעיכה. בלוח הזה הפרויקט מפסיק להיות מופשט.`,
    colors: `הצבע כאן הוא **מבנה, לא קישוט**. הפלטה משוחחת עם האור הטבעי ומשתנה עם שעות היום. צבע שמשרת אדריכלות לא צועק, הוא מאפשר.`,
    mood: `האווירה היא **תנאי מוקדם לתכנון**, לא תוצאה שלו. הלוח מנסה לתפוס אותה לפני שהפכה לקירות.`,
    living: `בסלון **${pair}** נפגשים עם חיי היומיום. השאלה: מה אנשים עושים כשהם יחד? התשובה קובעת כל מרחק בין ספה לחלון.`,
    kitchen: `המטבח **מסרב להיות שירות**. אם הסלון הוא הפנים הציבוריים של הבית, כאן היומיום חשוף, והתפקוד מוצג בכבוד.`,
    bedroom: `חדר השינה שואל: **כמה אור, כמה ריק, כמה גוף**. ${mat ? `${mat} כאן הוא טמפרטורה, לא חומר. ` : ''}מה שצריך כדי לנוח חושף ערכים.`,
    bathroom: `חדר הרחצה הוא **מבחן האמת**: כל משטח נוגע בגוף, ולכן בחירת החומר כמעט מוסרית.`,
    private: `החזית היא **קו דיאלוג** בין פנים לחוץ. הבית שואל, והרחוב שואל בחזרה: כמה לחשוף, כמה להגן.`,
    building: `בקנה מידה עירוני שפה פרטית הופכת ל**אמירה ציבורית**: מה חובתנו לרחוב, לשמיים, ולמי שיגיע אחרינו.`,
  };
  return texts[engine];
}
