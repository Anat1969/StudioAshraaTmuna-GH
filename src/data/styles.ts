// מקור הנתונים היחיד של האפליקציה: 16 סגנונות, חמישה צירים, תגיות ותשעה מנועים.
// דירוג הצירים (2- עד 2+) הוא פרשנות של הכלי, לא עובדה. כך הוא גם מוצג בדף "מקורות".

export type Axis = { id: string; he: string; low: string; high: string; enLow: string; enHigh: string };

export const AXES: Axis[] = [
  { id: 'mass', he: 'משקל', low: 'קל', high: 'כבד', enLow: 'weightlessness', enHigh: 'monumental weight' },
  { id: 'warmth', he: 'טמפרטורה', low: 'קריר', high: 'חם', enLow: 'cool restraint', enHigh: 'sunlit warmth' },
  { id: 'line', he: 'קו', low: 'חופשי', high: 'סדור', enLow: 'free-flowing line', enHigh: 'strict geometric order' },
  { id: 'ornament', he: 'עיטור', low: 'מרוסן', high: 'עשיר', enLow: 'austere silence', enHigh: 'crafted opulence' },
  { id: 'nature', he: 'טבע', low: 'מהונדס', high: 'טבעי', enLow: 'engineered artifice', enHigh: 'living nature' },
];

export type Style = {
  id: string; he: string; line: string; en: string;
  essence: string; material: string; light: string; architect: string;
  axes: [number, number, number, number, number];
  /** צבע הסגנון, נגזר מהחומר שמזוהה איתו. פרשנות של הכלי. */
  color: string; colorName: string;
};

