"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { SHAPES, TAGLINE } from "./laaminLogoPaths";
import "./LaaminLoader.css";

type Phase = "loading" | "exiting" | "done";

/** Minimum time the intro plays, so the logo reveal always finishes. */
const MIN_MS = 4300;
const MIN_MS_REDUCED_MOTION = 2600;
/** Never keep a visitor waiting longer than this, even on a slow network. */
const MAX_MS = 6000;
/** Must match the exit transition duration in LaaminLoader.css. */
const EXIT_MS = 900;

/** Animation delay and duration, in ms. */
const at = (delay: number, time: number) =>
  ({ "--d": `${delay}ms`, "--t": `${time}ms` }) as CSSProperties;

const CYAN = "#29a3d2";

/** The symbol path holds two outlines: the tile and the hidden L inside it. */
const outlines = SHAPES.symbol.split("Z").filter(Boolean).map((d) => `${d}Z`);
const [TILE, LETTER] = outlines.sort((a, b) => b.length - a.length);

/** Right-most letters leave the symbol first, so they never cross. */
const NAME = ["j", "n", "i", "m", "a2", "a1", "lline"] as const;

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export default function LaaminLoader() {
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    const root = document.documentElement;
    const controller = new AbortController();
    let exitTimer: number | undefined;

    root.dataset.loading = "true";

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // 1. the intro has played for its minimum time
    const minTime = wait(reduced ? MIN_MS_REDUCED_MOTION : MIN_MS);

    // 2. the page and its assets have actually loaded
    const pageLoaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", () => resolve(), {
          once: true,
          signal: controller.signal,
        });
      }
    });

    // 3. fonts are ready, so the hero text doesn't jump after the loader leaves
    const fontsReady: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();

    // Whichever comes first: everything ready, or the safety limit.
    Promise.race([
      Promise.all([minTime, pageLoaded, fontsReady]),
      wait(MAX_MS),
    ]).then(() => {
      if (controller.signal.aborted) return;

      setPhase("exiting");
      // Release the hero animations as the curtain lifts.
      delete root.dataset.loading;

      exitTimer = window.setTimeout(() => setPhase("done"), EXIT_MS);
    });

    return () => {
      controller.abort();
      if (exitTimer) window.clearTimeout(exitTimer);
      delete root.dataset.loading;
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`laamin-loader${phase === "exiting" ? " is-exiting" : ""}`}
      role="status"
      aria-live="polite"
      aria-busy={phase === "loading"}
      aria-label="Loading LAAMIN"
    >
      {/* cyan sheet that trails the navy one on exit */}
      <div className="laamin-loader__trail" />
      <div className="laamin-loader__panel">
        <svg className="laamin-logo" viewBox="101 205 806 250" aria-hidden="true">
          <defs>
            {/* white keeps the tile, black cuts the L out of it */}
            <mask id="lm-cut" maskUnits="userSpaceOnUse" x="100" y="200" width="220" height="260">
              <rect x="100" y="200" width="220" height="260" fill="#fff" />
              <g clipPath="url(#lm-letter)">
                <rect className="wipe" x="110" y="220" width="190" height="220" fill="#000" style={at(750, 600)} />
              </g>
            </mask>
            <clipPath id="lm-letter">
              <path d={LETTER} />
            </clipPath>
            {/* the name is only visible to the right of the symbol */}
            <clipPath id="lm-gate">
              <rect x="297" y="190" width="640" height="218" />
            </clipPath>
            <clipPath id="lm-tag">
              <rect className="grow" x="312" y="410" width="590" height="34" style={at(2950, 700)} />
            </clipPath>
            <clipPath id="lm-logo">
              {[...Object.values(SHAPES), ...TAGLINE].map((d) => (
                <path key={d} d={d} clipRule="evenodd" />
              ))}
            </clipPath>
            <linearGradient id="lm-light">
              <stop offset="0" stopColor="#5fd3fb" stopOpacity="0" />
              <stop offset="0.5" stopColor="#5fd3fb" />
              <stop offset="1" stopColor="#5fd3fb" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. Name slides out from behind the symbol */}
          <g clipPath="url(#lm-gate)">
            {NAME.map((name, i) => (
              <path
                key={name}
                className="slide"
                d={SHAPES[name]}
                fill={name === "j" ? CYAN : "#fff"}
                fillRule="evenodd"
                style={at(1800 + i * 45, 800)}
              />
            ))}
          </g>

          {/* 2. Symbol: tile, corner cut, hidden L, folded corner */}
          <g className="symbol">
            <g className="pop">
              <rect className="blank" x="113" y="227" width="176" height="206" rx="46" fill="#fff" />
              <g mask="url(#lm-cut)">
                <path className="cut" d={TILE} fill="#fff" />
              </g>
              {/* cyan edge that leads the cut */}
              <g clipPath="url(#lm-letter)">
                <rect className="blade" x="110" y="220" width="190" height="220" fill="#5fd3fb" style={at(750, 600)} />
              </g>
              <path className="fold" d={SHAPES.fold} fill={CYAN} />
            </g>
          </g>

          {/* 3. A diamond leaves the folded corner and becomes the dot of the i */}
          {[2, 1, 0].map((n) => (
            <g key={n} className={n ? "fly-x trail" : "fly-x"} style={at(2500 + n * 60, 700)} opacity={1 - n * 0.35}>
              <g className="fly-y" style={at(2500 + n * 60, 700)}>
                <path className="spin" d={SHAPES.diamond} fill={CYAN} style={at(2500 + n * 60, 700)} />
              </g>
            </g>
          ))}
          <circle className="ring" cx="744" cy="241" r="24" style={at(3200, 600)} />

          {/* 4. Company line is uncovered by a travelling marker */}
          <g className="company" clipPath="url(#lm-tag)">
            {TAGLINE.map((d) => (
              <path key={d} d={d} fill="#fff" fillRule="evenodd" />
            ))}
          </g>
          <rect className="marker" x="312" y="413" width="4" height="28" fill={CYAN} style={at(2950, 700)} />

          {/* 5. Light passes across the finished logo */}
          <g clipPath="url(#lm-logo)">
            <rect className="light" x="0" y="200" width="140" height="260" fill="url(#lm-light)" style={at(3650, 650)} />
          </g>
        </svg>
      </div>
    </div>
  );
}