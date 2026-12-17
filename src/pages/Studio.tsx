import { useMemo, useState } from 'react';
import { STYLES, CURATED, styleById } from '../data/styles';
import { ALL_PAIRS, mix, pairKey, progress, synth, tension, tensionLine, title } from '../logic/prompt';
import { AxisBars, Blend, Matrix } from '../components/bits';
import { create, useStore } from '../store';
import { go } from '../App';

export default function Studio() {
  const { projects, loaded } = useStore();
  const [a, setA] = useState(ALL_PAIRS[0].a);
  const [b, setB] = useState(ALL_PAIRS[0].b);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    projects.forEach((p) => { if (p.styleA && p.styleB) { const k = pairKey(p.styleA, p.styleB); c[k] = (c[k] || 0) + 1; } });
    return c;
  }, [projects]);
  const explored = Object.keys(counts).length;
  const t = tension(a, b), s = synth(a, b);
  const A = styleById(a), B = styleById(b);
  const here = projects.filter((p) => p.styleA && p.styleB && pairKey(p.styleA, p.styleB) === pairKey(a, b));
  const top = ALL_PAIRS[0];
  const start = () => go('p/' + create({ styleA: a, styleB: b }).id);

  return (
    <div className="studio">
      <header className="head">
        <h1>
          {projects.length === 0
            ? <>120 צירופים מחכים. <mark>הראשון שלך עוד לא נבחר.</mark></>
            : <><mark>{explored} מתוך 120</mark> צירופים כבר נחקרו, ב-{projects.length} פרויקטים.</>}
        </h1>
        <p className="sub">לכל סגנון צבע משלו, וכל צירוף מוליד גוון חדש. ככל שהריבוע גדול, המתח בין השניים גבוה. המתוח ביותר: <b>{styleById(top.a)?.he} × {styleById(top.b)?.he}</b>. המתח מחושב מדירוג שהוא פרשנות של הכלי (<a href="#/sources">איך</a>).</p>
      </header>

      <section className="focus">
        <Matrix a={a} b={b} counts={counts} onPick={(x, y) => { setA(x); setB(y); }} />
        <div className="legend" aria-label="מקרא">
          <span className="sz s1" /><span className="sz s2" /><span className="sz s3" /><span>גודל: מתח</span>
          <span className="lg-mix" /><span>צבע: מיזוג שני הסגנונות</span>
          <span className="pdot" /><span>פרויקט קיים</span>
        </div>
      </section>

      <aside className="side">
        <div className="pair">
          <div className="pick">
            <label><span>סגנון ראשי</span>
              <select value={a} onChange={(e) => setA(e.target.value)}>{STYLES.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select>
            </label>
            <i>×</i>
            <label><span>סגנון משני</span>
              <select value={b} onChange={(e) => setB(e.target.value)}>{STYLES.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select>
            </label>
          </div>
          <Blend a={a} b={b} big />
          <div className="score"><b style={{ color: mix(a, b) }}>{t.score}</b><span>מתח, מתוך 100<br /><strong>{tensionLine(a, b) || 'אותו סגנון פעמיים: בלי מתח'}</strong></span></div>
          <AxisBars a={a} b={b} />
          <p className="lines"><b>{A?.he}</b>: {A?.line}, {A?.colorName}. <b>{B?.he}</b>: {B?.line}, {B?.colorName}.</p>
          {s && <p className="en" dir="ltr">{s.token}. {s.tension}.</p>}
          <p className="tagline"><span className="lvl">{CURATED[pairKey(a, b)] ? 'סינתזה שנכתבה ביד' : 'סינתזה מחושבת'}</span>{here.length > 0 && <span className="lvl dark">{here.length} פרויקטים בצירוף הזה</span>}</p>
          <button className="btn primary" onClick={start}>פרויקט חדש מהצירוף הזה</button>
        </div>

        <div className="plist">
          <h2>הפרויקטים <small>{projects.length}</small></h2>
          {!loaded && projects.length === 0 && <p className="mute">טוען מהענן</p>}
          {loaded && projects.length === 0 && <p className="mute">עוד אין פרויקטים. בחירה במשבצת ולחיצה על הכפתור פותחות את הראשון.</p>}
          <ul>
            {projects.map((p) => {
              const pr = progress(p);
              const img = Object.values(p.outputs).find((o) => o?.image)?.image || p.inspiration;
              return (
                <li key={p.id}>
                  <a href={'#/p/' + p.id} onMouseEnter={() => { if (p.styleA && p.styleB) { setA(p.styleA); setB(p.styleB); } }}>
                    <span className="thumb" style={{ boxShadow: `4px 0 0 ${mix(p.styleA, p.styleB)}` }}>{img ? <img src={img} alt="" loading="lazy" /> : <em>{p.number}</em>}</span>
                    <span className="nm"><b>{title(p)}</b><small>{[styleById(p.styleA)?.he, styleById(p.styleB)?.he].filter(Boolean).join(' × ') || (p.inspiration ? 'מתמונת השראה, בלי צירוף' : 'עוד לא נבחר צירוף')}</small></span>
                    <span className="bar9" title={`${pr.images} מתוך 9 תמונות`}><i style={{ width: `${(pr.images / 9) * 100}%` }} /><em>{pr.images}/9</em></span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
