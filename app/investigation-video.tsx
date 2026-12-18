'use client';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';

type Box = { left: number; top: number; width: number; height: number };
export default function InvestigationVideo({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [full, setFull] = useState(false);
  const gesture = useRef<{ x: number; y: number; box: Box; mode: 'move' | 'resize' } | null>(null);
  function fit(b: Box): Box {
    const width = Math.min(Math.max(280, b.width), window.innerWidth - 16);
    const height = Math.min(Math.max(230, b.height), window.innerHeight - 16);
    return { width, height, left: Math.max(8, Math.min(b.left, window.innerWidth - width - 8)), top: Math.max(8, Math.min(b.top, window.innerHeight - height - 8)) };
  }
  useEffect(() => {
    const resize = () => setBox(b => b ? fit(b) : null);
    const fullscreen = () => { if (!document.fullscreenElement) setFull(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape' && full) { e.preventDefault(); e.stopImmediatePropagation(); setFull(false); } };
    window.addEventListener('resize', resize);
    document.addEventListener('fullscreenchange', fullscreen);
    window.addEventListener('keydown', escape, true);
    return () => { window.removeEventListener('resize', resize); document.removeEventListener('fullscreenchange', fullscreen); window.removeEventListener('keydown', escape, true); };
  }, [full]);
  async function toggleFull() {
    if (full) { if (document.fullscreenElement === panel.current) await document.exitFullscreen(); setFull(false); }
    else { setFull(true); try { await panel.current?.requestFullscreen(); } catch { /* Full-window layout is the fallback on unsupported devices. */ } }
  }
  function start(e: PointerEvent<HTMLButtonElement>, mode: 'move' | 'resize') {
    if (full || !panel.current) return;
    const r = panel.current.getBoundingClientRect();
    gesture.current = { x: e.clientX, y: e.clientY, mode, box: { left: r.left, top: r.top, width: r.width, height: r.height } };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current; if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    setBox(fit(g.mode === 'move' ? { ...g.box, left: g.box.left + dx, top: g.box.top + dy } : { ...g.box, width: g.box.width + dx, height: g.box.height + dy }));
  }
  function scale(delta: number) {
    if (!panel.current) return;
    const r = panel.current.getBoundingClientRect();
    setBox(fit({ left: r.left - delta, top: r.top - delta * .6, width: r.width + delta, height: r.height + delta * .6 }));
  }
  const dragProps = { onPointerMove: move, onPointerUp: () => { gesture.current = null; }, onPointerCancel: () => { gesture.current = null; } };
  return <aside ref={panel} className={`investigation-video${full ? ' is-fullscreen' : ''}`} style={!full && box ? box : undefined} aria-label="Vidéo de l’enquête">
    <div className="investigation-video-toolbar"><button type="button" className="video-drag" aria-label="Déplacer la vidéo avec la souris ou les flèches" disabled={full} onPointerDown={e => start(e, 'move')} {...dragProps} onKeyDown={e => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key) || !panel.current) return;
      e.preventDefault(); const r = panel.current.getBoundingClientRect(); setBox(fit({ left: r.left + (e.key === 'ArrowRight' ? 24 : e.key === 'ArrowLeft' ? -24 : 0), top: r.top + (e.key === 'ArrowDown' ? 24 : e.key === 'ArrowUp' ? -24 : 0), width: r.width, height: r.height }));
    }}>⠿ Vidéo de l’enquête</button>
      <button type="button" onClick={toggleFull}>{full ? 'Quitter le plein écran' : 'Plein écran'}</button>
      <button type="button" className="video-close" aria-label="Fermer la vidéo" title="Fermer la vidéo" onClick={onClose}>×</button>
    </div>
    <iframe src="https://www.youtube-nocookie.com/embed/qzJoEvX6fI8" title="Vidéo support de l’enquête — Un peu de stress, ça ne fait pas de mail — Camille" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    <div className="investigation-video-tools"><a href="https://www.youtube.com/watch?v=qzJoEvX6fI8" target="_blank" rel="noreferrer">Voir sur YouTube ↗</a><button type="button" disabled={full} aria-label="Réduire la vidéo" onClick={() => scale(-80)}>−</button><button type="button" disabled={full} aria-label="Agrandir la vidéo" onClick={() => scale(80)}>+</button><button type="button" disabled={full} aria-label="Replacer la vidéo en bas à droite" onClick={() => setBox(null)}>↺</button><button type="button" className="video-resize" disabled={full} aria-label="Redimensionner la vidéo en faisant glisser" onPointerDown={e => start(e,'resize')} {...dragProps}>◢</button></div>
  </aside>;
}
