import { useEffect, useRef, useState } from "react";

const shapes = ["Knot", "Orbit", "Helix"];
const { sin, cos, PI } = Math;
const tau = PI * 2;

// Each sample has the same index in every shape so that it can move continuously.
function geometry(shape: number, rings: number, strands: number) {
  const points = new Float32Array(rings * strands * 3);
  for (let i = 0; i < rings; i++) {
    const u = tau * i / rings;
    for (let j = 0; j < strands; j++) {
      const v = tau * j / strands;
      const offset = (i * strands + j) * 3;
      if (shape === 0) {
        const radius = 1.64 + .73 * cos(3 * u) + .51 * cos(v + u * 3);
        points[offset] = radius * cos(2 * u);
        points[offset + 1] = radius * sin(2 * u);
        points[offset + 2] = .98 * sin(3 * u) + .54 * sin(v + u * 3);
      } else if (shape === 1) {
        const radius = 2.08 + .48 * sin(v * 3 + u * 4);
        points[offset] = radius * cos(u) * cos(v);
        points[offset + 1] = radius * sin(u) * cos(v);
        points[offset + 2] = radius * sin(v);
      } else {
        const angle = 2 * u + (j % 2) * PI + .5 * cos(v);
        points[offset] = 1.32 * cos(angle) + .24 * sin(v);
        points[offset + 1] = (u / PI - 1) * 2.2;
        points[offset + 2] = 1.32 * sin(angle) + .34 * cos(v);
      }
    }
  }
  return points;
}

export function AuraField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shape, setShape] = useState(0);
  const [paused, setPaused] = useState(false);
  const target = useRef(0);
  const stopped = useRef(false);
  const redraw = useRef(() => {});
  useEffect(() => {
    target.current = shape;
    stopped.current = paused;
    redraw.current();
  }, [shape, paused]);

  useEffect(() => {
    const el = canvas.current!;
    if (typeof ResizeObserver === "undefined") return;
    const context = el.getContext("2d");
    if (!context) return;
    const c = context;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const rings = innerWidth < 700 ? 220 : 360;
    const strands = 64;
    const models = shapes.map((_, i) => geometry(i, rings, strands));
    const points = models[0].slice();
    const colors = ["#2364f7","#2786ff","#57bfff","#c8f4ff","#fff","#ff8156","#ffb18c","#fff0cd"];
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
      const goal = models[target.current];
      c.clearRect(0, 0, el.width, el.height);
      c.globalCompositeOperation = "lighter";
      const mix = animate ? .115 : 1;
      for (let i = 0; i < points.length; i += 3) {
        for (let k = i; k < i + 3; k++) points[k] += (goal[k] - points[k]) * mix;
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
      el.setPointerCapture(e.pointerId);
      drag = {x:e.clientX, y:e.clientY};
    }
    function move(e: PointerEvent) {
      if (!drag) return;
      angle += (e.clientX - drag.x) * .01;
      tilt += (e.clientY - drag.y) * .01;
      drag = {x:e.clientX, y:e.clientY};
      refresh();
    }
    function end() { drag = null; }
    resize.observe(el);
    watch.observe(el);
    el.addEventListener("pointerdown",start);
    el.addEventListener("pointermove",move);
    el.addEventListener("lostpointercapture",end);
    document.addEventListener("visibilitychange",refresh);
    motion.addEventListener("change",refresh);
    return () => {
      cancelAnimationFrame(frame);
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
    <canvas ref={canvas} aria-label="Abstract 3D sculpture. Drag to rotate."/>
    <div className="shape-controls" role="group" aria-label="Animation shape">
      {shapes.map((name,i) => <button key={name} aria-pressed={i===shape} onClick={()=>setShape(i)}>{name}</button>)}
      <button className="motion-control" aria-label={paused ? "Play animation" : "Pause animation"} onClick={()=>setPaused(!paused)}>{paused ? "▶" : "Ⅱ"}</button>
    </div>
  </div>;
}
