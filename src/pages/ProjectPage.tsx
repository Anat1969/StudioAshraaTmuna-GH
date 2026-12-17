import { useState } from 'react';
import { ENGINES, GROUPS, STYLES, TAGS, TAG_GROUPS, styleById, type EngineId } from '../data/styles';
import { computed, overrideKey, poem, progress, promptOf, identity, tension, tensionLine, title, type Lang, type Project } from '../logic/prompt';
import { AxisBars, Blend, Icon, ImageDrop, Voice, copy } from '../components/bits';
import { update, useStore } from '../store';

export default function ProjectPage({ id }: { id?: string }) {
  const { projects, loaded } = useStore();
  const p = projects.find((x) => x.id === id);
  const [active, setActive] = useState<string>('');
  const [open, setOpen] = useState<EngineId | null>(null);
  const [copied, setCopied] = useState('');
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('aps_lang') === 'en' ? 'en' : 'he'));
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('aps_lang', l); };
  const dir = lang === 'he' ? 'rtl' : 'ltr';
  const key = overrideKey(lang);
  if (!p) return <div className="empty"><h1>{loaded ? 'הפרויקט לא נמצא' : 'טוען מהענן'}</h1>{loaded && <a className="btn primary" href="#/studio">חזרה לסטודיו</a>}</div>;

  const set = (patch: Partial<Project>, now = false) => update(p.id, patch, now);
  const setOut = (e: EngineId, patch: { prompt?: string; promptHe?: string; image?: string }) => set({ outputs: { ...p.outputs, [e]: { ...p.outputs[e], ...patch } } }, 'image' in patch);
  const flash = (k: string) => { setCopied(k); window.setTimeout(() => setCopied(''), 1400); };
  const doCopy = async (e: EngineId) => { if (await copy(promptOf(e, p, lang))) flash(e); };
  const copyAll = async () => { if (await copy(ENGINES.map((e) => `${e.he}\n${promptOf(e.id, p, lang)}`).join('\n\n'))) flash('all'); };
  const t = tension(p.styleA, p.styleB), pr = progress(p);
  const pair = [styleById(p.styleA)?.he, styleById(p.styleB)?.he].filter(Boolean).join(' × ');
  const lines = poem(p);

  return (
    <div className="project">
      <header className="head">
        <a className="back" href="#/studio" aria-label="חזרה לסטודיו"><Icon name="arrow" /></a>
        <div className="namebox">
          <input className="name" value={p.name} placeholder={title({ ...p, name: '' })} aria-label="שם הפרויקט" maxLength={80}
            onChange={(e) => set({ name: e.target.value })} />
          <Voice onText={(x) => set({ name: (p.name + ' ' + x).trim().slice(0, 80) })} />
        </div>
        {identity(p.styleA, p.styleB) && <IdentityBlock id={identity(p.styleA, p.styleB)!} />}
        <p className="sub">
          <Blend a={p.styleA} b={p.styleB} />
          {pair ? <><b>{pair}</b>{p.styleA && p.styleB && p.styleA !== p.styleB && <> · מתח <b className="num">{t.score}</b> · {tensionLine(p.styleA, p.styleB)}</>}</> : <mark>בוחרים סגנון, והפרומפטים נכתבים לבד.</mark>}
        </p>
        <div className="acts">
          <div className="lang" role="group" aria-label="שפת הפרומפטים">
            <button className={'chip' + (lang === 'he' ? ' on' : '')} aria-pressed={lang === 'he'} onClick={() => setLang('he')}>עברית</button>
            <button className={'chip' + (lang === 'en' ? ' on' : '')} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
          </div>
          <span className="count"><b className="num">{pr.images}</b>/9 תמונות</span>
          <button className="btn" onClick={copyAll}><Icon name="copy" size={16} />{copied === 'all' ? 'הועתקו תשעה' : 'העתקת כל התשעה'}</button>
          <a className="btn" href={'#/magazine/' + p.id}>למגזין</a>
        </div>
      </header>

      <aside className="inputs">
        <div className="pick">
          <label><span>סגנון ראשי</span>
            <select value={p.styleA} onChange={(e) => set({ styleA: e.target.value }, true)}><option value="">בחירה</option>{STYLES.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select>
          </label>
          <i>×</i>
          <label><span>סגנון משני</span>
            <select value={p.styleB} onChange={(e) => set({ styleB: e.target.value }, true)}><option value="">בלי</option>{STYLES.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select>
          </label>
        </div>
        <AxisBars a={p.styleA} b={p.styleB} />
        {TAG_GROUPS.map((g) => (
          <div className="tags" key={g}>
            <span className="tl" title={TAGS[g].why}>{TAGS[g].he}</span>
            <div>
              {TAGS[g].options.map((o) => (
                <button key={o.id} className={'chip' + (p.tags[g] === o.id ? ' on' : '')} aria-pressed={p.tags[g] === o.id}
                  onClick={() => set({ tags: { ...p.tags, [g]: p.tags[g] === o.id ? undefined : o.id } }, true)}>{o.he}</button>
              ))}
            </div>
          </div>
        ))}
        <div className="insp">
          <span className="tl">השראה</span>
          <ImageDrop projectId={p.id} url={p.inspiration} label="תמונת השראה" active={active === 'insp'} onActivate={() => setActive('insp')}
            onChange={(url) => set({ inspiration: url }, true)} />
          <div className="poem">
            {lines.length ? lines.map((l, i) => <p key={i}>{l}</p>) : <p className="mute">השורות של הפרויקט ייכתבו כאן מהבחירות.</p>}
            {p.inspiration && <button className="link" onClick={() => set({ inspiration: '' }, true)}>הסרת התמונה</button>}
          </div>
        </div>
      </aside>

      <section className="outputs">
        {(['boards', 'rooms', 'facade'] as const).map((g) => (
          <div className={'grp g-' + g} key={g}>
            <h2>{GROUPS[g]}</h2>
            <div className="cards">
              {ENGINES.filter((e) => e.group === g).map((e) => {
                const edited = !!p.outputs[e.id]?.[key];
                return (
                  <article className={'card' + (p.outputs[e.id]?.image ? ' done' : '')} key={e.id}>
                    <header><Icon name={e.id} /><b>{e.he}</b>{edited && <span className="lvl">נערך ביד</span>}</header>
                    <ImageDrop projectId={p.id} url={p.outputs[e.id]?.image} label={'תמונה: ' + e.he} active={active === e.id} onActivate={() => setActive(e.id)}
                      onChange={(url) => setOut(e.id, { image: url })} />
                    <button className={'ptext ' + dir} dir={dir} onClick={() => setOpen(e.id)} title="לחיצה פותחת לעריכה">{promptOf(e.id, p, lang)}</button>
                    <button className={'btn copy' + (copied === e.id ? ' ok' : '')} onClick={() => void doCopy(e.id)}><Icon name="copy" size={16} />{copied === e.id ? 'הועתק' : 'העתקה'}</button>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {open && (
        <div className="drawer" role="dialog" aria-label="עריכת פרומפט" onClick={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
          <div className="sheet">
            <header><Icon name={open} /><b>{ENGINES.find((e) => e.id === open)?.he}</b><button className="btn" onClick={() => setOpen(null)}>סגירה</button></header>
            <textarea className={dir} dir={dir} value={promptOf(open, p, lang)} aria-label="הפרומפט" maxLength={3000}
              onChange={(e) => setOut(open, { [key]: e.target.value === computed(open, p, lang) ? '' : e.target.value })} />
            <footer>
              <Voice onText={(x) => setOut(open, { [key]: (promptOf(open, p, lang) + ' ' + x).slice(0, 3000) })} />
              {p.outputs[open]?.[key] && <button className="btn" onClick={() => setOut(open, { [key]: '' })}><Icon name="reset" size={16} />חזרה לפרומפט המחושב</button>}
              {p.outputs[open]?.image && <button className="btn" onClick={() => setOut(open, { image: '' })}>הסרת התמונה</button>}
              <span className="grow" />
              <button className={'btn primary' + (copied === open ? ' ok' : '')} onClick={() => void doCopy(open)}>{copied === open ? 'הועתק' : 'העתקה'}</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

/** זהות הצירוף: מקום המפגש, התפיסה החדשה והמקור. */
function IdentityBlock({ id }: { id: NonNullable<ReturnType<typeof identity>> }) {
  return (
    <div className="identity">
      <p><b>{id.name}</b> · זהות הצירוף · {id.place}</p>
      <p>{id.world}</p>
      <p>{id.meaning}</p>
      <p className="mute">מקור למקום: {id.src}</p>
    </div>
  );
}
