import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Scroll story below the hero, built from the 1728 x 1117 desktop designs.
 *
 * Vertical scroll drives the story:
 *  - the three scenes move horizontally (the next scene slides in from the right);
 *  - inside each scene, a typewriter turns the letters from #468462 to white;
 *  - pills, icons and planes fade in as the typewriter reaches them.
 *
 * Progress is smoothed in a requestAnimationFrame loop and written as CSS
 * variables, so no React re-render happens while scrolling.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;
const FONT_PX = 73;
const SCENE_COUNT = 3;
/** Vertical scroll distance per scene, in viewport heights. */
const SCENE_VH = 105;
/** Part of a scene span used by the typewriter. The rest slides to the next scene. */
const TYPE_END = 0.8;
const TYPE_T0 = 0.04;
const TYPE_T1 = 0.96;

const em = (px: number) => `${(px / FONT_PX).toFixed(4)}em`;

/* ---------------- Scene data ---------------- */

type Token =
  | { kind: "text"; text: string }
  | { kind: "pill"; word: string; variant: "commerce" | "swiftree" }
  | { kind: "icon" }
  | { kind: "avatars" };

type Line = Token[];

const text = (t: string): Token => ({ kind: "text", text: t });

const SCENE_DATA: { lineHeight: number; lines: Line[] }[] = [
  {
    lineHeight: 122,
    lines: [
      [text("We\u2019re building more than a way to sell.")],
      [text("We\u2019re building a better way to do")],
      [{ kind: "pill", word: "Commerce", variant: "commerce" }],
    ],
  },
  {
    lineHeight: 99,
    lines: [
      [text("Running a business takes more than")],
      [text("putting products online. It takes the right")],
      [text("tools"), { kind: "icon" }, text(", the right customers"), { kind: "avatars" }, text(", and a")],
      [text("better way to keep everything moving.")],
    ],
  },
  {
    lineHeight: 99,
    lines: [
      [{ kind: "pill", word: "Swiftree", variant: "swiftree" }, text(" brings these pieces together,")],
      [text("giving businesses and customers a")],
      [text("connected place to make commerce")],
      [text("happen.")],
    ],
  },
];

type BuiltItem =
  | { kind: "text"; chars: { ch: string; t: number }[]; f: number }
  | { kind: "pill"; word: string; variant: "commerce" | "swiftree"; t: number; f: number }
  | { kind: "icon"; t: number; f: number }
  | { kind: "avatars"; t: number; f: number };

type BuiltScene = { lineHeight: number; lines: BuiltItem[][] };

const tokenUnits = (tk: Token) => (tk.kind === "text" ? tk.text.length : tk.kind === "pill" ? 8 : 3);

const buildScene = (data: { lineHeight: number; lines: Line[] }): BuiltScene => {
  const total = data.lines.flat().reduce((n, tk) => n + tokenUnits(tk), 0);
  const toP = (u: number) => TYPE_T0 + (TYPE_T1 - TYPE_T0) * (u / total);
  const soft = Math.max(0.012, ((TYPE_T1 - TYPE_T0) / total) * 1.8);
  const appearFade = 0.035;
  let cursor = 0;

  const lines = data.lines.map((line) =>
    line.map((tk): BuiltItem => {
      if (tk.kind === "text") {
        const chars = Array.from(tk.text).map((ch, k) => ({ ch, t: toP(cursor + k) }));
        cursor += tk.text.length;
        return { kind: "text", chars, f: soft };
      }
      if (tk.kind === "pill") {
        const t = toP(cursor + 8 * 0.65);
        cursor += 8;
        return { kind: "pill", word: tk.word, variant: tk.variant, t, f: appearFade };
      }
      const t = toP(cursor + 3);
      cursor += 3;
      return tk.kind === "icon"
        ? { kind: "icon", t, f: appearFade }
        : { kind: "avatars", t, f: appearFade };
    })
  );

  return { lineHeight: data.lineHeight, lines };
};

const SCENES = SCENE_DATA.map(buildScene);

const vars = (t: number, f: number) => ({ "--t": t, "--f": f }) as CSSProperties;

/* ---------------- Token rendering ---------------- */

