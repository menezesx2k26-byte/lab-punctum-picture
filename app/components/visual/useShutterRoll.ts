"use client";

import { useEffect, useRef, useState } from "react";
import { motionPreference, subscribeMotion, useStudioMotion } from "./motion-preference";
import { clampRoll, rollState, rollTiming, smoothRoll, tableScale } from "./shutter-roll-timeline";

export const ROLL_TARGET = { x: 46.6, y: 36, w: 6.9, r: -2 };

/** The original tabletop → photograph → phone → paper geometry, on native scroll. */
export function useShutterRoll(collections: number) {
  const root = useRef<HTMLElement>(null);
  const [stock, setStock] = useState(-1);
  const [interactive,setInteractive] = useState(false);
  const intensity = useStudioMotion();
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const get = (name: string) => el.querySelector<HTMLElement>(`[data-roll="${name}"]`)!;
    const track = get("track"), stage = get("stage"), far = get("far"), target = get("target"), targetPrint = get("target-print");
    const words = get("copy"), card = get("card"), bleed = get("bleed"), phone = get("phone"), shot = get("shot");
    const paper = get("paper"), landing = get("landing"), ejectPrint = get("eject");
    let raf = 0, active = true, reduced = false, staticLayout = false, currentStock = -2;
    let currentInteractive = false;
    let mx = 0, my = 0, easedX = 0, easedY = 0;
    const mobile = matchMedia("(max-width:767px), (pointer:coarse)");
    const desktopPointer = matchMedia("(hover:hover) and (pointer:fine)");
    const lowWindow = matchMedia("(max-height:559px)");
    const set = (node: HTMLElement, values: Partial<CSSStyleDeclaration>) => Object.assign(node.style, values);
    const frame = () => {
      raf = 0;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      const u = Math.max(W, H * 1.2) / 100;
      const sr = shot.getBoundingClientRect(), gr = stage.getBoundingClientRect();
      const nr = paper.getBoundingClientRect(), lr = landing.getBoundingClientRect();
      const light = mobile.matches;
      const s = staticLayout ? 0 : Math.max(0, -track.getBoundingClientRect().top / H);
      const { dive, photo, fold, stock: nextStock, eject } = rollState(s, collections);
      const canInteract = !staticLayout && nextStock >= 0 && s < rollTiming(collections).ejectFrom;
      if (canInteract !== currentInteractive) { currentInteractive = canInteract; setInteractive(canInteract); }
      el.style.setProperty("--roll-fold", String(fold));
      el.style.setProperty("--roll-eject", String(eject));
      el.dataset.phase = staticLayout ? "static" : eject > 0 ? "paper" : fold >= .99 ? "collections" : fold > 0 ? "fold" : photo > 0 ? "photograph" : dive > 0 ? "dive" : "table";
      el.dataset.screens = s.toFixed(3);
      el.dataset.motion = reduced ? "reduced" : "ready";
      const cx = ROLL_TARGET.x / 100 * W, cy = ROLL_TARGET.y / 100 * H;
      const scale = tableScale(dive, Math.max(1.2, H * 1.25 / (ROLL_TARGET.w * u * .88)));
      const px = cx + (W / 2 - cx) * dive, py = cy + (H / 2 - cy) * dive;
      const roll = 13 * Math.sin(Math.PI * Math.min(1, dive * 1.15));
      // Once the central print fills the screen, stop painting the enlarged tabletop.
      set(far, { visibility: light && dive >= .82 ? "hidden" : "visible", transform: `translate(${px}px,${py}px) rotate(${roll}deg) scale(${scale}) translate(${-cx}px,${-cy}px)`, filter: !light && dive > .02 ? `blur(${Math.min(1, dive * 1.6) * 3.2}px)` : "none" });
      set(target, { transform: `translate(-50%,-50%) translate(${px-cx}px,${py-cy}px) scale(${scale})`, visibility: dive >= .93 ? "hidden" : "visible" });
      set(targetPrint, { transform: `rotate(${roll}deg) rotateX(${24 * Math.pow(1 - dive, .6)}deg) rotate(${ROLL_TARGET.r * (1 - dive)}deg)` });
      const disappear = clampRoll(dive * 2.4);
      set(words, { transform: `translate(${-disappear * 22}vw,${disappear * 26}svh) scale(${1 + disappear * .6})`, opacity: String(1 - clampRoll(dive * 2.8)), filter: light ? "none" : `blur(${disappear * 10}px)` });
      set(card, { opacity: String(1 - clampRoll(dive * 3)), transform: `translateY(${clampRoll(dive * 3) * 40}px)`, visibility: dive > .34 ? "hidden" : "visible" });
      const hand = clampRoll((fold - .9) / .1);
      const slotWidth = ROLL_TARGET.w * u * scale, angle = roll + ROLL_TARGET.r * (1 - dive);
      const off = slotWidth * .065, rad = angle * Math.PI / 180;
      const ax = px + Math.sin(rad) * off, ay = py - Math.cos(rad) * off, aw = slotWidth * .88;
      let bx = ax + (W / 2 - ax) * photo, by = ay + (H / 2 - ay) * photo;
      let bw = aw + (W - aw) * photo, bh = aw + (H - aw) * photo;
      bx += (sr.left - gr.left + sr.width / 2 - bx) * fold;
      by += (sr.top - gr.top + sr.height / 2 - by) * fold;
      bw += (sr.width - bw) * smoothRoll(fold * 1.3); bh += (sr.height - bh) * fold;
      if (dive <= .82 || hand >= 1) bleed.style.visibility = "hidden";
      else set(bleed, { visibility: "visible", opacity: String(clampRoll((dive - .82) / .1) * (1 - hand)), left: `${bx - bw / 2}px`, top: `${by - bh / 2}px`, width: `${bw}px`, height: `${bh}px`, transform: `rotate(${angle * (1 - photo) * (1 - fold)}deg)`, borderRadius: `${fold * 10}px` });
      set(phone, { opacity: staticLayout ? "1" : String(smoothRoll((fold - .45) / .55)) });
      phone.style.setProperty("--roll-shot", String(hand));
      // The final print leaves the phone and lands inside the rising paper section.
      const e = smoothRoll(eject), x0 = sr.left + sr.width / 2 - nr.left, y0 = sr.top + sr.height * .55 - nr.top;
      const x1 = lr.left + lr.width / 2 - nr.left, y1 = lr.top + lr.height / 2 - nr.top;
      const ww = sr.width * .92 + (lr.width - sr.width * .92) * e;
      if (eject === 0) ejectPrint.style.opacity = "0";
      else set(ejectPrint, { width: `${ww}px`, opacity: staticLayout ? "0" : String(clampRoll(eject * 6)), transform: `translate(${x0 + (x1 - x0) * e - ww / 2}px,${y0 + (y1 - y0) * e - ww * .62}px) rotate(${-5 * e + 4 * Math.sin(Math.PI * e)}deg)` });
      if (nextStock !== currentStock) { currentStock = nextStock; setStock(nextStock); }
      if (!reduced && desktopPointer.matches) {
        easedX += (mx - easedX) * .08; easedY += (my - easedY) * .08;
        el.querySelectorAll<HTMLElement>("[data-roll-depth]").forEach(node => {
          const depth = Number(node.dataset.rollDepth) * (1 - dive) * (intensity === "expressive" ? 1 : .5);
          node.style.translate = `${easedX * depth * 18}px ${easedY * depth * 12}px`;
        });
        if (Math.abs(mx - easedX) > .002 || Math.abs(my - easedY) > .002) ask();
      }
    };
    const ask = () => { if (active && !raf) raf = requestAnimationFrame(frame); };
    const preference = () => {
      reduced = intensity === "none" || motionPreference() !== "full";
      staticLayout = reduced || lowWindow.matches || el.dataset.longTitle === "true" || parseFloat(getComputedStyle(document.documentElement).fontSize) > 24;
      el.dataset.static = String(staticLayout);
      if (reduced) { easedX = mx = easedY = my = 0; el.querySelectorAll<HTMLElement>("[data-roll-depth]").forEach(node => node.style.translate = "none"); }
      ask();
    };
    const fitHeadline = () => {
      const title = el.querySelector<HTMLElement>(".roll-headline");
      if (!title) return;
      delete el.dataset.longTitle;
      title.style.removeProperty("font-size");
      const style = getComputedStyle(title), fontSize = parseFloat(style.fontSize);
      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;
      context.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
      const spacing = parseFloat(style.letterSpacing) || 0;
      const longest = Math.max(...Array.from(title.children).map(node => {
        const text = node.textContent || "";
        return context.measureText(text).width + Math.max(0,text.length-1) * spacing;
      }));
      const fitted = Math.min(fontSize,fontSize * words.clientWidth / .82 / Math.max(1,longest));
      if (fitted < 24) el.dataset.longTitle = "true";
      else title.style.fontSize = `${fitted}px`;
    };
    const pointer = (event: PointerEvent) => { if (!reduced && desktopPointer.matches) { mx = event.clientX / innerWidth - .5; my = event.clientY / innerHeight - .5; ask(); } };
    let lastWidth = innerWidth;
    const resize = () => {
      if (lastWidth !== innerWidth) { lastWidth = innerWidth; fitHeadline(); }
      preference();
    };
    const observer = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; if (active) { preference(); ask(); } }, { rootMargin: "150px" });
    observer.observe(el);
    const ro = new ResizeObserver(ask); ro.observe(stage);
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", resize); addEventListener("pointermove", pointer, { passive: true });
    const unsubscribe = subscribeMotion(preference);
    fitHeadline(); preference();
    let disposed = false;
    document.fonts.ready.then(() => { if (!disposed) { fitHeadline(); ask(); } });
    return () => { disposed = true; cancelAnimationFrame(raf); observer.disconnect(); ro.disconnect(); unsubscribe(); removeEventListener("scroll", ask); removeEventListener("resize", resize); removeEventListener("pointermove", pointer); };
  }, [collections, intensity]);
  return { root, stock, interactive };
}
