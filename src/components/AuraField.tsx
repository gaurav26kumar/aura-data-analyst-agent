import { useEffect, useRef, useState } from "react";

import { WorkspaceIcon } from "./WorkspaceIcon";
const { sin, cos, PI } = Math;
const tau = PI * 2;

function orbit(rings: number, strands: number) {
  const points = new Float32Array(rings * strands * 3);
  for (let i = 0; i < rings; i++) {
    const u = tau * i / rings;
    for (let j = 0; j < strands; j++) {
      const v = tau * j / strands;
      const offset = (i * strands + j) * 3;
      const radius = 2.08 + .48 * sin(v * 3 + u * 4);
      points[offset] = radius * cos(u) * cos(v);
      points[offset + 1] = radius * sin(u) * cos(v);
      points[offset + 2] = radius * sin(v);
    }
  }
  return points;
}

export function AuraField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const stopped = useRef(false);
  const redraw = useRef(() => {});
  useEffect(() => {
    stopped.current = paused;
    redraw.current();
  }, [paused]);

  useEffect(() => {
    const el = canvas.current!;
    if (typeof ResizeObserver === "undefined") return;
    const context = el.getContext("2d");
    if (!context) return;
    const c = context;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const rings = innerWidth < 700 ? 220 : 360;
    const strands = 64;
    const points = orbit(rings, strands);
    const daylight = ["#1742ce","#1b5be8","#00769f","#08288b","#123076","#f06229","#df5420","#9c3416"];
    const night = ["#2364f7","#2786ff","#57bfff","#c8f4ff","#fff","#ff8156","#ffb18c","#fff0cd"];
    let angle = -.22, tilt = .36, time = 0, last = 0, frame = 0, visible = true;
    let drag: {x:number;y:number} | null = null;
    function draw(now: number) {
      const animate = visible && !document.hidden && !motion.matches && !stopped.current;
      if (animate) frame = requestAnimationFrame(draw);
      if (animate && last && now - last < 32) return;
      const step = last ? Math.min(50, now - last) : 0;
      last = now;
      if (animate && !drag) time += step / 1000;
      const a = angle + time * .16;
      const b = tilt + .25 * sin(time * .45);
      const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
      const center = el.width / 2;
      const scale = center / 3.52;
      const dark = document.documentElement.dataset.theme === "dark";
      const colors = dark ? night : daylight;
      c.clearRect(0, 0, el.width, el.height);
      c.globalCompositeOperation = dark ? "lighter" : "source-over";
      for (let i = 0; i < points.length; i += 3) {
        const x = points[i], y = points[i+1], z = points[i+2];
        const depth = y * sb + z * cb;
        const height = y * cb - z * sb;
        const lens = scale * 9 / (9 - depth);
        const px = center + (x * ca - height * sa) * lens;
        const py = center + (height * ca + x * sa) * lens;
        const j = (i / 3) % strands;
        const pulse = sin(2 * tau * i / points.length - time * 1.4 + j * .06);
        const edge = j % 12 === 0;
        const hot = j > 46 && j < 56;
        const bright = pulse > .86;
        c.fillStyle = colors[hot ? (bright ? 7 : edge ? 6 : 5) : edge ? 3 : bright ? 2 : j < 30 ? 0 : 1];
        const size = Math.max(1, lens * (edge ? .018 : .011) * (bright ? 1.35 : 1));
        c.globalAlpha = Math.min(1,Math.max(.08,.43 + depth * .18 + (edge ? .29 : 0)));
        c.fillRect(px, py, size, size);
        if (bright && edge) {
          c.globalAlpha = .065;
          c.fillRect(px-size,py-size,size*3,size*3);
        }
      }
    }
    function refresh() {
      cancelAnimationFrame(frame);
      last = 0;
      draw(performance.now());
    }
    redraw.current = refresh;
    const resize = new ResizeObserver(() => {
      el.width = el.height = Math.round(el.clientWidth * Math.min(2, devicePixelRatio));
      refresh();
    });
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
    function start(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      drag = {x:e.clientX, y:e.clientY};
    }
    function move(e: PointerEvent) {
      if (!drag || !e.isPrimary) return;
      angle += (e.clientX - drag.x) * .01;
      tilt += (e.clientY - drag.y) * .01;
      drag = {x:e.clientX, y:e.clientY};
      refresh();
    }
    function end() { drag = null; }
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});
    resize.observe(el);
    watch.observe(el);
    el.addEventListener("pointerdown",start);
    el.addEventListener("pointermove",move);
    el.addEventListener("lostpointercapture",end);
    document.addEventListener("visibilitychange",refresh);
    motion.addEventListener("change",refresh);
    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      resize.disconnect();
      watch.disconnect();
      el.removeEventListener("pointerdown",start);
      el.removeEventListener("pointermove",move);
      el.removeEventListener("lostpointercapture",end);
      document.removeEventListener("visibilitychange",refresh);
      motion.removeEventListener("change",refresh);
    };
  }, []);
  return <div className="sculpture">
    <canvas ref={canvas} aria-label="Orbit, an interactive sphere of particles" aria-describedby="orbit-tip"/>
    <div className="orbit-caption">
      <span id="orbit-tip">hold and drag for more fun and exploration</span>
      <button className="motion-control" aria-label={paused ? "Play animation" : "Pause animation"} onClick={()=>setPaused(!paused)}>
        <WorkspaceIcon name={paused ? "play" : "pause"} width={14} height={14}/>
      </button>
    </div>
  </div>;
}
