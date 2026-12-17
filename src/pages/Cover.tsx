import { useEffect, useRef } from 'react';
import { Matrix } from '../components/bits';

const CONFIG = {
  name: 'סטודיו השראה',
  subtitle: 'מסגנון לתמונה',
  kicker: ['16 סגנונות · 120 צירופים · 9 תמונות'],
  haiku: ['בטון פוגש נייר', 'בין הכבד לבין השקט', 'נולדת תמונה'],
  vision: 'שפה אדריכלית נולדת מהמתח בין שני סגנונות, לא מסגנון אחד.',
  goal: 'לבחור צירוף אחד, ולקבל תשעה פרומפטים מדויקים ומגזין של הפרויקט.',
  open: { label: 'פתיחה', href: '#/open' },
  video: null,
  share: { title: 'סטודיו השראה', text: 'בוחרים שני סגנונות אדריכליים ומקבלים תשעה פרומפטים לתמונות.' },
  credit: 'האמנות: מפת המתחים. כל משבצת היא צירוף של שני סגנונות, והגוון הוא המרחק ביניהם.',
  palette: { ink: '#17191C', paper: '#FFFFFF', accent: '#B4532A', marker: '#FFE45C' },
};

export default function Cover() {
  const ref = useRef<HTMLElement & { config: unknown }>(null);
  useEffect(() => {
    const set = () => { if (ref.current) ref.current.config = CONFIG; };
    set();
    void customElements.whenDefined('app-cover').then(set);
  }, []);
  return (
    <app-cover ref={ref as never}>
      <div slot="art" className="cover-art"><Matrix animate labels={false} /></div>
    </app-cover>
  );
}
