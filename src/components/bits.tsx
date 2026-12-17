import { useEffect, useRef, useState } from 'react';
import { AXES, STYLES, styleById, type EngineId } from '../data/styles';
import { tension, mix, ALL_PAIRS } from '../logic/prompt';
import { uploadImage } from '../store';

// אייקוני קו בשפה אחת: 24 על 24, עובי 1.5. האייקון על הכרטיס הוא המקרא של עצמו.
const PATHS: Record<EngineId | 'copy' | 'mic' | 'print' | 'arrow' | 'reset', string> = {
  materials: 'M12 3 21 8l-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  colors: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  mood: 'M12 4v2M5 7l1.5 1.5M19 7l-1.5 1.5M3 14h18M7 14a5 5 0 0 1 10 0M6 18h12',
  living: 'M4 12V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M3 12h18v5H3zM5 17v2M19 17v2',
  kitchen: 'M4 10h16v9H4zM4 14h16M8 10V6h8v4M10 3v3M14 3v3',
  bedroom: 'M3 18V7M3 13h18v5M21 18v-5a3 3 0 0 0-3-3h-7v3M6.5 10.5a1.5 1.5 0 1 0 0-.01',
  bathroom: 'M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2ZM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2',
  private: 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6',
  building: 'M6 21V3h12v18M3 21h18M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3',
  print: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z',
  arrow: 'M19 12H5M11 6l-6 6 6 6',
  reset: 'M4 12a8 8 0 1 0 3-6.2M4 4v5h5',
};
export function Icon({ name, size = 18 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** טקסט מזוקק: ** הופך למרקר. */
export function Rich({ text }: { text: string }) {
  return <>{text.split('**').map((t, i) => (i % 2 ? <mark key={i}>{t}</mark> : <span key={i}>{t}</span>))}</>;
}


/**
 * מפת המתחים: כל 120 הצירופים במשולש אחד. הצבע הוא הגוון שנולד ממיזוג שני הסגנונות,
 * וגודל הריבוע הוא המתח ביניהם. נקודה היא פרויקט קיים. שם הסגנון על האלכסון משרת גם את השורה וגם את העמודה.
 */
export function Matrix({ a, b, counts, onPick, animate = false, labels = true }: {
  a?: string; b?: string; counts?: Record<string, number>; onPick?: (a: string, b: string) => void; animate?: boolean; labels?: boolean;
}) {
  const [hover, setHover] = useState<[number, number] | null>(null);
  const n = STYLES.length, c = 40, lab = labels ? 150 : 0;
  const W = (n - 1) * c + lab, H = n * c;
  const x = (j: number) => W - (j + 1) * c;
  const sel = a && b ? [STYLES.findIndex((s) => s.id === a), STYLES.findIndex((s) => s.id === b)].sort((p, q) => q - p) : null;
  const rank = (i: number, j: number) => ALL_PAIRS.findIndex((p) => (p.a === STYLES[j].id && p.b === STYLES[i].id) || (p.a === STYLES[i].id && p.b === STYLES[j].id));
  return (
    <svg className={'matrix' + (animate ? ' anim' : '')} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="מפת המתחים בין 16 סגנונות" onMouseLeave={() => setHover(null)}>
      {STYLES.map((S, i) => (
        <g key={S.id}>
          {STYLES.slice(0, i).map((T, j) => {
            const t = tension(S.id, T.id).score;
            const on = sel && sel[0] === i && sel[1] === j;
            const k = counts?.[[S.id, T.id].sort().join('+')] || 0;
            return (
              <g key={T.id} className="cell" style={animate ? { animationDelay: `${(119 - rank(i, j)) * 22}ms` } : undefined}
                onMouseEnter={() => setHover([i, j])} onClick={() => onPick?.(T.id, S.id)}>
                <rect className="hit" x={x(j)} y={i * c} width={c} height={c} fill={on ? '#17191C' : 'transparent'} />
                {(() => { const side = 10 + (t / 100) * 34, o = (c - side) / 2; return <rect className="sq" x={x(j) + o} y={i * c + o} width={side} height={side} fill={mix(S.id, T.id)} />; })()}
                {k > 0 && <circle cx={x(j) + c / 2} cy={i * c + c / 2} r="4.5" fill="#fff" stroke="#17191C" strokeWidth="2" />}
                {onPick && <title>{`${T.he} × ${S.he}: מתח ${t}`}</title>}
              </g>
            );
          })}
          <rect className="sw" x={x(i) + c - 16} y={i * c + c / 2 - 6} width="12" height="12" fill={S.color} style={animate ? { animationDelay: `${i * 60}ms` } : undefined} />
          {labels && (
            <text x={x(i) + c - 22} y={i * c + c / 2 + 5} textAnchor="start" direction="rtl"
              className={'mlab' + ((hover && (hover[0] === i || hover[1] === i)) || (sel && sel.includes(i)) ? ' on' : '')}>{S.he}</text>
          )}
        </g>
      ))}
    </svg>
  );
}

/** חמישה צירים, שתי נקודות על סקאלה משותפת: איפה שני הסגנונות רחוקים. */
export function AxisBars({ a, b }: { a: string; b: string }) {
  const A = styleById(a), B = styleById(b);
  const t = tension(a, b);
  return (
    <div className="axes">
      {AXES.map((ax, i) => (
        <div key={ax.id} className={'axis' + (t.axis === i && B ? ' top' : '')}>
          <span className="axn">{ax.he}</span>
          <span className="axl">{ax.low}</span>
          <span className="axt">
            {A && B && <i className="axspan" style={{ background: mix(a, b), insetInlineStart: `${(Math.min(A.axes[i], B.axes[i]) + 2) * 25}%`, width: `${Math.abs(A.axes[i] - B.axes[i]) * 25}%` }} />}
            {A && <i className="dot a" style={{ insetInlineStart: `${(A.axes[i] + 2) * 25}%`, background: A.color }} />}
            {B && <i className="dot b" style={{ insetInlineStart: `${(B.axes[i] + 2) * 25}%`, background: B.color }} />}
          </span>
          <span className="axl">{ax.high}</span>
        </div>
      ))}
    </div>
  );
}

type Rec = { lang: string; interimResults: boolean; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; start: () => void; stop: () => void };

/** כפתור הקלטה שמתמלל לעברית לתוך השדה. */
export function Voice({ onText }: { onText: (t: string) => void }) {
  const [on, setOn] = useState(false);
  const rec = useRef<Rec | null>(null);
  const Ctor = (window as unknown as Record<string, new () => Rec>).SpeechRecognition || (window as unknown as Record<string, new () => Rec>).webkitSpeechRecognition;
  const toggle = () => {
    if (!Ctor) return;
    if (on) { rec.current?.stop(); return; }
    const r = new Ctor();
    r.lang = 'he-IL'; r.interimResults = false;
    r.onresult = (e) => onText(Array.from(e.results).map((x) => x[0].transcript).join(' '));
    r.onend = () => setOn(false);
    rec.current = r; r.start(); setOn(true);
  };
  return (
    <button type="button" className={'btn icon voice' + (on ? ' on' : '')} onClick={toggle} aria-pressed={on}
      aria-label="הקלטה ותמלול לעברית" title={Ctor ? 'הקלטה ותמלול לעברית' : 'הדפדפן הזה לא תומך בהקלטה. ב-Chrome זה עובד.'}>
      <Icon name="mic" size={16} />
    </button>
  );
}

/** אזור תמונה: גרירה, הדבקה או בחירת קובץ. נשמר בענן מיד. */
export function ImageDrop({ projectId, url, onChange, label, active, onActivate }: {
  projectId: string; url?: string; onChange: (url: string) => void; label: string; active?: boolean; onActivate?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const take = async (f?: Blob | null) => {
    if (!f || !f.type.startsWith('image/')) return;
    setBusy(true); setErr('');
    try { onChange(await uploadImage(f, projectId)); } catch { setErr('ההעלאה נכשלה. אפשר לנסות שוב.'); }
    setBusy(false);
  };
  useEffect(() => {
    if (!active) return;
    const paste = (e: ClipboardEvent) => {
      const f = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'))?.getAsFile();
      if (f) { e.preventDefault(); void take(f); }
    };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  });
  return (
    <div className={'drop' + (url ? ' has' : '') + (over ? ' over' : '') + (active ? ' active' : '')} role="button" tabIndex={0} aria-label={label}
      onClick={() => { onActivate?.(); input.current?.click(); }} onMouseEnter={onActivate} onFocus={onActivate}
      onKeyDown={(e) => { if (e.key === 'Enter') input.current?.click(); }}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files[0]); }}>
      {url ? <img src={url} alt={label} loading="lazy" /> : <span className="hint">{busy ? 'מעלה לענן' : err || (active ? 'הדבקה, גרירה או לחיצה' : 'תמונה')}</span>}
      {url && busy && <span className="hint over-img">מעלה לענן</span>}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
}

export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

/** הצבע של שני הסגנונות, והגוון שנולד מהצירוף שלהם. */
export function Blend({ a, b, big = false }: { a?: string; b?: string; big?: boolean }) {
  const A = styleById(a), B = styleById(b);
  if (!A && !B) return null;
  return (
    <span className={'blend' + (big ? ' big' : '')} role="img" aria-label={`צבע הצירוף של ${[A?.he, B?.he].filter(Boolean).join(' ו')}`}>
      {A && <i style={{ background: A.color }} title={`${A.he}: ${A.colorName}`} />}
      {A && B && A !== B && <><em>+</em><i style={{ background: B.color }} title={`${B.he}: ${B.colorName}`} /><em>=</em><i className="mx" style={{ background: mix(a, b) }} title="גוון הצירוף" /></>}
    </span>
  );
}