export const STYLES: Style[] = [
  { id: 'brutalism', he: 'ברוטליזם', line: 'בטון גולמי ומסה מונומנטלית', en: 'Brutalism',
    essence: 'raw concrete mass', material: 'board-formed concrete, raw steel', light: 'raking directional light with deep shadow',
    architect: 'Paulo Mendes da Rocha', axes: [2, -1, 2, -1, -1], color: '#8A8D90', colorName: "אפור בטון" },
  { id: 'japandi', he: "ג'פנדי", line: 'שקט יפני-סקנדינבי', en: 'Japandi',
    essence: 'meditative timber calm', material: 'white oak, washi paper panels, undyed linen', light: 'soft diffused daylight through paper screens',
    architect: 'Norm Architects', axes: [-1, 1, 1, -2, 1], color: '#CDB592', colorName: "חול של אלון ונייר" },
  { id: 'wabi-sabi', he: 'וואבי-סאבי', line: 'יופי של אי-שלמות', en: 'Wabi-Sabi',
    essence: 'deliberate imperfection', material: 'cracked lime plaster, weathered timber, hand-thrown clay', light: 'dim low light grazing uneven surfaces',
    architect: 'Axel Vervoordt', axes: [0, 1, -1, -2, 2], color: '#8C8A5E', colorName: "ירוק-אדמה של טחב וחרס" },
  { id: 'bauhaus', he: 'באוהאוס', line: 'צורה נובעת מפונקציה', en: 'Bauhaus',
    essence: 'functional geometric clarity', material: 'white render, tubular steel, primary color accents', light: 'even daylight through ribbon windows',
    architect: 'Walter Gropius', axes: [0, -1, 2, -2, -2], color: '#D63A2F', colorName: "אדום יסוד" },
  { id: 'deconstructivism', he: 'דה-קונסטרוקטיביזם', line: 'גיאומטריה שבורה', en: 'Deconstructivism',
    essence: 'fractured colliding geometry', material: 'folded titanium, angular glass, exposed steel', light: 'hard light splintering through angular apertures',
    architect: 'Zaha Hadid', axes: [1, -1, -2, 1, -2], color: '#7A6BA8', colorName: "סגול טיטניום" },
  { id: 'new-minimalism', he: 'מינימליזם חדש', line: 'ריק כגיבור', en: 'New Minimalism',
    essence: 'void as protagonist', material: 'honed pale stone, seamless plaster, concealed joinery', light: 'concealed cove light and calm daylight',
    architect: 'John Pawson', axes: [-1, -1, 2, -2, -1], color: '#D8D2C4', colorName: "אבן בהירה" },
  { id: 'scandinavian', he: 'סקנדינבי', line: 'אור צפוני וחמימות עץ', en: 'Scandinavian',
    essence: 'Nordic lightness and timber warmth', material: 'birch plywood, pale pine, wool, linen', light: 'flat northern diffused light',
    architect: 'Alvar Aalto', axes: [-1, 1, 1, -1, 1], color: '#8FB3CC', colorName: "כחול צפוני חיוור" },
  { id: 'mediterranean', he: 'ים-תיכוני', line: 'שמש, טיח ואדמה', en: 'Mediterranean',
    essence: 'sun-baked plaster and earth', material: 'lime-washed plaster, terracotta, rough local stone', light: 'harsh southern sun and deep cool shade',
    architect: 'Dimitris Pikionis', axes: [1, 2, 0, 0, 1], color: '#D0683C', colorName: "טרקוטה" },
  { id: 'industrial-loft', he: 'לופט תעשייתי', line: 'פלדה, בטון, אמת', en: 'Industrial Loft',
    essence: 'raw industrial shell', material: 'exposed brick, blackened steel, polished concrete floor', light: 'tall factory windows and a single skylight shaft',
    architect: 'converted warehouse precedent', axes: [2, -1, 1, -1, -2], color: '#3E4348', colorName: "פלדה מושחרת" },
  { id: 'organic-modern', he: 'אורגני מודרני', line: 'עקומות טבעיות', en: 'Organic Modern',
    essence: 'flowing natural curves', material: 'curved plaster, warm walnut, rounded stone', light: 'soft light sliding along curved surfaces',
    architect: 'Frank Lloyd Wright', axes: [0, 1, -2, -1, 2], color: '#9B6B4A', colorName: "חום אגוז" },
  { id: 'high-tech', he: 'היי-טק', line: 'הנדסה כאסתטיקה', en: 'High-Tech',
    essence: 'engineered structural precision', material: 'expressed steel structure, structural glazing, aluminum panels', light: 'cool transparent daylight through a glass envelope',
    architect: 'Norman Foster', axes: [-1, -2, 1, 0, -2], color: '#2F7FB8', colorName: "כחול פלדה" },
  { id: 'tropical-modern', he: 'טרופי מודרני', line: 'טבע ואקלים', en: 'Tropical Modern',
    essence: 'open pavilion dissolved in vegetation', material: 'tropical hardwood, deep overhangs, lush planting, terrazzo', light: 'dappled equatorial light through louvers',
    architect: 'Geoffrey Bawa', axes: [-1, 2, 0, 0, 2], color: '#2F8F6B', colorName: "ירוק ג'ונגל" },
  { id: 'critical-regionalism', he: 'רגיונליזם ביקורתי', line: 'מקום ואקלים', en: 'Critical Regionalism',
    essence: 'modern form rooted in local place', material: 'local stone, whitewashed walls, site-specific craft', light: 'light shaped by local climate and topography',
    architect: 'Alvaro Siza', axes: [1, 1, 1, -1, 1], color: '#C9A24B', colorName: "אוכרה של אבן מקומית" },
  { id: 'biophilic', he: 'ביופיליה', line: 'חיבור לטבע', en: 'Biophilic',
    essence: 'living material and greenery', material: 'living green walls, moss panels, river stone, bamboo', light: 'filtered green light through layered vegetation',
    architect: 'Stefano Boeri', axes: [-1, 1, -2, 0, 2], color: '#6FA84A', colorName: "ירוק עלה" },
  { id: 'art-deco', he: 'ארט דקו', line: 'פאר גיאומטרי', en: 'Art Deco',
    essence: 'geometric opulence', material: 'fluted brass, honed marble, ebonized oak, lacquer', light: 'warm concealed light gilding stepped edges',
    architect: 'William Van Alen', axes: [1, 1, 2, 2, -1], color: '#D4A017', colorName: "זהב פליז" },
  { id: 'neo-classical', he: 'ניאו-קלאסי', line: 'עמודים וסימטריה', en: 'Neoclassical',
    essence: 'columned symmetry and proportion', material: 'pale limestone, plaster mouldings, marble floor', light: 'tall axial daylight on pale stone',
    architect: 'Karl Friedrich Schinkel', axes: [2, 0, 2, 2, -1], color: '#34477A', colorName: "כחול עמוק וטקסי" },
];

