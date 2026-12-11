"use client";

import { useEffect, useRef } from "react";
import { cinemaTimeline } from "./cinema-timeline";
import { motionPreference, subscribeMotion, useStudioMotion } from "./motion-preference";

/** One active scene, one scheduled paint. Content is visible before hydration. */
export function useSceneProgress(cinematic = false) {
  const intensity = useStudioMotion();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const scene = ref.current;
    if (!scene) return;
    let frame = 0;
    let fitFrame = 0;
    let active = false;
    let reduced = false;
    const paint = () => {
      frame = 0;
      const rect = scene.getBoundingClientRect();
      const viewport = document.documentElement.clientHeight;
      const travel = Math.max(1, rect.height - viewport);
      const progress = Math.max(0, Math.min(1, -rect.top / travel));
      scene.style.setProperty("--scene-progress", String(progress));
      if (cinematic) {
        const pinned = matchMedia("(min-width: 900px) and (min-height: 760px)").matches && scene.dataset.textOverflow !== "true" && !scene.classList.contains("cinema-no-cover");
        const localProgress = pinned
          ? progress
          : Math.max(0, Math.min(1, (viewport - rect.top) / (viewport + rect.height)));
        const timeline = cinemaTimeline(localProgress, reduced ? "none" : intensity);
        for (const [channel, value] of Object.entries(timeline)) {
          scene.style.setProperty(`--cinema-${channel}`, String(value));
        }
      }
      const revealed = String(progress >= .5);
      if (scene.dataset.revealed !== revealed) scene.dataset.revealed = revealed;
      scene.style.setProperty("--arrival", String(Math.max(0, Math.min(1, (viewport - rect.top) / viewport))));
    };
    const request = () => { if (active && !frame && !reduced) frame = requestAnimationFrame(paint); };
    const preference = () => {
      reduced = intensity === "none" || motionPreference() !== "full";
      scene.dataset.motion = reduced ? "reduced" : "ready";
      paint();
    };
    const observer = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; request(); }, {rootMargin:"100px"});
    observer.observe(scene);
    const resize = new ResizeObserver(request);
    resize.observe(scene);
    const stage = scene.firstElementChild;
    const checkFit = () => {
      fitFrame = 0;
      if (stage) {
        const tall = String(stage.scrollHeight > innerHeight - 24);
        if (scene.dataset.tall !== tall) scene.dataset.tall = tall;
      }
      const title = scene.querySelector<HTMLElement>(".lens-title, .cinema-copy");
      const navigation = scene.querySelector<HTMLElement>(".lens-navigation, .cinema-navigation");
      if (title && navigation) {
        // Normal short desktop windows must retain the lens. The former 55%
        // budget incorrectly counted side-by-side content as a vertical stack.
        const enlargedText = parseFloat(getComputedStyle(document.documentElement).fontSize) > 24;
        const constrained = !cinematic || matchMedia("(min-width: 900px) and (min-height: 760px)").matches;
        const overflow = String(enlargedText || (constrained && (title.scrollHeight > Math.max(220, innerHeight * .5) || navigation.scrollHeight > 112)));
        if (scene.dataset.textOverflow !== overflow) scene.dataset.textOverflow = overflow;
      }
      request();
    };
    const requestFit = () => { if (!fitFrame) fitFrame = requestAnimationFrame(checkFit); };
    const fit = new ResizeObserver(requestFit);
    if (stage) fit.observe(stage);
    const title = scene.querySelector(".lens-title, .cinema-copy");
    if (title) fit.observe(title);
    const navigation = scene.querySelector(".lens-navigation, .cinema-navigation");
    if (navigation) fit.observe(navigation);
    addEventListener("scroll", request, {passive:true});
    addEventListener("resize", requestFit);
    const unsubscribe = subscribeMotion(preference);
    preference();
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(fitFrame);
      observer.disconnect(); resize.disconnect(); fit.disconnect();
      removeEventListener("scroll", request); removeEventListener("resize", requestFit);
      unsubscribe();
      delete scene.dataset.motion;
    };
  }, [cinematic, intensity]);
  return ref;
}
