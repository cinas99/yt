import React, { useLayoutEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import gsap from "gsap";
/** One line of moving words. `at` and `until` are seconds in the film; take them from captions.ts so words land on the voice. */
export type KLine = { text: string; at: number; until: number; y: number; size: number; color?: string; from?: "up" | "pop" | "slam" };
/** Remotion draws frame by frame, so GSAP never runs on its own clock: we pause the timeline and seek it. */
export const KineticText: React.FC<{ lines: KLine[]; font: string; width: number; shade?: string }> = ({ lines, font, width, shade = "rgba(16,20,40,.55)" }) => {
  const t = useCurrentFrame() / useVideoConfig().fps, root = useRef<HTMLDivElement>(null), tl = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    if (!tl.current) {
      const T = gsap.timeline({ paused: true });
      lines.map((l) => ({ ...l, at: l.at + 1, until: l.until + 1 })).forEach((l, i) => {
        const el = root.current!.children[i], ch = el.querySelectorAll("i");
        T.set(el, { autoAlpha: 1 }, l.at);
        if (l.from === "slam") T.fromTo(el, { scale: 2.1, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.26, ease: "power4.out" }, l.at).fromTo(el, { rotation: -2.5 }, { rotation: 0, duration: 0.5, ease: "elastic.out(1,.35)" }, l.at + 0.2);
        else if (l.from === "pop") T.fromTo(ch, { scale: 0 }, { scale: 1, duration: 0.4, stagger: 0.025, ease: "back.out(2.4)" }, l.at);
        else T.fromTo(ch, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, stagger: 0.022, ease: "back.out(1.7)" }, l.at);
        T.to(el, { y: -70, opacity: 0, duration: 0.2, ease: "power2.in" }, l.until - 0.2);
      });
      tl.current = T;
    }
    tl.current.seek(t + 1, false); // the timeline starts 1 s early, so a word with a negative `at` is already on frame 1
  });
  return <div ref={root} style={{ position: "absolute", inset: 0 }}>{lines.map((l, i) => <div key={i} style={{ position: "absolute", left: 0, width, top: l.y, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: l.size, lineHeight: 1, letterSpacing: "-.02em", color: l.color ?? "#FFF4E3", visibility: "hidden", whiteSpace: "nowrap", textShadow: `0 6px 0 ${shade}` }}>{[...l.text].map((c, j) => <i key={j} style={{ display: "inline-block", fontStyle: "normal", whiteSpace: "pre" }}>{c}</i>)}</div>)}</div>;
};
