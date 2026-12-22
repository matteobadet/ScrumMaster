import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { buildCamp } from '../lib/sceneCamp';
import './SceneCamp.css';

// abscisse (sur 1440) qui doit rester visible quand l'ecran est etroit
const FOCUS = 1010;

export function SceneCamp({ children }: { children: ReactNode }) {
  const art = useRef<HTMLDivElement>(null);
  const { layers, css } = useMemo(buildCamp, []);

  // cadre la scene 1440x800 : bas ancre, fenetre centree sur le tableau en portrait
  useEffect(() => {
    const el = art.current;
    if (!el) return;
    const frame = () => {
      const { clientWidth: cw, clientHeight: ch } = el;
      if (!cw || !ch) return;
      const ar = cw / ch;
      let box: string;
      if (ar < 1440 / 800) {
        const w = 800 * ar;
        // ecran large : recadrage centre ; ecran etroit : on vise le tableau
        const x = ar > 1.2 ? (1440 - w) / 2 : Math.max(0, Math.min(1440 - w, FOCUS - w / 2));
        box = `${x.toFixed(1)} 0 ${w.toFixed(1)} 800`;
      } else {
        const h = 1440 / ar;
        box = `0 ${(800 - h).toFixed(1)} 1440 ${h.toFixed(1)}`;
      }
      el.querySelectorAll('svg.lp-svg').forEach((svg) => svg.setAttribute('viewBox', box));
    };
    frame();
    const observer = new ResizeObserver(frame);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sc-scene">
      {/* le decor reste en place pendant que le formulaire defile */}
      <div ref={art} className="sc-art">
        <style>{css}</style>
        {layers.map((l) => (
          <svg
            key={l.id}
            className={`lp-svg ${l.className}`}
            viewBox="0 0 1440 800"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            focusable="false"
            dangerouslySetInnerHTML={{ __html: l.svg }}
          />
        ))}
      </div>
      <div className="sc-panel">{children}</div>
    </div>
  );
}
