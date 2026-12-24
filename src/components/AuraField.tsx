import { useEffect, useRef, useState } from "react";

export function AuraField() {
  const surface = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const clock = useRef(0);

  useEffect(() => {
    const canvas = surface.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, pointer = 0, drift = 0, frame = 0, last = 0;
    let visible = true;

    function draw(c: CanvasRenderingContext2D) {
      const t = clock.current;
      const dark = document.documentElement.dataset.theme === "dark";
      const small = w < 700;
      const lines = small ? 24 : 54;
      c.clearRect(0, 0, w, h);
      const ink = c.createLinearGradient(0, 0, w, 0);
      ink.addColorStop(0, dark ? "#77dfc7" : "#168876");
      ink.addColorStop(.27, dark ? "#72dbad" : "#439778");
      ink.addColorStop(.6, dark ? "#a2d278" : "#7ca963");
      ink.addColorStop(1, dark ? "#8beaca" : "#008575");
      c.strokeStyle = c.fillStyle = ink;

      // Project two twisting ribbons onto the margins of the hero.
      for (let band = 0; band < 2; band++) {
        const point = (x: number, strand: number) => {
          const u = band ? 1 - x : x;
          const wave = Math.sin(u * 9 + t * .6 + strand * 2);
          const spine = .93 - .48 * Math.exp(-u * 5) + .09 * wave;
          const twist = strand * (.08 + .12 * Math.cos(u * 12 - t * .47));
          const y = spine + twist + drift * (u - .5) * .12;
          return h * (band ? y - .14 : y);
        };
        for (let i = 0; i < lines; i++) {
          const strand = i / (lines - 1) - .5;
          c.globalAlpha = (dark ? .48 : .38) * (1 - Math.abs(strand));
          c.lineWidth = 1.35;
          c.setLineDash([1.5, 3.5]);
          c.beginPath();
          for (let x = 0; x < w + 7; x += 6) c.lineTo(x, point(x / w, strand));
          c.stroke();
          if (i % 4) continue;
          const x = (i * .127 + t * (.034 + i * .0008)) % 1;
          const pos = band ? 1 - x : x;
          const y = point(pos, strand);
          c.globalAlpha = .18;
          c.beginPath();
          c.arc(pos * w, y, 7, 0, 2 * Math.PI);
          c.fill();
          c.globalAlpha = .96;
          c.beginPath();
          c.arc(pos * w, y, 2.5, 0, 2 * Math.PI);
          c.fill();
        }
      }
      for (let i = 1; i <= (small ? 40 : 120); i++) {
        const x = (i * .618 % 1) * w + 9 * Math.sin(t * .36 + i);
        const y = (i * i * .173 % 1) * h + 14 * Math.cos(t * .43 + i);
        c.globalAlpha = .32 + .26 * Math.sin(t + i);
        c.fillRect(x, y, 2, 2);
        if (i % 7 === 0) {
          c.fillRect(x - 3, y, 8, 1);
          c.fillRect(x, y - 3, 1, 8);
        }
      }
    }
    function tick(now: number) {
      if (now - last >= 32) {
        clock.current += Math.min(now - last, 64) / 1000;
        last = now;
        drift += (pointer - drift) * .055;
        draw(ctx!);
      }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      draw(ctx!);
      if (visible && !document.hidden && !paused && !motion.matches) frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      refresh();
    });
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
    const theme = new MutationObserver(refresh);
    const move = (event: PointerEvent) => { pointer = event.clientY / innerHeight * 2 - 1; };
    resize.observe(canvas);
    observer.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", refresh);
    motion.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", refresh);
      motion.removeEventListener("change", refresh);
    };
  }, [paused]);

  const label = paused ? "Play background animation" : "Pause background animation";
  return <>
    <canvas className="aura-field" aria-hidden="true" ref={surface}/>
    <button className="aura-motion" aria-label={label} title={label} onClick={() => setPaused(!paused)}>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
        <path d={paused ? "M4 2L14 8L4 14Z" : "M3 2H6V14H3ZM10 2H13V14H10Z"}/>
      </svg>
    </button>
  </>;
}