const renderItem = (it: BuiltItem, key: number): ReactNode => {
  if (it.kind === "text") {
    return (
      <span key={key}>
        {it.chars.map((c, i) => (
          <span key={i} className="story-letter" style={vars(c.t, it.f)}>
            {c.ch}
          </span>
        ))}
      </span>
    );
  }

  if (it.kind === "pill" && it.variant === "commerce") {
    return (
      <span
        key={key}
        className="relative inline-block"
        style={{ width: em(427), height: 0 }}
      >
        <span
          className="story-dim absolute left-[0.02em] top-[-0.7274em] whitespace-nowrap"
          style={vars(it.t, it.f)}
        >
          {it.word}
        </span>
        <span
          className="story-reveal absolute left-0 top-[-1.0014em] flex h-[1.3836em] w-[5.8493em] items-center justify-center whitespace-nowrap rounded-[0.22em] border border-[#2c9a4b] bg-[#006015] text-[#4FCA6A]"
          style={vars(it.t, it.f)}
        >
          {it.word}
        </span>
      </span>
    );
  }

  if (it.kind === "pill") {
    return (
      <span
        key={key}
        className="story-on relative inline-block"
        style={{
          ...vars(it.t, it.f),
          width: `calc(${em(276.2)} + ${em(419 - 276.2)} * var(--on))`,
          height: 0,
          marginRight: `calc(0.18em * var(--on))`,
        }}
      >
        <span
          className="story-dim absolute left-[0.02em] top-[-0.7274em] whitespace-nowrap"
          style={vars(it.t, it.f)}
        >
          {it.word}
        </span>
        <img
          src="/building/pill-swiftree.png"
          alt=""
          className="story-reveal absolute left-0 top-[-1.289em] h-[1.7123em] w-[5.7397em] max-w-none origin-left"
          style={vars(it.t, it.f)}
        />
      </span>
    );
  }

  if (it.kind === "icon") {
    return (
      <span
        key={key}
        className="story-on relative inline-block"
        style={{
          ...vars(it.t, it.f),
          width: `calc(${em(81)} * var(--on))`,
          height: 0,
          marginLeft: `calc(${em(19)} * var(--on))`,
        }}
      >
        <img
          src="/building/icon-pill.png"
          alt=""
          className="story-reveal absolute left-0 top-[-0.8225em] h-[1.0959em] w-[1.1096em] max-w-none"
          style={vars(it.t, it.f)}
        />
      </span>
    );
  }

  return (
    <span
      key={key}
      className="story-on relative inline-block"
      style={{
        ...vars(it.t, it.f),
        width: `calc(${em(191)} * var(--on))`,
        height: 0,
        marginLeft: `calc(${em(19)} * var(--on))`,
      }}
    >
      <img
        src="/building/avatars.png"
        alt=""
        className="story-reveal absolute left-0 top-[-0.8362em] h-[1.1233em] w-[2.6164em] max-w-none"
        style={vars(it.t, it.f)}
      />
    </span>
  );
};

/* ---------------- Desktop scenes ---------------- */

type DesktopRefs = {
  frontPlane: React.RefObject<HTMLImageElement>;
  risePlane: React.RefObject<HTMLImageElement>;
};

const DesktopScene = ({
  index,
  scene,
  sceneRef,
  refs,
}: {
  index: number;
  scene: BuiltScene;
  sceneRef: (el: HTMLDivElement | null) => void;
  refs: DesktopRefs;
}) => {
  return (
    <div ref={sceneRef} className="relative h-[1117px] w-[1728px] shrink-0 overflow-hidden">
      {/* Text block */}
      <div
        className="absolute left-[116px] whitespace-nowrap font-semibold text-[#468462]"
        style={{
          top: index === 0 ? 371.5 : 357,
          fontSize: FONT_PX,
          lineHeight: `${scene.lineHeight}px`,
          letterSpacing: 0,
        }}
      >
        {scene.lines.map((line, li) => (
          <div key={li} style={{ height: scene.lineHeight }}>
            {line.map((it, ii) => renderItem(it, ii))}
          </div>
        ))}
      </div>

      {/* Scene 1: front plane rises, then the plane takes off */}
      {index === 0 && (
        <>
          <img
            ref={refs.frontPlane}
            src="/building/aircraft.svg"
            alt=""
            className="absolute left-[90px] top-[660px] h-[457px] w-[1547px] max-w-none opacity-0 will-change-transform"
          />
          <img
            ref={refs.risePlane}
            src="/building/airplane-rise.svg"
            alt=""
            className="absolute left-0 top-[677px] h-[441px] w-[1728px] max-w-none opacity-0 will-change-transform"
          />
        </>
      )}

      {/* Scene 2: runway with two planes */}
      {index === 1 && (
        <img
          src="/building/runway.svg"
          alt=""
          className="absolute left-0 top-[751px] h-[367px] w-[1728px] max-w-none"
        />
      )}

      {/* Scene 3: seller with laptop and customer with megaphone */}
      {index === 2 && (
        <>
          <img
            src="/building/boxes-woman.svg"
            alt=""
            className="absolute left-[148px] top-[699px] h-[418px] w-[639px] max-w-none"
          />
          <img
            src="/building/megaphone-woman.svg"
            alt=""
            className="absolute left-[1138px] top-[795px] h-[322px] w-[451px] max-w-none"
          />
        </>
      )}
    </div>
  );
};

/* ---------------- Mobile scenes ---------------- */