export const styleById = (id?: string) => STYLES.find((s) => s.id === id);

// שמונה סינתזות שנכתבו ביד באפליקציה המקורית. הן גוברות על ההרכבה האוטומטית.
export type Synth = { token: string; light: string; material: string; tension: string; architect: string };
export const CURATED: Record<string, Synth> = {
  'brutalism+japandi': { token: 'raw concrete mass with meditative timber warmth', light: 'raking directional light, deep shadow contrast with soft diffusion', material: 'board-formed concrete, white oak, washi paper panels, raw steel', tension: 'monumental scale compressed into intimate silence', architect: 'Tadao Ando spatial sensibility' },
  'brutalism+scandinavian': { token: 'heavy raw structure softened by Nordic lightness', light: 'flat northern diffused light washing raw surfaces', material: 'exposed concrete, birch plywood, linen, pale stone', tension: 'weight meets weightlessness', architect: 'Sigurd Lewerentz materiality' },
  'bauhaus+tropical-modern': { token: 'geometric precision dissolved by organic growth', light: 'diffused equatorial light through structural louvers', material: 'primary color steel, lush indoor vegetation, terrazzo', tension: 'grid as armature, nature as infill', architect: 'Oscar Niemeyer structural poetry' },
  'biophilic+japandi': { token: 'meditative restraint woven with living material', light: 'filtered green light through layered vegetation', material: 'bamboo, moss wall panels, river stone, undyed linen', tension: 'cultivated nature within constructed silence', architect: 'Kengo Kuma material dissolution' },
  'industrial-loft+wabi-sabi': { token: 'deliberate imperfection within raw industrial shell', light: 'single skylight shaft cutting industrial volume', material: 'rusted patina steel, cracked plaster, reclaimed timber', tension: 'beauty of age inside machinery of production', architect: 'Carlo Scarpa detail reverence' },
  'high-tech+organic-modern': { token: 'engineered precision shaped by natural curves', light: 'dynamic LED integration within flowing organic forms', material: 'ETFE membrane, curved glass, living green wall systems', tension: 'machine intelligence mimicking biological growth', architect: 'Renzo Piano structural transparency' },
  'deconstructivism+mediterranean': { token: 'fractured geometry bathed in southern warmth', light: 'harsh Mediterranean sun fracturing through angular apertures', material: 'white plaster fragments, terracotta shards, cobalt accent', tension: 'ancient order violently questioned', architect: 'Frank Gehry collisional forms' },
  'art-deco+new-minimalism': { token: 'geometric opulence distilled to pure essential line', light: 'concealed cove lighting gilding structural edges', material: 'fluted brass, honed marble, ebonized oak, blackened steel', tension: 'maximum with minimum, gold in silence', architect: 'John Pawson refined austerity' },
};

export type TagGroup = 'materials' | 'palette' | 'light' | 'atmosphere';
export type Tag = { id: string; he: string; en: string; poem: string };

