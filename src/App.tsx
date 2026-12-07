import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BIKE_ASPECT,
  BIKE_SHEET_URL,
  BikeConfigState,
  computeConfiguredPrice,
  CONFIG_TABS,
  ConfigTabId,
  DEFAULT_BIKE_CONFIG,
  describeBikeConfig,
  formatEgp,
  getBikeSpriteStyle,
  getWheelSpriteStyle,
  PLIKO_BIKES,
  PlikoBike,
  SWATCH_OPTIONS,
  WHEEL_OPTIONS,
} from './pliko/data';
import { PlikoCartItem, ShopOverlay } from './components/ShopOverlay';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { JournalModal } from './components/JournalModal';

// Exact Pliko easings
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const out4 = (t: number) => 1 - Math.pow(1 - t, 4);
const in2 = (t: number) => t * t * (1.25 - 0.25 * t);

function wrapIndex(i: number, len: number): number {
  return ((i % len) + len) % len;
}

function foldOffset(idx: number, pos: number, len: number): number {
  let k = idx - pos;
  while (k > len / 2) k -= len;
  while (k < -len / 2) k += len;
  return k;
}

interface LayoutMetrics {
  vw: number;
  vh: number;
  mobile: boolean;
  u: number;
  fx: number;
  fy: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  w0: number;
  w1: number;
  gap: number;
  d1: number;
  d2Step: number;
  b0: number;
  b1: number;
  pillClosed: { x: number; y: number; w: number; h: number; r: number };
  panelOpen: { x: number; y: number; w: number; h: number; rTL: number; rTR: number; rBR: number; rBL: number };
  openBike: { w: number; cx: number; bottom: number };
}

function computeLayout(vw: number, vh: number): LayoutMetrics {
  const mobile = vw < 820 || vw / Math.max(vh, 1) < 0.9;
  if (!mobile) {
    const u = Math.min(vw / 1440, vh / 956);
    const fx = (vw - 1440 * u) / 2;
    const fy = (vh - 956 * u) / 2;
    const X = (x: number) => fx + x * u;
    const Y = (y: number) => fy + y * u;

    const w0 = 394 * u;
    const w1 = 300 * u;
    const gap = 34 * u;
    const d1 = w0 / 2 + gap + w1 / 2;
    const d2Step = w1 + gap;
    const b0 = Y(575);
    const b1 = Y(556);

    const pillClosed = {
      x: vw / 2 - 126.5 * u,
      y: Y(110),
      w: 253 * u,
      h: 629 * u,
      r: 126.5 * u,
    };

    const panelOpen = {
      x: 0,
      y: 0,
      w: fx + 602 * u,
      h: vh,
      rTL: 0,
      rTR: 80 * u,
      rBR: 80 * u,
      rBL: 0,
    };

    const openBikeW = 640 * u;
    const openBike = {
      w: openBikeW,
      cx: X(87) + openBikeW / 2,
      bottom: Y(718),
    };

    return { vw, vh, mobile, u, fx, fy, X, Y, w0, w1, gap, d1, d2Step, b0, b1, pillClosed, panelOpen, openBike };
  }

  // Mobile / Tablet frame: 390 x 844
  const m = Math.min(vw / 390, vh / 844);
  const fx = (vw - 390 * m) / 2;
  const fy = 0;
  const X = (x: number) => fx + x * m;
  const Y = (y: number) => y * m;

  const w0 = 300 * m;
  const w1 = 200 * m;
  const gap = 14 * m;
  const d1 = w0 / 2 + gap + w1 / 2;
  const d2Step = w1 + gap;
  const b0 = Y(392);
  const b1 = Y(372);

  const pillClosed = {
    x: vw / 2 - 78 * m,
    y: Y(128),
    w: 156 * m,
    h: 384 * m,
    r: 78 * m,
  };

  const panelOpen = {
    x: 0,
    y: 0,
    w: vw,
    h: Y(392),
    rTL: 0,
    rTR: 0,
    rBR: 40 * m,
    rBL: 40 * m,
  };

  const openBikeW = Math.min(330 * m, vw * 0.84);
  const openBike = {
    w: openBikeW,
    cx: vw / 2,
    bottom: Y(372),
  };

  return { vw, vh, mobile, u: m, fx, fy, X, Y, w0, w1, gap, d1, d2Step, b0, b1, pillClosed, panelOpen, openBike };
}

function TabIcon({ id, size }: { id: ConfigTabId; size: number }) {
  if (id === 'wheels') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="18" r="12" />
        <circle cx="18" cy="18" r="2.5" />
        <line x1="18" y1="6" x2="18" y2="15.5" />
        <line x1="29.4" y1="14.3" x2="20.4" y2="17.2" />
        <line x1="25" y1="27.7" x2="19.5" y2="20" />
        <line x1="11" y1="27.7" x2="16.5" y2="20" />
        <line x1="6.6" y1="14.3" x2="15.6" y2="17.2" />
      </svg>
    );
  }
  if (id === 'saddle') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 16 C11 16, 15 19, 24 19 C28.5 19, 30.5 17.2, 30 15.2 C29.5 13.4, 26.5 13, 21 14 C16 14.8, 12 12.2, 8.2 12.6 C6 12.9, 5 14.6, 6 16 Z" />
        <path d="M16 18.8 L14 27" />
        <path d="M21 19 L19 25" />
      </svg>
    );
  }
  if (id === 'handlebar') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 14 C11 14, 13 17, 18 17 C23 17, 25 14, 29 14" />
        <line x1="18" y1="17" x2="18" y2="27" />
        <line x1="6" y1="14" x2="10" y2="14" strokeWidth="2.4" />
        <line x1="26" y1="14" x2="30" y2="14" strokeWidth="2.4" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 12 L29 12 L26.5 25 C26.3 26.2, 25.3 27, 24 27 L12 27 C10.7 27, 9.7 26.2, 9.5 25 L7 12 Z" />
      <line x1="13" y1="12" x2="14" y2="27" />
      <line x1="18" y1="12" x2="18" y2="27" />
      <line x1="23" y1="12" x2="22" y2="27" />
      <line x1="8.5" y1="19.5" x2="27.5" y2="19.5" />
    </svg>
  );
}