const MobileScene = ({
  index,
  scene,
  sceneRef,
}: {
  index: number;
  scene: BuiltScene;
  sceneRef: (el: HTMLDivElement | null) => void;
}) => {
  return (
    <div
      ref={sceneRef}
      className="relative flex min-h-[100svh] flex-col overflow-x-hidden overflow-y-hidden px-5 pt-24 sm:px-8"
    >
      <div
        className="relative z-10 font-semibold tracking-[-0.01em] text-[#468462]"
        style={{ fontSize: "clamp(30px, 7.2vw, 48px)", lineHeight: 1.26 }}
      >
        {scene.lines.map((line, li) => (
          <div key={li}>
            {line.map((it, ii) => renderItem(it, ii))}
          </div>
        ))}
      </div>

      {index === 0 && (
        <div className="relative mt-auto aspect-[1547/457] w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8">
          <img
            src="/building/aircraft.svg"
            alt=""
            className="story-dim absolute bottom-0 left-0 w-full max-w-none"
            style={vars(0.74, 0.12)}
          />
          <img
            src="/building/airplane-rise.svg"
            alt=""
            className="story-reveal absolute bottom-0 left-0 w-full max-w-none"
            style={vars(0.78, 0.18)}
          />
        </div>
      )}

      {index === 1 && (
        <div className="mt-auto w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8">
          <img src="/building/runway.svg" alt="" className="block w-full max-w-none" />
        </div>
      )}

      {index === 2 && (
        <div className="mt-auto flex w-[calc(100%+1.25rem)] -mx-5 items-end justify-between sm:w-[calc(100%+4rem)] sm:-mx-8">
          <img src="/building/boxes-woman.svg" alt="" className="w-[56%] max-w-none" />
          <img
            src="/building/megaphone-woman.svg"
            alt=""
            className="mb-[9%] w-[38%] max-w-none"
          />
        </div>
      )}
    </div>
  );
};

/* ---------------- Section ---------------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);

const StorySection = () => {
  const outerRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frontPlaneRef = useRef<HTMLImageElement>(null);
  const risePlaneRef = useRef<HTMLImageElement>(null);
  const [scale, setScale] = useState(0);

  // Fit the 1728 x 1117 stage to the viewport width.
  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / DESIGN_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll progress: drives the horizontal track, the typewriter and the planes.
  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    let raf = 0;
    let current = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height - vh;
      const raw = total > 0 ? clamp01(-rect.top / total) : 0;
      current += (raw - current) * (1 - Math.exp(-dt * 9));
      if (Math.abs(raw - current) < 0.0003) current = raw;

      // Desktop: horizontal track + per-scene typewriter progress.
      if (rect.bottom > 0 && rect.top < vh) {
        let slide = 0;
        for (let i = 0; i < SCENE_COUNT; i++) {
          const s = clamp01(current * SCENE_COUNT - i);
          const typing = clamp01(s / TYPE_END);
          const sceneEl = sceneRefs.current[i];
          if (sceneEl) sceneEl.style.setProperty("--sp", typing.toFixed(4));
          if (i < SCENE_COUNT - 1) slide += ease(clamp01((s - TYPE_END) / (1 - TYPE_END)));
          if (i === 0) {
            const front = frontPlaneRef.current;
            const rise = risePlaneRef.current;
            if (front) {
              const inP = ease(clamp01(typing / 0.28));
              const outP = ease(clamp01((typing - 0.74) / 0.08));
              front.style.opacity = (inP * (1 - outP)).toFixed(3);
              front.style.transform = `translate3d(0, ${((1 - inP) * 140).toFixed(1)}px, 0)`;
            }
            if (rise) {
              const p = ease(clamp01((typing - 0.8) / 0.2));
              rise.style.opacity = p.toFixed(3);
              rise.style.transform = `translate3d(${((1 - p) * -180).toFixed(1)}px, ${((1 - p) * 180).toFixed(1)}px, 0)`;
            }
          }
        }
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${(-slide * DESIGN_W).toFixed(2)}px, 0, 0)`;
        }
      }

      // Mobile: each scene has its own typewriter progress.
      for (let i = 0; i < SCENE_COUNT; i++) {
        const el = mobileRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.height === 0) continue;
        const p = clamp01((vh * 0.92 - r.top) / (r.height * 0.72));
        el.style.setProperty("--sp", p.toFixed(4));
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const refs: DesktopRefs = { frontPlane: frontPlaneRef, risePlane: risePlaneRef };

  return (
    <section data-dark-section className="relative bg-[#005124]">
      {/* Desktop: sticky stage with horizontal scenes */}
      <div
        ref={outerRef}
        className="relative hidden lg:block"
        style={{ height: `calc(100vh + ${SCENE_COUNT * SCENE_VH}vh)` }}
      >
        <div ref={stageWrapRef} className="sticky top-0 h-screen w-full overflow-hidden">
          <div
            className="absolute bottom-0 left-0"
            style={{
              width: DESIGN_W,
              height: DESIGN_H,
              transform: `scale(${scale})`,
              transformOrigin: "bottom left",
            }}
          >
            <div ref={trackRef} className="flex h-full w-full will-change-transform">
              {SCENES.map((scene, i) => (
                <DesktopScene
                  key={i}
                  index={i}
                  scene={scene}
                  sceneRef={(el) => {
                    sceneRefs.current[i] = el;
                  }}
                  refs={refs}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: the three scenes stack vertically */}
      <div className="lg:hidden">
        {SCENES.map((scene, i) => (
          <MobileScene
            key={i}
            index={i}
            scene={scene}
            sceneRef={(el) => {
              mobileRefs.current[i] = el;
            }}
          />
        ))}
      </div>
    </section>
  );
};

export default StorySection;