export const TAGS: Record<TagGroup, { he: string; why: string; options: Tag[] }> = {
  materials: { he: 'חומר', why: 'החומר הדומיננטי קובע מרקם ומגע.', options: [
    { id: 'concrete', he: 'בטון', en: 'raw board-formed concrete, visible formwork texture', poem: 'בטון שזוכר את הצורה שנולד בה' },
    { id: 'wood', he: 'עץ טבעי', en: 'warm-toned timber, visible grain, natural oil finish', poem: 'עץ שמספר את שנות גדילתו' },
    { id: 'metal', he: 'מתכת', en: 'brushed steel panels, patinated brass accents', poem: 'מתכת שמשקפת ומשנה' },
    { id: 'stone', he: 'אבן', en: 'honed limestone, rough-hewn travertine veining', poem: 'אבן שמחברת לארץ' },
    { id: 'glass', he: 'זכוכית', en: 'structural glazing, fritted glass, translucent membrane', poem: 'שקיפות שמטשטשת גבולות' },
    { id: 'mixed', he: 'מעורב', en: 'layered material palette, deliberate material transitions', poem: 'שכבות חומר שמגוללות סיפור' },
  ] },
  palette: { he: 'פלטה', why: 'הכיוון הצבעוני של האור, הרצפה והקירות.', options: [
    { id: 'warm', he: 'חמים', en: 'ochre, burnt sienna, warm grey, aged brass undertones', poem: 'מרחב שמחמם מבפנים' },
    { id: 'cool', he: 'קריר', en: 'slate, fog, pewter, cool white, shadow blue', poem: 'קרירות שמשרה צלילות' },
    { id: 'neutral', he: 'ניטרלי', en: 'raw linen, bone, natural concrete, bleached oak', poem: 'ניטרליות כקנבס לחיים' },
    { id: 'contrasted', he: 'ניגודים', en: 'deep charcoal against bright white, sharp tonal opposition', poem: 'ניגודים חדים שמחדדים את ההרגשה' },
  ] },
  light: { he: 'אור', why: 'איך האור מתנהג במרחב. הגורם החזק ביותר באווירה.', options: [
    { id: 'soft-diffused', he: 'מרוכך', en: 'even northern diffused light, no harsh shadows, volumetric softness', poem: 'באור שאינו יודע כיצד להטיל צל' },
    { id: 'dramatic-direct', he: 'דרמטי', en: 'raking directional sunlight, deep cast shadows, chiaroscuro contrast', poem: 'באור שחותך חלל כמו כוונה' },
    { id: 'natural-gentle', he: 'טבעי עדין', en: 'filtered ambient daylight, soft penumbra transitions', poem: 'באור שמגיע כמו אורח' },
  ] },
  atmosphere: { he: 'אווירה', why: 'האופי הכולל: קומפוזיציה ופרטים.', options: [
    { id: 'minimalist', he: 'מינימליסטי', en: 'strict spatial economy, void as protagonist, nothing superfluous', poem: 'שתיקה מכוונת שבה הריק מדבר' },
    { id: 'organic', he: 'אורגני', en: 'curved transitions, material warmth, absence of right angles', poem: 'עקומות חיות שמפשרות בין בית לטבע' },
    { id: 'industrial', he: 'תעשייתי', en: 'exposed structural systems, mechanical honesty, utilitarian beauty', poem: 'יושר גולמי של חומרים שלא מתנצלים' },
    { id: 'luxury', he: 'יוקרה שקטה', en: 'refined material selection, concealed craftsmanship, sensory richness', poem: 'פאר שלא צועק אלא לוחש' },
  ] },
};
export const TAG_GROUPS: TagGroup[] = ['materials', 'palette', 'light', 'atmosphere'];

