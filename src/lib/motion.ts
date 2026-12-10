/* Motion tokens: one source for the timings shared by the CSS (via
   tailwind.config.ts) and the slide + height settle in TabPanelStage.tsx. */

/** One tab switch: both panels travel a full viewport width, side by side, and
 *  the viewport height eases to the panel coming in — never one after the other. */
export const TAB_DURATION_MS = 400;

/** Easing of that move, shared by the slide and the height settle. */
export const TAB_EASING = "ease-in-out";
