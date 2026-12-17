import { useEffect, useRef, useState } from 'react';
import { load, remove, useStore } from './store';
import Cover from './pages/Cover';
import Open from './pages/Open';
import Studio from './pages/Studio';
import ProjectPage from './pages/ProjectPage';
import Magazine from './pages/Magazine';
import Sources from './pages/Sources';
import { title } from './logic/prompt';

const route = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
export const go = (path: string) => { window.location.hash = '#/' + path; };

const TABS = [
  { id: 'open', he: 'פתיחה' },
  { id: 'studio', he: 'סטודיו' },
  { id: 'magazine', he: 'ספרייה' },
  { id: 'sources', he: 'מקורות' },
];

type Menu = HTMLElement & { items: { label: string; onSelect: () => void }[]; status: string };

export default function App() {
  const [r, setR] = useState(route());
  const st = useStore();
  const menu = useRef<Menu>(null);
  useEffect(() => {
    const f = () => { setR(route()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    void load();
    return () => window.removeEventListener('hashchange', f);
  }, []);

  const page = r[0] || 'cover';
  const current = page === 'p' || (page === 'magazine' && r[1]) ? st.projects.find((p) => p.id === r[1]) : undefined;
  const tab = page === 'p' ? 'studio' : page;

  // כל פעולות העריכה והמערכת נמצאות בתוך כפתור הלוגו, לא בסרגל.
  useEffect(() => {
    const m = menu.current;
    if (!m) return;
    const items = [{ label: 'פרויקט חדש', onSelect: () => go('studio') }];
    if (current) {
      items.push({ label: 'מגזין הפרויקט', onSelect: () => go('magazine/' + current.id) });
      items.push({ label: `מחיקת "${title(current)}"`, onSelect: () => { if (window.confirm(`למחוק את "${title(current)}"? אפשר לשחזר מהענן.`)) { void remove(current.id); go('studio'); } } });
    }
    try { m.items = items; m.status = st.save; } catch { /* הרכיב עוד לא נטען */ }
  });

  return (
    <>
      <header className="bar">
        <a className="brand" href="#/" aria-label="סטודיו השראה, לכריכה">
          <svg viewBox="0 0 64 64" width="22" height="22" aria-hidden="true"><g fill="#B4532A"><rect x="6" y="6" width="16" height="16" opacity=".35" /><rect x="24" y="6" width="16" height="16" opacity=".6" /><rect x="42" y="6" width="16" height="16" /><rect x="24" y="24" width="16" height="16" opacity=".35" /><rect x="42" y="24" width="16" height="16" opacity=".6" /><rect x="42" y="42" width="16" height="16" opacity=".35" /></g></svg>
          <b>סטודיו השראה</b>
        </a>
        <nav aria-label="דפים">
          {TABS.map((t) => <a key={t.id} href={'#/' + t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined}>{t.he}</a>)}
        </nav>
        <ai-menu ref={menu as never} chat="https://claude.ai/code/session_018qeN18AYgh6dZAXnQqTjpv" />
      </header>
      {st.error && <p className="net" role="status">{st.error}</p>}
      <main className={'pg pg-' + page}>
        {page === 'cover' && <Cover />}
        {page === 'open' && <Open />}
        {page === 'studio' && <Studio />}
        {page === 'p' && <ProjectPage id={r[1]} />}
        {page === 'magazine' && <Magazine id={r[1]} />}
        {page === 'sources' && <Sources />}
      </main>
      <footer className="ver">גרסה {__SHA__}</footer>
    </>
  );
}
