// שמירה בענן מיד, בלי התחברות. קריאה פתוחה, כתיבה רק דרך פונקציות במסד (aps_save, aps_delete).
// העותק במכשיר רק מציג מיד, ושולח שוב מה שלא הגיע.
import { useSyncExternalStore } from 'react';
import type { Project } from './logic/prompt';

const URL_ = 'https://ktqmwpbzcnzkhjskqisy.supabase.co';
const KEY = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q';
const HEAD = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
const CACHE = 'aps_cache_v1', PENDING = 'aps_pending_v1';

export type SaveState = 'נשמר' | 'שומר' | 'ממתין לרשת' | '';
type State = { projects: Project[]; loaded: boolean; save: SaveState; error: string };

let state: State = { projects: read(CACHE, []), loaded: false, save: '', error: '' };
const subs = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };
function read<T>(k: string, d: T): T { try { return JSON.parse(localStorage.getItem(k) || '') as T; } catch { return d; } }
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* מכסה מלאה: הענן הוא המקור */ } };

type Row = { id: string; number: number; data: Omit<Project, 'id' | 'number' | 'updatedAt'>; updated_at: string };
const fromRow = (r: Row): Project => ({
  id: r.id, number: r.number, updatedAt: Date.parse(r.updated_at),
  name: r.data.name || '', styleA: r.data.styleA || '', styleB: r.data.styleB || '',
  tags: r.data.tags || {}, inspiration: r.data.inspiration || '', outputs: r.data.outputs || {},
});
const toData = (p: Project) => ({ name: p.name, styleA: p.styleA, styleB: p.styleB, tags: p.tags, inspiration: p.inspiration, outputs: p.outputs });

async function rpc<T>(fn: string, body: unknown): Promise<T> {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: HEAD, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(await r.text());
  return (r.status === 204 ? null : await r.json()) as T;
}

const pending = (): Record<string, 'save' | 'delete'> => read(PENDING, {});
const mark = (id: string, op: 'save' | 'delete' | null) => { const q = pending(); if (op) q[id] = op; else delete q[id]; write(PENDING, q); };

export async function load() {
  await flush();
  try {
    const r = await fetch(`${URL_}/rest/v1/aps_projects?select=id,number,data,updated_at&order=updated_at.desc&limit=200`, { headers: HEAD });
    if (!r.ok) throw new Error(await r.text());
    const cloud = ((await r.json()) as Row[]).map(fromRow);
    const q = pending();
    // מה שעוד לא הגיע לענן נשאר מהמכשיר, כדי שלא יידרס
    const local = state.projects.filter((p) => q[p.id] === 'save');
    const merged = [...local, ...cloud.filter((c) => !q[c.id])];
    set({ projects: merged, loaded: true, error: '' });
    write(CACHE, merged);
  } catch {
    set({ loaded: true, error: 'אין חיבור לענן כרגע. מוצג העותק שבמכשיר, והשינויים יישלחו כשהחיבור יחזור.' });
  }
}

const timers: Record<string, number> = {};
async function push(id: string) {
  const p = state.projects.find((x) => x.id === id);
  if (!p) return;
  set({ save: 'שומר' });
  try {
    await rpc<Row>('aps_save', { p_id: id, p_data: toData(p) });
    mark(id, null);
    set({ save: 'נשמר', error: '' });
  } catch { set({ save: 'ממתין לרשת' }); }
}
async function flush() {
  const q = pending();
  for (const [id, op] of Object.entries(q)) {
    try {
      if (op === 'delete') { await rpc('aps_delete', { p_id: id }); mark(id, null); }
      else await push(id);
    } catch { /* ננסה שוב בפתיחה הבאה */ }
  }
}
if (typeof window !== 'undefined') window.addEventListener('online', () => { void flush(); });

export function update(id: string, patch: Partial<Project>, immediate = false) {
  const projects = state.projects.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p));
  set({ projects, save: 'שומר' });
  write(CACHE, projects);
  mark(id, 'save');
  clearTimeout(timers[id]);
  timers[id] = window.setTimeout(() => void push(id), immediate ? 0 : 600);
}

export function create(seed: Partial<Project> = {}): Project {
  const p: Project = {
    id: crypto.randomUUID(), number: Math.max(0, ...state.projects.map((x) => x.number)) + 1, updatedAt: Date.now(),
    name: '', styleA: '', styleB: '', tags: {}, inspiration: '', outputs: {}, ...seed,
  };
  const projects = [p, ...state.projects];
  set({ projects });
  write(CACHE, projects);
  mark(p.id, 'save');
  void push(p.id);
  return p;
}

export async function remove(id: string) {
  const projects = state.projects.filter((p) => p.id !== id);
  set({ projects });
  write(CACHE, projects);
  mark(id, 'delete');
  try { await rpc('aps_delete', { p_id: id }); mark(id, null); set({ save: 'נשמר' }); } catch { set({ save: 'ממתין לרשת' }); }
}

/** מקטין את התמונה במכשיר (עד 1600 פיקסלים, JPEG) ומעלה לדלי הציבורי. מחזיר כתובת. */
export async function uploadImage(file: Blob, projectId: string): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height);
  const blob: Blob = await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('image'))), 'image/jpeg', 0.84));
  const path = `${projectId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const r = await fetch(`${URL_}/storage/v1/object/aps-images/${path}`, {
    method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'image/jpeg' }, body: blob,
  });
  if (!r.ok) throw new Error(await r.text());
  return `${URL_}/storage/v1/object/public/aps-images/${path}`;
}

export function useStore() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
}
