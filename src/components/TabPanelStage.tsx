import type React from "react";
import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type TransitionEvent } from "react";

import { cn } from "@/lib/utils";
import { TAB_DURATION_MS, TAB_EASING } from "@/lib/motion";
import { tabIds, tabs, type TabId } from "@/data/portfolio";
import AboutPanel from "@/sections/AboutPanel";
import ContactPanel from "@/sections/ContactPanel";
import LearningPanel from "@/sections/LearningPanel";
import ProjectsPanel from "@/sections/ProjectsPanel";
import SkillsPanel from "@/sections/SkillsPanel";

export type SlideDirection = "forward" | "backward";

const panels: Record<TabId, () => React.ReactElement> = {
  about: AboutPanel,
  skills: SkillsPanel,
  projects: ProjectsPanel,
  learning: LearningPanel,
  contact: ContactPanel,
};

/* One flex track, one viewport per panel: forward parks the arriving panel to
   the right and pulls one width left; backward is the mirror image. */
const PARKED: Record<SlideDirection, number> = { forward: 0, backward: -100 };
const PULLED: Record<SlideDirection, number> = { forward: -100, backward: 0 };

/* `inert` is missing from React 18's prop types, so cast it: the empty string is
   its boolean value, and it keeps the leaving panel out of focus/clicks/AT. */
const inertPanel = { inert: "" } as HTMLAttributes<HTMLElement>;

/** One switch. `next` is the tab picked while a move was already running. */
type Switch = {
  /** Panel on screen. Only changes when a move has finished. */
  displayed: TabId;
  /** Panel on its way in, or null when the track is at rest. */
  target: TabId | null;
  /** Last tab picked mid-move: taken up straight after, never more than one. */
  next: TabId | null;
  /** The parked position has been recorded, so the move to the destination runs. */
  moving: boolean;
};

/** Tab panels: two panels side by side in a viewport that clips the overflow, so a
 *  switch is one translateX transition over a full viewport width — never a fade. */
const TabPanelStage = ({ requested, reduceMotion }: { requested: TabId; reduceMotion: boolean }) => {
  const [view, setView] = useState<Switch>({ displayed: requested, target: null, next: null, moving: false });
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  /** Panel in view: what the next move starts from and what focus lands on. */
  const currentPanelRef = useRef<HTMLElement>(null);
  /** Panel on screen while another one is arriving; its height is the start height. */
  const leavingPanelRef = useRef<HTMLElement>(null);
  const skipInitialFocus = useRef(true);

  /* The only place that decides a switch: the URL asks, everything follows. The
     navbar just navigates, so it can never start a second move next to this one. */
  const headingTo = view.target ?? view.displayed;
  if (requested !== headingTo && requested !== view.next) {
    if (reduceMotion) {
      // No motion at all: the requested panel is simply on screen.
      setView({ displayed: requested, target: null, next: null, moving: false });
    } else if (view.target === null || !view.moving) {
      // Nothing has moved yet, so the pick can be retargeted in place: one click,
      // one move — never a slide towards a tab that is no longer wanted.
      setView({ displayed: view.displayed, target: requested, next: null, moving: false });
    } else {
      // Already moving: finish that move, then take this tab. The last pick wins
      // and nothing piles up behind it.
      setView({ ...view, next: requested });
    }
  }

  const forward = view.target !== null && tabIds.indexOf(view.target) > tabIds.indexOf(view.displayed);
  const direction: SlideDirection = forward ? "forward" : "backward";
  const order: TabId[] =
    view.target === null ? [view.displayed] : forward ? [view.displayed, view.target] : [view.target, view.displayed];
  const moving = view.target !== null && view.moving;
  const shift = view.target === null ? 0 : moving ? PULLED[direction] : PARKED[direction];

  /* Parked: freeze the height and let the browser record where the panels sit, so
     the move has a start value to transition from and the page below never jumps. */
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (viewport === null || track === null) return;

    if (view.target === null) {
      // At rest the single panel owns the height again; the reset must never animate.
      viewport.style.transition = "none";
      viewport.style.height = "";
      return;
    }

    const arriving = currentPanelRef.current;
    if (arriving === null) return;

    if (!view.moving) {
      const leaving = leavingPanelRef.current;
      viewport.style.transition = "none";
      viewport.style.height = leaving === null ? "" : `${leaving.getBoundingClientRect().height}px`;
      void track.offsetWidth;
      const frame = requestAnimationFrame(() =>
        setView((current) => (current.target === null || current.moving ? current : { ...current, moving: true })),
      );
      return () => cancelAnimationFrame(frame);
    }

    // Moving: the height eases to the arriving panel's own height, on the slide clock.
    const height = arriving.getBoundingClientRect().height;
    if (viewport.style.height === `${height}px`) {
      viewport.style.transition = "none";
      return;
    }
    viewport.style.transition = `height ${TAB_DURATION_MS}ms ${TAB_EASING}`;
    viewport.style.height = `${height}px`;
  }, [view.target, view.moving]);

  // Reduced motion can be switched on mid-move: land the state right there.
  useLayoutEffect(() => {
    if (!reduceMotion) return;
    setView((current) =>
      current.target === null && current.next === null && current.displayed === requested && !current.moving
        ? current
        : { displayed: requested, target: null, next: null, moving: false },
    );
  }, [reduceMotion, requested]);

  /* Keyboard users land in the panel once the switch has fully settled: never on
     a panel that is travelling, and never while a later pick is still to come. */
  useEffect(() => {
    if (skipInitialFocus.current) {
      skipInitialFocus.current = false;
      return;
    }
    if (view.target !== null || view.next !== null || view.displayed !== requested) return;
    currentPanelRef.current?.focus({ preventScroll: true });
    currentPanelRef.current?.scrollIntoView({ block: "start" });
  }, [view.displayed, view.target, view.next, requested]);

  const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (track === null || event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (view.target === null) return;

    /* Cancel needs nothing; an end only counts when the track really sits at this
       move's destination — one track width, which is what the -100% pull measures. */
    const { transform } = getComputedStyle(track);
    const landed = transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41;
    const expected = (PULLED[direction] / 100) * track.clientWidth;
    if (Math.abs(landed - expected) > 1) return;

    // Hand the track to the panel that arrived, then take the pick that came in.
    setView((current) =>
      current.target === null
        ? current
        : { displayed: current.target, target: current.next, next: null, moving: false },
    );
  };

  return (
    /* The viewport of the effect: it hides the track's overflow so the slide can
       never widen the page; px-1/-mx-1 keep focus rings clear of the clip edge. */
    <div ref={viewportRef} className="-mx-1 overflow-hidden px-1">
      <div
        ref={trackRef}
        className="flex items-start"
        style={{
          transform: `translateX(${shift}%)`,
          transition: moving ? `transform ${TAB_DURATION_MS}ms ${TAB_EASING}` : "none",
        }}
        onTransitionEnd={handleTransitionEnd}
      >
        {order.map((id) => {
          const Panel = panels[id];
          const inView = id === (view.target ?? view.displayed);
          return (
            <section
              key={id}
              ref={inView ? currentPanelRef : leavingPanelRef}
              tabIndex={inView ? -1 : undefined}
              aria-label={inView ? `${tabs.find((tab) => tab.id === id)?.label ?? id} section` : undefined}
              aria-hidden={inView ? undefined : "true"}
              data-panel={inView ? "active" : "exiting"}
              {...(inView ? {} : inertPanel)}
              className={cn("w-full shrink-0 focus:outline-none", inView && "scroll-mt-24")}
            >
              <Panel />
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default TabPanelStage;