export type EngineId = 'materials' | 'colors' | 'mood' | 'living' | 'kitchen' | 'bedroom' | 'bathroom' | 'private' | 'building';
export type Engine = { id: EngineId; he: string; group: 'boards' | 'rooms' | 'facade' };
export const ENGINES: Engine[] = [
  { id: 'materials', he: 'לוח חומרים', group: 'boards' },
  { id: 'colors', he: 'לוח צבעים', group: 'boards' },
  { id: 'mood', he: 'לוח אווירה', group: 'boards' },
  { id: 'living', he: 'סלון', group: 'rooms' },
  { id: 'kitchen', he: 'מטבח', group: 'rooms' },
  { id: 'bedroom', he: 'חדר שינה', group: 'rooms' },
  { id: 'bathroom', he: 'חדר רחצה', group: 'rooms' },
  { id: 'private', he: 'בית פרטי, חוץ', group: 'facade' },
  { id: 'building', he: 'בניין, חוץ', group: 'facade' },
];
export const GROUPS: Record<Engine['group'], string> = { boards: 'שפה עיצובית', rooms: 'מרחב פנים', facade: 'חזית' };

/** מקום הנחלה של כל סגנון: איפה ומתי נולד, והמקור שמגבה את זה. עובדה עם מקור, או הכללה מסומנת. */
export const ORIGIN: Record<string, { place: string; src: string; noun: string }> = {
  brutalism: { place: 'לונדון, שנות ה-50', src: 'Reyner Banham, The New Brutalism, 1966', noun: 'מסה' },
  japandi: { place: 'יפן וסקנדינביה', src: 'מונח שוק מהעשור השני של המאה ה-21, אין מקור יחיד (הכללה)', noun: 'שקט' },
  'wabi-sabi': { place: 'יפן, טקס התה ותפיסת הזן', src: 'Leonard Koren, Wabi-Sabi for Artists, Designers, Poets & Philosophers, 1994', noun: 'סדק' },
  bauhaus: { place: 'ויימר ודסאו, גרמניה, 1919', src: 'מניפסט הבאוהאוס של ולטר גרופיוס, 1919', noun: 'קו' },
  deconstructivism: { place: 'ארצות הברית, MoMA 1988', src: 'Deconstructivist Architecture, MoMA, 1988', noun: 'שבר' },
  'new-minimalism': { place: 'טסין, שוויץ, שנות ה-80', src: 'אסכולת טסין (Ticino), שנות ה-80 (הכללה)', noun: 'סף' },
  scandinavian: { place: 'המדינות הנורדיות, תערוכת סטוקהולם 1930', src: 'Stockholm Exhibition, 1930', noun: 'אור' },
  mediterranean: { place: 'אגן הים התיכון, בנייה מקומית לאורך דורות', src: 'בנייה מקומית (vernacular) לאורך דורות, ללא מקור יחיד (הכללה)', noun: 'חוף' },
  'industrial-loft': { place: 'ניו יורק, סוהו, שנות ה-60 וה-70', src: 'המרת מבני תעשייה לסטודיו ולמגורים בסוהו (הכללה)', noun: 'מחסן' },
  'organic-modern': { place: 'ארצות הברית, בית על המפל, 1935', src: 'Frank Lloyd Wright, Fallingwater, 1935', noun: 'שורש' },
  'high-tech': { place: 'לונדון ופריז, שנות ה-70', src: 'Centre Pompidou, פריז, 1977', noun: 'רשת' },
  'tropical-modern': { place: 'סרי לנקה ודרום אסיה, מאמצע המאה ה-20', src: 'עבודתו של Geoffrey Bawa בסרי לנקה', noun: 'גשם' },
  'critical-regionalism': { place: 'אירופה, שנות ה-80', src: 'Kenneth Frampton, Towards a Critical Regionalism, 1983', noun: 'מקום' },
  biophilic: { place: 'ארצות הברית, שנות ה-80', src: 'Edward O. Wilson, Biophilia, 1984', noun: 'עלה' },
  'art-deco': { place: 'פריז, 1925', src: 'Exposition Internationale des Arts Décoratifs, פריז 1925', noun: 'זוהר' },
  'neo-classical': { place: 'רומא ופריז, המאה ה-18', src: 'תנועת הניאו-קלאסיציזם, המאה ה-18 (הכללה)', noun: 'עמוד' },
};
