import { AXES, CURATED, STYLES } from '../data/styles';

const LEVELS = [
  { he: 'עובדה', what: 'שמות הסגנונות, ושמות האדריכלים שנקשרים בהם. לא נבדקו כאן מול מקור כתוב, ולכן הם מסומנים כהפניה ולא כציטוט.' },
  { he: 'פרשנות', what: 'צבע כל סגנון, דירוג חמשת הצירים, ציון המתח, הסינתזה של כל צירוף וטקסט המגזין. אלה הכרעות של הכלי, ואפשר לחלוק עליהן.' },
  { he: 'השערה', what: 'שצירוף מתוח נותן תמונות מעניינות יותר. זה לא נמדד. המפה מאפשרת לבדוק את זה פרויקט אחר פרויקט.' },
  { he: 'דמיון', what: 'כל התמונות. הן תוצר של מנוע תמונות, ולא תיעוד של מקום קיים.' },
];

export default function Sources() {
  return (
    <div className="sources">
      <header className="head">
        <h1>המתח הוא <mark>מרחק בין שני סגנונות</mark>, בחמישה צירים.</h1>
        <p className="sub">כל סגנון מדורג מ-2- עד 2+ בכל ציר. המתח הוא המרחק בין שני הדירוגים, מנורמל ל-0 עד 100. המגבלה: הדירוג הוא פרשנות, לא מדידה.</p>
      </header>
      <section className="table">
        <div className="trow th"><span>סגנון</span>{AXES.map((a) => <span key={a.id}><b>{a.he}</b><small>{a.low} · {a.high}</small></span>)}<span>אדריכל להפניה</span></div>
        {STYLES.map((s) => (
          <div className="trow" key={s.id}>
            <span className="sname"><i style={{ background: s.color }} /><b>{s.he}</b><small>{s.colorName} · {s.line}</small></span>
            {s.axes.map((v, i) => <span key={i} className="scale" aria-label={`${AXES[i].he}: ${v}`}>{[-2, -1, 0, 1, 2].map((k) => <i key={k} className={k === v ? 'on' : ''} />)}</span>)}
            <span dir="ltr" className="arch">{s.architect}</span>
          </div>
        ))}
      </section>
      <aside className="levels">
        <h2>ארבע רמות ידע</h2>
        {LEVELS.map((l) => <p key={l.he}><span className="lvl dark">{l.he}</span>{l.what}</p>)}
        <h2>מאיפה הכול בא</h2>
        <p>מאגר הלשון של הפרומפטים, 16 הסגנונות, התגיות ו-{Object.keys(CURATED).length} הסינתזות שנכתבו ביד הגיעו מהגרסה הקודמת של האפליקציה, שנבנתה ב-Base44.</p>
        <p>צבע הסגנון נגזר מהחומר שמזוהה איתו, וגוון הצירוף הוא מיזוג שווה של שני הצבעים.</p>
        <p>בגרסה הזו נוספו: צבע לכל סגנון, דירוג הצירים, ציון המתח, סינתזה מחושבת ל-112 הצירופים הנותרים, מפת המתחים, ושמירה בענן בלי התחברות.</p>
        <p>הפרומפטים בשתי שפות. האנגלית היא המקור, והעברית היא תרגום של הכלי, שדה מול שדה. שמות מצלמות, עדשות ואדריכלים נשארים באותיות לטיניות.</p>
      </aside>
    </div>
  );
}
