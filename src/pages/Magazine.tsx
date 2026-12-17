import { ENGINES, GROUPS, styleById } from '../data/styles';
import { essay, identity, mix, poem, progress, tension, tensionLine, title } from '../logic/prompt';
import { Blend, Icon, Rich } from '../components/bits';
import { useStore } from '../store';

export default function Magazine({ id }: { id?: string }) {
  const { projects, loaded } = useStore();
  if (!id) {
    const withImg = projects.filter((p) => progress(p).images > 0 || p.inspiration);
    const without = projects.filter((p) => !withImg.includes(p));
    const total = projects.reduce((s, p) => s + progress(p).images, 0);
    return (
      <div className="maglist">
        <header className="head">
          <h1>{withImg.length ? <><mark>{withImg.length} גיליונות</mark> בספרייה, {total} תמונות שחזרו מהמנוע.</> : <>גיליון נולד <mark>כשהתמונה הראשונה חוזרת.</mark></>}</h1>
          <p className="sub">כל פרויקט הוא גיליון: כריכה, שפה עיצובית, מרחב פנים וחזית, עם כתבה לכל תמונה. התמונות הן דמיון של מנוע תמונות, והטקסט הוא פרשנות של הכלי.</p>
        </header>
        <ul className="issues">
          {withImg.map((p) => {
            const img = p.outputs.mood?.image || Object.values(p.outputs).find((o) => o?.image)?.image || p.inspiration;
            return (
              <li key={p.id}><a href={'#/magazine/' + p.id}>
                <span className="cv" style={{ boxShadow: `0 6px 0 ${mix(p.styleA, p.styleB)}, 0 14px 30px -16px rgba(23, 25, 28, .45)` }}>{img && <img src={img} alt="" loading="lazy" />}</span>
                <b>{title(p)}</b><small>גיליון {p.number} · {progress(p).images}/9</small>
              </a></li>
            );
          })}
        </ul>
        {loaded && projects.length === 0 && <a className="btn primary" href="#/studio">לסטודיו, לפרויקט הראשון</a>}
        {without.length > 0 && <p className="mute">עוד בלי תמונות: {without.map((p, i) => <span key={p.id}>{i > 0 && ', '}<a href={'#/p/' + p.id}>{title(p)}</a></span>)}</p>}
      </div>
    );
  }
  const p = projects.find((x) => x.id === id);
  if (!p) return <div className="empty"><h1>{loaded ? 'הגיליון לא נמצא' : 'טוען מהענן'}</h1></div>;
  const A = styleById(p.styleA), B = styleById(p.styleB);
  const t = tension(p.styleA, p.styleB);
  const hero = p.outputs.mood?.image || p.inspiration || Object.values(p.outputs).find((o) => o?.image)?.image;
  return (
    <div className="issue">
      <div className="tools noprint">
        <a className="btn" href="#/magazine"><Icon name="arrow" size={16} />כל הגיליונות</a>
        <a className="btn" href={'#/p/' + p.id}>לעריכת הפרויקט</a>
        <button className="btn primary" onClick={() => window.print()}><Icon name="print" size={16} />הדפסה או PDF</button>
      </div>
      <article className="a4 front" style={{ borderTop: `10px solid ${mix(p.styleA, p.styleB)}` }}>
        <p className="eyebrow">סטודיו השראה · גיליון {p.number}</p>
        <h1>{title(p)}</h1>
        {A && B && A !== B && <p className="kick"><Blend a={p.styleA} b={p.styleB} /> <b>{A.he} × {B.he}</b> · מתח <b className="num">{t.score}</b> · {tensionLine(p.styleA, p.styleB)}</p>}
        {identity(p.styleA, p.styleB) && <p className="identity"><b>{identity(p.styleA, p.styleB)!.name}</b> · {identity(p.styleA, p.styleB)!.meaning} <span className="mute">({identity(p.styleA, p.styleB)!.place})</span></p>}
        {hero ? <img className="hero" src={hero} alt="" /> : <div className="hero ph">התמונה הראשונה תופיע כאן</div>}
        <div className="poem">{poem(p).slice(A && B && A !== B ? 1 : 0).map((l, i) => <p key={i}>{l}</p>)}</div>
        {p.inspiration && p.inspiration !== hero && (
          <figure className="origin">
            <img src={p.inspiration} alt="תמונת ההשראה" loading="lazy" />
            <figcaption><b>תמונת ההשראה.</b> ממנה נולד הפרויקט, וכל תשע התמונות הן תשובה אליה.</figcaption>
          </figure>
        )}
      </article>
      {(['boards', 'rooms', 'facade'] as const).map((g) => (
        <article className="a4" key={g}>
          <p className="eyebrow">{GROUPS[g]}</p>
          <div className={'spread s-' + g}>
            {ENGINES.filter((e) => e.group === g).map((e) => (
              <section key={e.id}>
                {p.outputs[e.id]?.image ? <img src={p.outputs[e.id]!.image} alt={e.he} loading="lazy" /> : <div className="ph"><Icon name={e.id} size={22} /></div>}
                <h2>{e.he}</h2>
                <p><Rich text={essay(e.id, p)} /></p>
                {p.outputs[e.id]?.prompt && (
                  <details className="orig">
                    <summary>הפרומפט שנכתב לתמונה</summary>
                    <p dir="ltr">{p.outputs[e.id]!.prompt!.replace(/^\S*\/api\/images\?key=\S+\s+/, '')}</p>
                  </details>
                )}
              </section>
            ))}
          </div>
        </article>
      ))}
      <p className="colophon">התמונות: דמיון של מנוע תמונות, לפי פרומפטים שנכתבו בסטודיו השראה. הטקסט: פרשנות של הכלי, נגזרת מבחירות הפרויקט.</p>
    </div>
  );
}
