import { ALL_PAIRS, buildPromptHe, tension, tensionLine } from '../logic/prompt';
import { styleById } from '../data/styles';
import { AxisBars, Icon } from '../components/bits';

const PAGES = [
  { href: '#/', he: 'כריכה', to: 'רגש', what: 'מפת המתחים בתנועה, הייקו, חזון ומטרה.' },
  { href: '#/open', he: 'פתיחה', to: 'רוח', what: 'למה ואיך. הדף הזה.' },
  { href: '#/studio', he: 'סטודיו', to: 'שכל', what: 'בוחרים צירוף, ומקבלים תשעה פרומפטים.' },
  { href: '#/magazine', he: 'ספרייה', to: 'יצר', what: 'כל פרויקט הוא גיליון מגזין: תמונות, טקסטים וכתבה לכל תמונה.' },
  { href: '#/sources', he: 'מקורות', to: 'אמון', what: 'כלל המתח, הצירים, ומה עובדה ומה פרשנות.' },
];

export default function Open() {
  const top = ALL_PAIRS[0], low = ALL_PAIRS[ALL_PAIRS.length - 1];
  return (
    <div className="open">
      <section className="lead">
        <p className="eyebrow">למה</p>
        <h1>סגנון אחד הוא ציטוט. <mark>שני סגנונות הם עמדה.</mark></h1>
        <p className="sub">מי שכותב פרומפט מאפס לכל תמונה מקבל תשע תמונות שלא מדברות זו עם זו. כאן מחליטים פעם אחת על המתח, וכל התמונות נגזרות ממנו.</p>
        <div className="nums">
          <div><b>16</b><span>סגנונות</span></div>
          <div><b>120</b><span>צירופים, לכל אחד סינתזה משלו</span></div>
          <div><b>9</b><span>פרומפטים לפרויקט, בלי לחיצה</span></div>
          <div><b>{top.score}</b><span>המתח הגבוה: {styleById(top.a)?.he} × {styleById(top.b)?.he}</span></div>
          <div><b>{low.score}</b><span>המתח הנמוך: {styleById(low.a)?.he} × {styleById(low.b)?.he}</span></div>
        </div>
        <a className="btn primary" href="#/studio">לסטודיו</a>
        <div className="example">
          <div>
            <p className="eyebrow">דוגמה חיה</p>
            <h2>ברוטליזם × ג'פנדי, מתח <span className="num">{tension('brutalism', 'japandi').score}</span></h2>
            <AxisBars a="brutalism" b="japandi" />
            <p className="mute">{tensionLine('brutalism', 'japandi')}</p>
          </div>
          <p className="he-prompt">{buildPromptHe('living', { styleA: 'brutalism', styleB: 'japandi', tags: { materials: 'concrete', light: 'dramatic-direct' }, inspiration: '' })}</p>
        </div>
      </section>
      <section className="how">
        <p className="eyebrow">איך</p>
        <ol className="steps">
          <li><i><Icon name="colors" size={22} /></i><b>בוחרים צירוף</b><span>משבצת אחת במפת המתחים, וארבע תגיות: חומר, פלטה, אור ואווירה.</span></li>
          <li><i><Icon name="copy" size={22} /></i><b>מעתיקים פרומפט</b><span>תשעה פרומפטים מחושבים מיד: שלושה לוחות, ארבעה חדרים ושתי חזיתות.</span></li>
          <li><i><Icon name="mood" size={22} /></i><b>מחזירים תמונה</b><span>מדביקים את התוצאה בכרטיס. היא נשמרת בענן ונכנסת למגזין.</span></li>
        </ol>
        <p className="eyebrow">מפת הדפים</p>
        <ul className="map">
          {PAGES.map((p) => <li key={p.he}><a href={p.href}><b>{p.he}</b><em>{p.to}</em><span>{p.what}</span></a></li>)}
        </ul>
      </section>
    </div>
  );
}