export default function App() {
  const [viewport, setViewport] = useState({ vw: window.innerWidth, vh: window.innerHeight });
  const layout = useMemo(() => computeLayout(viewport.vw, viewport.vh), [viewport.vw, viewport.vh]);

  // Active bike state (starts at index 1 = Fold One)
  const [activeIndex, setActiveIndex] = useState(1);
  const [titleModelWord, setTitleModelWord] = useState(PLIKO_BIKES[1].modelAr);
  const [isOpen, setIsOpen] = useState(false);
  const [navReady, setNavReady] = useState(false);

  // Per-bike configurator state
  const [activeTab, setActiveTab] = useState<ConfigTabId>('wheels');
  const [bikeConfigs, setBikeConfigs] = useState<Record<string, BikeConfigState>>(() => {
    const map: Record<string, BikeConfigState> = {};
    for (const b of PLIKO_BIKES) {
      map[b.id] = { ...DEFAULT_BIKE_CONFIG };
    }
    return map;
  });

  // Overlays & real EGP Cart state
  const [shopOpen, setShopOpen] = useState(false);
  const [shopInitialFilter, setShopInitialFilter] = useState<'all' | 'bikes' | 'wheels' | 'accessories'>('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [cart, setCart] = useState<PlikoCartItem[]>([]);

  const activeBike: PlikoBike = PLIKO_BIKES[activeIndex];
  const activeConfig = bikeConfigs[activeBike.id] ?? DEFAULT_BIKE_CONFIG;
  const liveConfiguredPrice = useMemo(
    () => computeConfiguredPrice(activeBike, activeConfig),
    [activeBike, activeConfig]
  );

  const bagCount = useMemo(() => cart.reduce((s, item) => s + item.quantity, 0), [cart]);

  // DOM refs for direct 60fps animation
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const pillTextRef = useRef<HTMLDivElement | null>(null);
  const openWatermarkRef = useRef<HTMLDivElement | null>(null);
  const plusClosedRef = useRef<HTMLButtonElement | null>(null);
  const titleWrapRef = useRef<HTMLDivElement | null>(null);
  const titleModelRef = useRef<HTMLSpanElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const bagBtnRef = useRef<HTMLButtonElement | null>(null);
  const backBtnRef = useRef<HTMLButtonElement | null>(null);
  const openItemsRef = useRef<(HTMLElement | null)[]>([]);
  const bikeElsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Mutable animation engine state
  const animRef = useRef({
    pos: 1, // fractional bike index
    activeIdx: 1,
    pillAlpha: 0,
    openP: 0,
    settle: 1,
    introP: 0,
    introDone: false,
    busy: false,
    isOpen: false,
    queuedDir: 0 as -1 | 0 | 1,
    dragging: false,
    dragStartX: 0,
    dragStartPos: 1,
    dragMoved: false,
    dragLastX: 0,
    dragLastT: 0,
    dragVel: 0,
    lastActivityAt: performance.now(),
    lastSwitchEndAt: performance.now(),
    wheelArmed: true,
    wheelSmoothed: 0,
    wheelLastEventAt: 0,
    wheelLastStepAt: 0,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    stillMode: new URLSearchParams(window.location.search).has('still'),
    noAuto: new URLSearchParams(window.location.search).has('noauto'),
    overlayOpen: false,
    activeTweens: new Set<() => void>(),
  });

  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  useEffect(() => {
    animRef.current.overlayOpen = shopOpen || cartOpen || journalOpen;
  }, [shopOpen, cartOpen, journalOpen]);

  // Apply CSS colour tokens for a given bike index
  const applyBikeColors = useCallback((bikeIdx: number) => {
    const b = PLIKO_BIKES[wrapIndex(bikeIdx, PLIKO_BIKES.length)];
    const root = document.documentElement.style;
    root.setProperty('--cobalt', b.panel);
    root.setProperty('--cobalt-hi', b.watermark);
    root.setProperty('--plus', b.plus);
    root.setProperty('--tint', b.tint);
    root.setProperty('--on', b.on);
    root.setProperty('--accent', b.accent);
  }, []);

  // Tween runner on rAF
  const runTween = useCallback(
    (
      durationMs: number,
      onUpdate: (t: number) => void,
      onDone?: () => void
    ): (() => void) => {
      if (animRef.current.reducedMotion || durationMs <= 0) {
        onUpdate(1);
        onDone?.();
        return () => {};
      }
      const start = performance.now();
      let cancelled = false;
      let rafId = 0;

      const cancel = () => {
        cancelled = true;
        cancelAnimationFrame(rafId);
        animRef.current.activeTweens.delete(cancel);
      };
      animRef.current.activeTweens.add(cancel);

      const step = (now: number) => {
        if (cancelled) return;
        const t = clamp01((now - start) / durationMs);
        onUpdate(t);
        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          animRef.current.activeTweens.delete(cancel);
          onDone?.();
        }
      };
      rafId = requestAnimationFrame(step);
      return cancel;
    },
    []
  );

  // Core frame renderer updating pill, bikes, title, controls directly on DOM
  const renderScene = useCallback(() => {
    const L = layoutRef.current;
    const S = animRef.current;
    const N = PLIKO_BIKES.length;

    const openP = S.openP;
    const openEased = in2(openP);
    const bikeOpenEased = inOut3(openP);

    // 1. Pill / Panel rect
    const pillEl = pillRef.current;
    const pillTextEl = pillTextRef.current;
    const plusClosedEl = plusClosedRef.current;

    const introPillT = S.introDone ? 1 : out4(clamp01((S.introP - 0.2) / 0.8));
    const introPillShift = (1 - introPillT) * 40 * L.u;

    const overshoot = (1 - S.settle) * 0.09 * L.panelOpen.w;
    const curX = lerp(L.pillClosed.x, L.panelOpen.x, openEased);
    const curY = lerp(L.pillClosed.y, L.panelOpen.y, openEased) + introPillShift;
    const curW =
      lerp(L.pillClosed.w, L.panelOpen.w, openEased) + (!L.mobile ? overshoot : 0);
    const curH =
      lerp(L.pillClosed.h, L.panelOpen.h, openEased) + (L.mobile ? overshoot * 0.5 : 0);

    const rTL = lerp(L.pillClosed.r, L.panelOpen.rTL, openEased);
    const rTR = lerp(L.pillClosed.r, L.panelOpen.rTR, openEased);
    const rBR = lerp(L.pillClosed.r, L.panelOpen.rBR, openEased);
    const rBL = lerp(L.pillClosed.r, L.panelOpen.rBL, openEased);

    const closedElementsAlpha = S.pillAlpha * introPillT * clamp01(1 - openP * 3.2);

    if (pillEl) {
      pillEl.style.left = `${curX}px`;
      pillEl.style.top = `${curY}px`;
      pillEl.style.width = `${curW}px`;
      pillEl.style.height = `${curH}px`;
      pillEl.style.borderRadius = `${rTL}px ${rTR}px ${rBR}px ${rBL}px`;
      pillEl.style.opacity = `${openP > 0.001 ? 1 : S.pillAlpha * introPillT}`;
    }

    if (pillTextEl) {
      pillTextEl.style.left = `${curX}px`;
      pillTextEl.style.top = `${curY}px`;
      pillTextEl.style.width = `${L.pillClosed.w}px`;
      pillTextEl.style.height = `${L.pillClosed.h}px`;
      pillTextEl.style.opacity = `${closedElementsAlpha}`;
    }

    if (plusClosedEl) {
      const plusSize = L.mobile ? 36 * L.u : 45 * L.u;
      const px = L.mobile
        ? L.pillClosed.x + L.pillClosed.w - plusSize - 16 * L.u
        : L.pillClosed.x + 180 * L.u - plusSize / 2;
      const py = L.mobile
        ? L.pillClosed.y + L.pillClosed.h - plusSize - 26 * L.u
        : L.pillClosed.y + 538 * L.u - plusSize / 2;
      plusClosedEl.style.width = `${plusSize}px`;
      plusClosedEl.style.height = `${plusSize}px`;
      plusClosedEl.style.left = `${px}px`;
      plusClosedEl.style.top = `${py + introPillShift}px`;
      plusClosedEl.style.opacity = `${closedElementsAlpha}`;
      plusClosedEl.style.pointerEvents = closedElementsAlpha > 0.4 ? 'auto' : 'none';
    }

    // 2. Five bikes along horizontal row
    for (let i = 0; i < N; i++) {
      const el = bikeElsRef.current[i];
      if (!el) continue;

      const k = foldOffset(i, S.pos, N);
      const a = Math.abs(k);
      const dist = a <= 1 ? L.d1 * a : L.d1 + L.d2Step * (a - 1);
      const slotW = a < 1 ? lerp(L.w0, L.w1, a) : L.w1;
      const slotBottom = a < 1 ? lerp(L.b0, L.b1, a) : L.b1;
      const slotCx = L.vw / 2 + Math.sign(k) * dist;

      // Intro stagger (left first)
      const introBikeT = S.introDone
        ? 1
        : out4(clamp01(S.introP * 1.6 - ((k + 2.5) / 5) * 0.6));
      const introDx = (1 - introBikeT) * 90 * L.u;

      const isCurrent = i === S.activeIdx;

      let w = slotW;
      let cx = slotCx + introDx;
      let bottom = slotBottom;
      let opacity = introBikeT;

      if (openP > 0.0001) {
        if (isCurrent) {
          w = lerp(slotW, L.openBike.w, bikeOpenEased);
          cx = lerp(slotCx, L.openBike.cx, bikeOpenEased);
          bottom = lerp(slotBottom, L.openBike.bottom, bikeOpenEased);
        } else {
          opacity = introBikeT * (1 - Math.min(1, openP * 2.2));
        }
      }

      const h = w / BIKE_ASPECT;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.left = `${cx - w / 2}px`;
      el.style.top = `${bottom - h}px`;
      el.style.opacity = `${opacity}`;
      el.style.zIndex = isCurrent ? (openP > 0.01 ? '4' : '3') : '2';
    }

    // 3. Title & Controls fade with intro + openP
    const titleIntroAlpha = S.introDone ? 1 : out3(clamp01((S.introP - 0.45) / 0.55));
    const openFade = clamp01(1 - openP * 3);

    if (titleWrapRef.current) {
      titleWrapRef.current.style.opacity = `${titleIntroAlpha * openFade}`;
    }
    if (controlsRef.current) {
      controlsRef.current.style.opacity = `${S.introDone || S.introP > 0.42 ? openFade : 0}`;
      controlsRef.current.style.pointerEvents = openFade > 0.5 ? 'auto' : 'none';
    }
  }, []);

  // Re-render on resize
  useEffect(() => {
    const onResize = () => {
      setViewport({ vw: window.innerWidth, vh: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    renderScene();
  }, [layout, renderScene]);

  // Swap title italic word through mask (-105% in 260ms linear -> swap -> +105% to 0 in 520ms out3)
  const animateTitleWordSwap = useCallback(
    (newWord: string) => {
      const el = titleModelRef.current;
      if (!el || animRef.current.reducedMotion) {
        setTitleModelWord(newWord);
        return;
      }
      runTween(
        260,
        (t) => {
          el.style.transform = `translateY(${lerp(0, -105, t)}%)`;
        },
        () => {
          setTitleModelWord(newWord);
          el.style.transform = 'translateY(105%)';
          runTween(520, (t2) => {
            el.style.transform = `translateY(${lerp(105, 0, out3(t2))}%)`;
          });
        }
      );
    },
    [runTween]
  );

  // Switch bike: card fade out (300ms) -> swap palette/text/title + slide row (1000ms inOut3) -> card fade in (300ms)
  const switchBike = useCallback(
    (dir: -1 | 1) => {
      const S = animRef.current;
      if (!S.introDone || S.isOpen || S.dragging) return;
      S.lastActivityAt = performance.now();

      if (S.busy) {
        S.queuedDir = dir;
        return;
      }

      S.busy = true;
      const startPos = S.pos;
      const targetPos = Math.round(startPos) + dir;
      const nextIdx = wrapIndex(targetPos, PLIKO_BIKES.length);

      // 1. Fade pill out (300ms linear)
      runTween(
        300,
        (t) => {
          S.pillAlpha = 1 - t;
          renderScene();
        },
        () => {
          // 2. Hidden moment: update CSS colors, React activeIndex, counter, title word swap
          S.activeIdx = nextIdx;
          applyBikeColors(nextIdx);
          setActiveIndex(nextIdx);
          animateTitleWordSwap(PLIKO_BIKES[nextIdx].modelAr);

          // 3. Slide whole row (1000ms inOut3)
          runTween(
            1000,
            (t) => {
              S.pos = lerp(startPos, targetPos, inOut3(t));
              renderScene();
            },
            () => {
              S.pos = nextIdx;
              renderScene();

              // 4. Pill fades back in (300ms)
              runTween(
                300,
                (t) => {
                  S.pillAlpha = t;
                  renderScene();
                },
                () => {
                  S.busy = false;
                  S.lastSwitchEndAt = performance.now();
                  if (S.queuedDir !== 0) {
                    const q = S.queuedDir;
                    S.queuedDir = 0;
                    switchBike(q);
                  }
                }
              );
            }
          );
        }
      );
    },
    [animateTitleWordSwap, applyBikeColors, renderScene, runTween]
  );

  // Open configurator (600ms openP linear + 9% right-edge overshoot -> 700ms out3 settle + 380ms staggered items)
  const openConfigurator = useCallback(() => {
    const S = animRef.current;
    if (!S.introDone || S.busy || S.isOpen) return;
    S.lastActivityAt = performance.now();
    S.busy = true;
    S.isOpen = true;
    S.settle = 0;
    setIsOpen(true);

    // Prepare open items hidden before stagger
    const wm = openWatermarkRef.current;
    if (wm) {
      wm.style.opacity = '0';
      wm.style.transform = `translateY(${16 * layoutRef.current.u}px)`;
    }
    openItemsRef.current.forEach((el) => {
      if (!el) return;
      el.style.opacity = '0';
      const dirType = el.dataset.slide;
      const dist = dirType === 'panel' ? 16 * layoutRef.current.u : 40 * layoutRef.current.u;
      el.style.transform = dirType === 'panel' ? `translateY(${dist}px)` : `translateX(${dist}px)`;
    });

    runTween(
      600,
      (t) => {
        S.openP = t;
        renderScene();
      },
      () => {
        // Settle right-edge overshoot over 700ms out3
        runTween(
          700,
          (t) => {
            S.settle = out3(t);
            renderScene();
          },
          () => {
            S.busy = false;
            backBtnRef.current?.focus();
          }
        );
      }
    );

    // At 380ms stagger open items + big watermark every 55ms over 600ms out3
    const staggerTargets: { el: HTMLElement; isPanel: boolean }[] = [];
    if (wm) staggerTargets.push({ el: wm, isPanel: true });
    openItemsRef.current.forEach((el) => {
      if (el) staggerTargets.push({ el, isPanel: el.dataset.slide === 'panel' });
    });

    const delayBase = S.reducedMotion ? 0 : 380;
    staggerTargets.forEach((item, idx) => {
      const startDelay = delayBase + (S.reducedMotion ? 0 : idx * 55);
      window.setTimeout(() => {
        if (!animRef.current.isOpen) return;
        const dist = (item.isPanel ? 16 : 40) * layoutRef.current.u;
        runTween(600, (t) => {
          const e = out3(t);
          item.el.style.opacity = `${e}`;
          item.el.style.transform = item.isPanel
            ? `translateY(${lerp(dist, 0, e)}px)`
            : `translateX(${lerp(dist, 0, e)}px)`;
        });
      }, startDelay);
    });
  }, [renderScene, runTween]);

  // Close configurator: items fade 250ms -> openP 1->0 in 850ms out3 -> refocus pill
  const closeConfigurator = useCallback(() => {
    const S = animRef.current;
    if (!S.isOpen || S.busy) return;
    S.lastActivityAt = performance.now();
    S.busy = true;
    S.settle = 1;

    const fadeEls: HTMLElement[] = [];
    if (openWatermarkRef.current) fadeEls.push(openWatermarkRef.current);
    openItemsRef.current.forEach((el) => {
      if (el) fadeEls.push(el);
    });

    runTween(
      250,
      (t) => {
        const a = 1 - t;
        fadeEls.forEach((el) => {
          el.style.opacity = `${a}`;
        });
      },
      () => {
        runTween(
          850,
          (t) => {
            S.openP = 1 - out3(t);
            renderScene();
          },
          () => {
            S.openP = 0;
            S.isOpen = false;
            S.busy = false;
            S.lastSwitchEndAt = performance.now();
            setIsOpen(false);
            renderScene();
            pillRef.current?.focus();
          }
        );
      }
    );
  }, [renderScene, runTween]);

  // Jump to a specific bike from the Store and open its configurator
  const handleOpenConfiguratorForBike = useCallback(
    (targetIdx: number) => {
      setShopOpen(false);
      const S = animRef.current;
      S.activeIdx = targetIdx;
      S.pos = targetIdx;
      S.pillAlpha = 1;
      applyBikeColors(targetIdx);
      setActiveIndex(targetIdx);
      setTitleModelWord(PLIKO_BIKES[targetIdx].modelAr);
      renderScene();
      window.setTimeout(() => {
        if (!animRef.current.isOpen) {
          openConfigurator();
        }
      }, 60);
    },
    [applyBikeColors, openConfigurator, renderScene]
  );

  // Add item to real cart + bag squish Web Animation
  const squishBagButton = useCallback(() => {
    const btn = bagBtnRef.current;
    if (!btn || animRef.current.reducedMotion || typeof btn.animate !== 'function') return;
    btn.animate(
      [
        { transform: 'scale(1, 1)' },
        { transform: 'scale(0.8, 1.15)', offset: 0.35 },
        { transform: 'scale(1.15, 0.9)', offset: 0.7 },
        { transform: 'scale(1, 1)' },
      ],
      { duration: 420, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)' }
    );
  }, []);

  const addItemToCart = useCallback(
    (item: Omit<PlikoCartItem, 'quantity'>) => {
      setCart((prev) => {
        const idx = prev.findIndex((x) => x.key === item.key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
        }
        return [...prev, { ...item, quantity: 1 }];
      });
      squishBagButton();
    },
    [squishBagButton]
  );

  // "+" button: fly current bike clone on parabolic arc into Bag (n), then add configured bike to bag!
  const handlePlusFlyAdd = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const S = animRef.current;
      S.lastActivityAt = performance.now();

      const bike = PLIKO_BIKES[S.activeIdx];
      const cfg = bikeConfigs[bike.id] ?? DEFAULT_BIKE_CONFIG;
      const finalPrice = computeConfiguredPrice(bike, cfg);
      const subtitle = describeBikeConfig(cfg);
      const cartPayload: Omit<PlikoCartItem, 'quantity'> = {
        key: `${bike.id}-${cfg.wheels}-${cfg.saddle}-${cfg.handlebar}-${cfg.basket}`,
        kind: 'bike',
        title: `دراجة بليكو ${bike.fullNameAr}`,
        subtitle,
        priceEgp: finalPrice,
        bikeCell: bike.cell,
        bikePanelBg: bike.tint,
      };

      const sourceEl = bikeElsRef.current[S.activeIdx];
      const bagEl = bagBtnRef.current;

      if (!sourceEl || !bagEl || S.reducedMotion) {
        addItemToCart(cartPayload);
        return;
      }

      const srcRect = sourceEl.getBoundingClientRect();
      const dstRect = bagEl.getBoundingClientRect();
      const clone = document.createElement('div');
      clone.className = 'pliko-fly-clone';
      const sprite = getBikeSpriteStyle(bike.cell);
      clone.style.backgroundImage = sprite.backgroundImage;
      clone.style.backgroundSize = sprite.backgroundSize;
      clone.style.backgroundPosition = sprite.backgroundPosition;
      clone.style.width = `${srcRect.width}px`;
      clone.style.height = `${srcRect.height}px`;
      clone.style.left = `${srcRect.left}px`;
      clone.style.top = `${srcRect.top}px`;
      clone.style.transformOrigin = 'center center';
      document.body.appendChild(clone);

      const startCx = srcRect.left + srcRect.width / 2;
      const startCy = srcRect.top + srcRect.height / 2;
      const endCx = dstRect.left + dstRect.width / 2;
      const endCy = dstRect.top + dstRect.height / 2;
      const lift = 120 * layoutRef.current.u;

      runTween(
        850,
        (t) => {
          const eT = inOut3(t);
          const cx = lerp(startCx, endCx, eT);
          const cy = lerp(startCy, endCy, eT) - Math.sin(Math.PI * t) * lift;
          const sc = lerp(1, 0.06, in2(t));
          const op = t > 0.85 ? (1 - t) / 0.15 : 1;
          clone.style.left = `${cx - srcRect.width / 2}px`;
          clone.style.top = `${cy - srcRect.height / 2}px`;
          clone.style.transform = `scale(${sc})`;
          clone.style.opacity = `${clamp01(op)}`;
        },
        () => {
          clone.remove();
          addItemToCart(cartPayload);
        }
      );
    },
    [addItemToCart, bikeConfigs, runTween]
  );

  // Boot & Load Intro (waits for bike sheet + fonts, 4.5s fallback + 4s failsafe)
  useEffect(() => {
    const S = animRef.current;
    applyBikeColors(1);

    const finishImmediately = () => {
      S.introP = 1;
      S.introDone = true;
      S.pillAlpha = 1;
      S.lastSwitchEndAt = performance.now();
      setNavReady(true);
      renderScene();
    };

    if (S.stillMode || S.reducedMotion) {
      finishImmediately();
      return;
    }

    let started = false;
    const startIntro = () => {
      if (started) return;
      started = true;
      S.pillAlpha = 1;
      window.setTimeout(() => setNavReady(true), 650);

      runTween(
        1500,
        (t) => {
          S.introP = t;
          renderScene();
        },
        () => {
          S.introDone = true;
          S.introP = 1;
          S.lastSwitchEndAt = performance.now();
          renderScene();
        }
      );
    };

    const imgPromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = BIKE_SHEET_URL;
    });

    const fontsPromise =
      document.fonts && document.fonts.ready ? document.fonts.ready.then(() => undefined) : Promise.resolve();

    const fallbackTimer = window.setTimeout(startIntro, 4500);
    const failsafeTimer = window.setTimeout(() => {
      if (!S.introDone) finishImmediately();
    }, 4000);

    Promise.all([imgPromise, fontsPromise]).then(() => {
      window.clearTimeout(fallbackTimer);
      startIntro();
    });

    return () => {
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(failsafeTimer);
      S.activeTweens.forEach((cancel) => cancel());
    };
  }, [applyBikeColors, renderScene, runTween]);

  // Keyboard navigation (Arrows + Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const S = animRef.current;
      S.lastActivityAt = performance.now();

      if (e.key === 'Escape') {
        if (cartOpen) setCartOpen(false);
        else if (journalOpen) setJournalOpen(false);
        else if (shopOpen) setShopOpen(false);
        else if (S.isOpen) closeConfigurator();
        return;
      }

      if (S.overlayOpen || S.isOpen) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        switchBike(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        switchBike(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, closeConfigurator, journalOpen, shopOpen, switchBike]);

  // Wheel / Trackpad smart gesture detection per spec
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      const S = animRef.current;
      if (S.overlayOpen || S.isOpen || !S.introDone) return;

      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 1) return;
      e.preventDefault();

      const now = performance.now();
      S.lastActivityAt = now;
      const absD = Math.abs(delta);
      const quiet = now - S.wheelLastEventAt > 220;
      const canFreshStep = !S.busy || (now - S.wheelLastStepAt > 350 && S.queuedDir === 0);
      const isNotch = absD >= 60;
      const isSpike = absD > 1.6 * S.wheelSmoothed + 3;

      if (quiet || (canFreshStep && (isNotch || isSpike))) {
        S.wheelArmed = true;
      }

      S.wheelSmoothed = 0.6 * S.wheelSmoothed + 0.4 * absD;
      S.wheelLastEventAt = now;

      if (S.wheelArmed) {
        S.wheelArmed = false;
        S.wheelLastStepAt = now;
        switchBike(delta > 0 ? 1 : -1);
      }
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [switchBike]);

  // Pointer drag on stage (> 8px fades pill 200ms, follows finger, velocity release clamp +-1)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onPointerDown = (e: PointerEvent) => {
      const S = animRef.current;
      S.lastActivityAt = performance.now();
      if (S.overlayOpen || S.isOpen || S.busy || !S.introDone) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, [data-overlay="true"]')) return;

      S.dragging = true;
      S.dragMoved = false;
      S.dragStartX = e.clientX;
      S.dragStartPos = S.pos;
      S.dragLastX = e.clientX;
      S.dragLastT = performance.now();
      S.dragVel = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const S = animRef.current;
      if (!S.dragging) return;
      const dx = e.clientX - S.dragStartX;
      const now = performance.now();
      const dt = Math.max(now - S.dragLastT, 1);
      S.dragVel = (e.clientX - S.dragLastX) / dt; // px/ms
      S.dragLastX = e.clientX;
      S.dragLastT = now;

      if (!S.dragMoved && Math.abs(dx) > 8) {
        S.dragMoved = true;
        runTween(200, (t) => {
          S.pillAlpha = 1 - t;
          renderScene();
        });
      }

      if (S.dragMoved) {
        S.pos = S.dragStartPos - dx / layoutRef.current.d1;
        renderScene();
      }
    };

    const onPointerUp = () => {
      const S = animRef.current;
      if (!S.dragging) return;
      S.dragging = false;
      S.lastActivityAt = performance.now();

      if (!S.dragMoved) return;

      const d1 = layoutRef.current.d1;
      const projected = Math.round(S.pos - (S.dragVel * 150) / d1);
      const startRounded = Math.round(S.dragStartPos);
      const clampedTarget = Math.max(startRounded - 1, Math.min(startRounded + 1, projected));
      const nextIdx = wrapIndex(clampedTarget, PLIKO_BIKES.length);
      const releasePos = S.pos;

      S.busy = true;
      if (nextIdx !== S.activeIdx) {
        S.activeIdx = nextIdx;
        applyBikeColors(nextIdx);
        setActiveIndex(nextIdx);
        animateTitleWordSwap(PLIKO_BIKES[nextIdx].modelAr);
      }

      runTween(
        650,
        (t) => {
          S.pos = lerp(releasePos, clampedTarget, out3(t));
          renderScene();
        },
        () => {
          S.pos = nextIdx;
          renderScene();
          runTween(
            300,
            (t) => {
              S.pillAlpha = t;
              renderScene();
            },
            () => {
              S.busy = false;
              S.lastSwitchEndAt = performance.now();
            }
          );
        }
      );
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [animateTitleWordSwap, applyBikeColors, renderScene, runTween]);

  // Autoplay: checks every 50ms; advances after 1000ms rest when idle & visible
  useEffect(() => {
    const id = window.setInterval(() => {
      const S = animRef.current;
      if (
        S.stillMode ||
        S.noAuto ||
        S.reducedMotion ||
        !S.introDone ||
        S.busy ||
        S.isOpen ||
        S.dragging ||
        S.overlayOpen ||
        document.visibilityState !== 'visible'
      ) {
        return;
      }
      const now = performance.now();
      if (now - S.lastSwitchEndAt >= 1000 && now - S.lastActivityAt >= 1000) {
        switchBike(1);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [switchBike]);

  const selectConfigOption = (tab: ConfigTabId, optionId: string) => {
    setBikeConfigs((prev) => ({
      ...prev,
      [activeBike.id]: {
        ...(prev[activeBike.id] ?? DEFAULT_BIKE_CONFIG),
        [tab]: optionId,
      },
    }));
  };

  const { u, mobile, X, Y } = layout;

  // Derived font sizes & coordinates per Pliko desktop/mobile frames
  const navFontSize = mobile ? Math.max(13, 14 * u) : Math.max(12, 15 * u);
  const counterStr = String(activeIndex + 1).padStart(2, '0');
  const totalStr = String(PLIKO_BIKES.length).padStart(2, '0');

  const currentTabMeta = CONFIG_TABS.find((t) => t.id === activeTab) ?? CONFIG_TABS[0];

  return (
    <div ref={stageRef} className="pliko-stage">
      {/* Navigation (fixed, z 6) */}
      <nav
        className={`pliko-nav ${navReady ? 'is-ready' : ''} ${mobile && isOpen ? 'inv' : ''}`}
        aria-label="التنقل الرئيسي"
      >
        {/* Logo "بليكو" */}
        <button
          type="button"
          className={`pliko-logo ${!mobile && isOpen ? 'is-on-panel' : ''}`}
          onClick={() => {
            setShopOpen(false);
            setCartOpen(false);
            setJournalOpen(false);
            if (isOpen) closeConfigurator();
          }}
          style={
            mobile
              ? { left: `${24 * u}px`, top: `${24 * u}px`, fontSize: `${24 * u}px` }
              : { left: `${X(70)}px`, top: `${Y(50) - 14 * u}px`, fontSize: `${26 * u}px` }
          }
        >
          بليكو
        </button>

        {/* Nav Links */}
        <div
          className="pliko-nav-links"
          style={
            mobile
              ? {
                  right: `${24 * u}px`,
                  top: `${29 * u}px`,
                  gap: `${18 * u}px`,
                  fontSize: `${navFontSize}px`,
                }
              : {
                  right: `${layout.vw - X(1369)}px`,
                  top: `${Y(48) - 10 * u}px`,
                  gap: `${34 * u}px`,
                  fontSize: `${navFontSize}px`,
                }
          }
        >
          <button
            type="button"
            className="pliko-nav-link"
            onClick={() => {
              setShopOpen(false);
              setJournalOpen(false);
              if (isOpen) closeConfigurator();
            }}
          >
            الدراجات
          </button>

          {!mobile && (
            <button
              type="button"
              className="pliko-nav-link"
              onClick={() => {
                setShopInitialFilter('all');
                setShopOpen(true);
              }}
            >
              المتجر والقطع
            </button>
          )}

          {!mobile && (
            <button
              type="button"
              className="pliko-nav-link"
              onClick={() => setJournalOpen(true)}
            >
              المجلة
            </button>
          )}

          {mobile && (
            <button
              type="button"
              className="pliko-nav-link"
              onClick={() => {
                setShopInitialFilter('all');
                setShopOpen(true);
              }}
            >
              المتجر
            </button>
          )}

          <button
            ref={bagBtnRef}
            type="button"
            className="pliko-nav-link"
            onClick={() => setCartOpen(true)}
            style={!mobile ? { marginRight: `${20 * u}px` } : undefined}
          >
            <span>الحقيبة</span>
            <span className="font-numeric">({bagCount})</span>
          </button>
        </div>
      </nav>

      {/* Morphing Pill / Side Panel (z 2) */}
      <div
        ref={pillRef}
        role="button"
        tabIndex={isOpen ? -1 : 0}
        aria-label={`تخصيص دراجة ${activeBike.fullNameAr}`}
        className={`pliko-pill ${isOpen ? 'is-open' : ''}`}
        onClick={() => {
          if (!animRef.current.dragMoved && !animRef.current.isOpen) {
            openConfigurator();
          }
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !animRef.current.isOpen) {
            e.preventDefault();
            openConfigurator();
          }
        }}
      />

      {/* Closed Pill Text Layer (z 3) */}
      <div ref={pillTextRef} className="pliko-pill-text">
        <div
          className="pliko-pill-label"
          style={{
            top: `${(mobile ? 26 : 42) * u}px`,
            fontSize: `${(mobile ? 17 : 22) * u}px`,
          }}
        >
          {activeBike.fullNameAr}
        </div>

        <div
          className="pliko-pill-watermark"
          style={
            mobile
              ? { left: `${44 * u}px`, top: `${60 * u}px`, fontSize: `${80 * u}px` }
              : { left: `${72 * u}px`, top: `${95 * u}px`, fontSize: `${132 * u}px` }
          }
        >
          ف
        </div>

        <div
          className="pliko-price-cap"
          style={
            mobile
              ? { left: `${18 * u}px`, top: `${308 * u}px`, fontSize: `${12 * u}px` }
              : { left: `${46 * u}px`, top: `${510 * u}px`, fontSize: `${Math.max(11, 14 * u)}px` }
          }
        >
          السعر
        </div>

        <div
          className="pliko-price-val"
          style={
            mobile
              ? { left: `${18 * u}px`, top: `${328 * u}px`, fontSize: `${15 * u}px` }
              : { left: `${46 * u}px`, top: `${534 * u}px`, fontSize: `${19 * u}px` }
          }
        >
          {formatEgp(liveConfiguredPrice)}
        </div>
      </div>

      {/* Closed "+" Button */}
      <button
        ref={plusClosedRef}
        type="button"
        className="pliko-plus-btn"
        onClick={handlePlusFlyAdd}
        aria-label={`إضافة ${activeBike.fullNameAr} إلى الحقيبة`}
      >
        <svg
          width="46%"
          height="46%"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      {/* Open Watermark "ف" behind bike (separate layer z 3) */}
      <div
        ref={openWatermarkRef}
        className="pliko-open-watermark"
        style={
          mobile
            ? { left: `${X(18)}px`, top: `${Y(130)}px`, fontSize: `${200 * u}px` }
            : { left: `${70 * u}px`, top: `${Y(205)}px`, fontSize: `${326 * u}px` }
        }
      >
        ف
      </div>

      {/* 5 Folding E-Bikes Row */}
      {PLIKO_BIKES.map((bike, idx) => (
        <div
          key={bike.id}
          ref={(el) => {
            bikeElsRef.current[idx] = el;
          }}
          className="pliko-bike"
          style={getBikeSpriteStyle(bike.cell)}
          aria-hidden={idx !== activeIndex}
        />
      ))}

      {/* Lower-Left Huge Two-Word Title (z 1) */}
      <div
        ref={titleWrapRef}
        className="pliko-title-wrap"
        aria-live="polite"
        style={
          mobile
            ? {
                left: `${X(22)}px`,
                top: `${Y(560) - 0.2 * 76 * u}px`,
                fontSize: `${68 * u}px`,
              }
            : {
                left: `${X(70) - 2 * u}px`,
                top: `${Y(745) - 0.2 * 137 * u}px`,
                fontSize: `${122 * u}px`,
              }
        }
      >
        <div className="pliko-title">
          <span className="pliko-title-fold">فولد</span>
          <span className="pliko-title-model-mask">
            <span ref={titleModelRef} className="pliko-title-model">
              {titleModelWord}
            </span>
          </span>
        </div>
      </div>

      {/* Lower-Right Controls: Counter + Two Round Arrows (z 6) */}
      <div
        ref={controlsRef}
        className={`pliko-controls ${navReady ? 'is-ready' : ''}`}
        style={
          mobile
            ? {
                left: `${X(22)}px`,
                width: `${X(368) - X(22)}px`,
                top: `${Y(760)}px`,
                justifyContent: 'space-between',
              }
            : {
                right: `${layout.vw - X(1369)}px`,
                top: `${Y(817) - 17 * u}px`,
              }
        }
      >
        <div
          className="pliko-counter"
          style={{
            fontSize: `${Math.max(11, 14 * u)}px`,
            marginRight: mobile ? 0 : `${20 * u}px`,
          }}
        >
          <span>{counterStr}</span>{' '}
          <span className="pliko-counter-total">/ {totalStr}</span>
        </div>

        <div className="flex items-center" style={{ gap: `${(mobile ? 10 : 14) * u}px` }}>
          <button
            type="button"
            className="pliko-arrow-btn"
            onClick={() => switchBike(-1)}
            aria-label="الدراجة السابقة"
            style={{
              width: `${(mobile ? 44 : 34) * u}px`,
              height: `${(mobile ? 44 : 34) * u}px`,
            }}
          >
            <svg
              width="40%"
              height="40%"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="13" y1="8" x2="3" y2="8" />
              <polyline points="7.5 3.5 3 8 7.5 12.5" />
            </svg>
          </button>

          <button
            type="button"
            className="pliko-arrow-btn"
            onClick={() => switchBike(1)}
            aria-label="الدراجة التالية"
            style={{
              width: `${(mobile ? 44 : 34) * u}px`,
              height: `${(mobile ? 44 : 34) * u}px`,
            }}
          >
            <svg
              width="40%"
              height="40%"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="8" x2="13" y2="8" />
              <polyline points="8.5 3.5 13 8 8.5 12.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Open Configurator Layer (z 5) */}
      <div
        className={`pliko-open-ui ${isOpen ? 'is-interactive' : ''}`}
        aria-hidden={!isOpen}
        style={{ visibility: isOpen ? 'visible' : 'hidden' }}
      >
        {/* On-Panel Name */}
        <div
          ref={(el) => {
            openItemsRef.current[0] = el;
          }}
          data-slide="panel"
          className="pliko-open-item pliko-open-name"
          style={
            mobile
              ? { left: `${X(22)}px`, top: `${Y(84)}px`, fontSize: `${30 * u}px` }
              : { left: `${70 * u}px`, top: `${Y(122)}px`, fontSize: `${50 * u}px` }
          }
        >
          {activeBike.fullNameAr}
        </div>

        {/* On-Panel Price Block */}
        <div
          ref={(el) => {
            openItemsRef.current[1] = el;
          }}
          data-slide="panel"
          className="pliko-open-item"
          style={
            mobile
              ? {
                  right: `${76 * u}px`,
                  top: `${Y(76)}px`,
                  textAlign: 'right',
                }
              : {
                  left: `${70 * u}px`,
                  top: `${Y(784)}px`,
                }
          }
        >
          <div
            className="font-ruqaa"
            style={{
              fontSize: `${(mobile ? 12 : 20) * u}px`,
              color: 'color-mix(in srgb, var(--on) 65%, transparent)',
              direction: 'rtl',
            }}
          >
            السعر بعد التخصيص
          </div>
          <div
            className="font-numeric font-bold"
            style={{
              fontSize: `${(mobile ? 17 : 32) * u}px`,
              color: 'var(--on)',
              direction: 'rtl',
              marginTop: `${2 * u}px`,
            }}
          >
            {formatEgp(liveConfiguredPrice)}
          </div>
        </div>

        {/* On-Panel "+" Button */}
        <button
          ref={(el) => {
            openItemsRef.current[2] = el;
          }}
          data-slide="panel"
          type="button"
          className="pliko-open-item pliko-plus-btn"
          onClick={handlePlusFlyAdd}
          aria-label={`إضافة ${activeBike.fullNameAr} المخصّصة للحقيبة`}
          style={
            mobile
              ? {
                  right: `${20 * u}px`,
                  top: `${Y(82)}px`,
                  width: `${44 * u}px`,
                  height: `${44 * u}px`,
                }
              : {
                  left: `${X(275) + 45 * u}px`,
                  top: `${Y(803) - 10 * u}px`,
                  width: `${66 * u}px`,
                  height: `${66 * u}px`,
                }
          }
        >
          <svg
            width="44%"
            height="44%"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        {/* Right-Column: Back Button */}
        <button
          ref={(el) => {
            backBtnRef.current = el;
            openItemsRef.current[3] = el;
          }}
          data-slide="right"
          type="button"
          className="pliko-open-item pliko-back-btn"
          onClick={closeConfigurator}
          aria-label="العودة لاستعراض الدراجات"
          style={
            mobile
              ? {
                  left: `${X(22)}px`,
                  top: `${Y(412)}px`,
                  width: `${96 * u}px`,
                  height: `${36 * u}px`,
                  fontSize: `${Math.max(12, 14 * u)}px`,
                }
              : {
                  left: `${X(790)}px`,
                  top: `${Y(135)}px`,
                  width: `${112 * u}px`,
                  height: `${42 * u}px`,
                  fontSize: `${Math.max(12, 15 * u)}px`,
                }
          }
        >
          <span>رجوع</span>
          <svg
            width={16 * u}
            height={16 * u}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="13" y1="8" x2="3" y2="8" />
            <polyline points="7.5 3.5 3 8 7.5 12.5" />
          </svg>
        </button>

        {/* Right-Column: "خصّص / الدراجة" Title */}
        <div
          ref={(el) => {
            openItemsRef.current[4] = el;
          }}
          data-slide="right"
          className="pliko-open-item pliko-config-title"
          style={
            mobile
              ? {
                  left: `${X(22)}px`,
                  top: `${Y(462)}px`,
                  fontSize: `${40 * u}px`,
                }
              : {
                  left: `${X(786)}px`,
                  top: `${Y(196)}px`,
                  fontSize: `${72 * u}px`,
                }
          }
        >
          <span className="font-bold block">خصّص</span>
          <span className="pliko-config-title-sub">الدراجة</span>
        </div>

        {/* Right-Column: Four Option Tabs */}
        <div
          ref={(el) => {
            openItemsRef.current[5] = el;
          }}
          data-slide="right"
          role="tablist"
          aria-label="فئات التخصيص"
          className="pliko-open-item pliko-tabs"
          style={
            mobile
              ? {
                  left: `${X(22)}px`,
                  top: `${Y(582)}px`,
                  gap: `${10 * u}px`,
                }
              : {
                  left: `${X(790)}px`,
                  top: `${Y(402)}px`,
                  gap: `${20 * u}px`,
                }
          }
        >
          {CONFIG_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={tab.label}
                className={`pliko-tab ${active ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: `${(mobile ? 79 : 98) * u}px`,
                  height: `${(mobile ? 62 : 85) * u}px`,
                  borderRadius: `${14 * u}px`,
                }}
              >
                <TabIcon id={tab.id} size={(mobile ? 28 : 36) * u} />
              </button>
            );
          })}
        </div>

        {/* Right-Column: Active Tab Option Label */}
        <div
          ref={(el) => {
            openItemsRef.current[6] = el;
          }}
          data-slide="right"
          className="pliko-open-item pliko-opt-label"
          style={
            mobile
              ? { left: `${X(22)}px`, top: `${Y(660)}px`, fontSize: `${18 * u}px` }
              : { left: `${X(790)}px`, top: `${Y(528)}px`, fontSize: `${24 * u}px` }
          }
        >
          {currentTabMeta.label}
        </div>

        {/* Right-Column: Four Option Tiles */}
        <div
          ref={(el) => {
            openItemsRef.current[7] = el;
          }}
          data-slide="right"
          className="pliko-open-item pliko-tiles"
          style={
            mobile
              ? {
                  left: `${X(22)}px`,
                  top: `${Y(690)}px`,
                  gap: `${10 * u}px`,
                }
              : {
                  left: `${X(789)}px`,
                  top: `${Y(577)}px`,
                  gap: `${17 * u}px`,
                }
          }
        >
          {activeTab === 'wheels'
            ? WHEEL_OPTIONS.map((w) => {
                const selected = activeConfig.wheels === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    className={`pliko-tile ${selected ? 'is-selected' : ''}`}
                    onClick={() => selectConfigOption('wheels', w.id)}
                    style={{
                      width: `${(mobile ? 79 : 133) * u}px`,
                      height: `${(mobile ? 104 : 147) * u}px`,
                      borderRadius: `${14 * u}px`,
                      paddingBottom: `${(mobile ? 10 : 14) * u}px`,
                    }}
                  >
                    <div
                      className="bg-no-repeat"
                      style={{
                        width: `${(mobile ? 56 : 92) * u}px`,
                        height: `${(mobile ? 56 : 92) * u}px`,
                        ...getWheelSpriteStyle(w.box),
                      }}
                    />
                    <span
                      className="pliko-tile-caption"
                      style={{ fontSize: `${Math.max(11, (mobile ? 12 : 15) * u)}px` }}
                    >
                      {w.label}
                    </span>
                  </button>
                );
              })
            : SWATCH_OPTIONS[activeTab].map((sw) => {
                const selected = activeConfig[activeTab] === sw.id;
                return (
                  <button
                    key={sw.id}
                    type="button"
                    className={`pliko-tile ${selected ? 'is-selected' : ''}`}
                    onClick={() => selectConfigOption(activeTab, sw.id)}
                    style={{
                      width: `${(mobile ? 79 : 133) * u}px`,
                      height: `${(mobile ? 104 : 147) * u}px`,
                      borderRadius: `${14 * u}px`,
                      paddingBottom: `${(mobile ? 10 : 14) * u}px`,
                    }}
                  >
                    <div
                      className="my-auto rounded-full border border-black/10 shadow-inner"
                      style={{
                        width: `${(mobile ? 40 : 64) * u}px`,
                        height: `${(mobile ? 40 : 64) * u}px`,
                        backgroundColor: sw.color,
                      }}
                    />
                    <span
                      className="pliko-tile-caption"
                      style={{ fontSize: `${Math.max(11, (mobile ? 12 : 15) * u)}px` }}
                    >
                      {sw.label}
                    </span>
                  </button>
                );
              })}
        </div>
      </div>

      {/* Full Pliko Egypt Store Overlay (All 5 Bikes + 4 Wheelsets + 4 Accessories in EGP) */}
      <ShopOverlay
        open={shopOpen}
        initialFilter={shopInitialFilter}
        onClose={() => setShopOpen(false)}
        onAddItem={addItemToCart}
        onOpenConfiguratorForBike={handleOpenConfiguratorForBike}
        cartCount={bagCount}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Arabic EGP Cart & Local Egyptian Payment Checkout Drawer */}
      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={(key, delta) => {
          setCart((prev) =>
            prev
              .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
              .filter((i) => i.quantity > 0)
          );
        }}
        onRemoveItem={(key) => {
          setCart((prev) => prev.filter((i) => i.key !== key));
        }}
        onClearCart={() => setCart([])}
        onBrowseShop={() => {
          setShopInitialFilter('all');
          setShopOpen(true);
        }}
      />

      {/* Journal Modal */}
      <JournalModal
        open={journalOpen}
        onClose={() => setJournalOpen(false)}
        onOpenShop={() => {
          setShopInitialFilter('all');
          setShopOpen(true);
        }}
      />
    </div>
  );
}
