import {
  siAlpinelinux,
  siAnsible,
  siCachyos,
  siCisco,
  siDebian,
  siDocker,
  siElasticsearch,
  siFedora,
  siFortinet,
  siGit,
  siGithub,
  siGnubash,
  siGrafana,
  siGraylog,
  siJinja,
  siKalilinux,
  siOpenvpn,
  siPfsense,
  siPrometheus,
  siPython,
  siQemu,
  siUbuntu,
  siVirtualbox,
  siVmware,
  siWireshark,
  siWireguard,
  type SimpleIcon,
} from "simple-icons";
import type { LucideIcon } from "lucide-react";

/* Brand glyphs from Simple Icons (CC0-1.0), the source the social marks in
   BrandIcons.tsx also use: bundled at build time, every slug checked first. */
const brandLogos = {
  cisco: siCisco,
  pfsense: siPfsense,
  fortinet: siFortinet,
  openvpn: siOpenvpn,
  wireguard: siWireguard,
  python: siPython,
  ansible: siAnsible,
  jinja: siJinja,
  gnubash: siGnubash,
  git: siGit,
  github: siGithub,
  wireshark: siWireshark,
  prometheus: siPrometheus,
  grafana: siGrafana,
  graylog: siGraylog,
  elasticsearch: siElasticsearch,
  vmware: siVmware,
  virtualbox: siVirtualbox,
  qemu: siQemu,
  docker: siDocker,
  ubuntu: siUbuntu,
  debian: siDebian,
  fedora: siFedora,
  cachyos: siCachyos,
  kalilinux: siKalilinux,
  alpinelinux: siAlpinelinux,
} satisfies Record<string, SimpleIcon>;

/** A tool with a brand glyph: `{ brand: "cisco" }`. */
export type SkillBrand = keyof typeof brandLogos;

/** A tool with no trustworthy logo: a semantic Lucide icon, `{ lucide: Router }`. */
export type SkillIcon = { brand: SkillBrand } | { lucide: LucideIcon };

/** WCAG relative luminance, used only to pick a legible glyph colour. */
const luminanceOf = ([r, g, b]: number[]) => {
  const channel = (value: number) => {
    const srgb = value / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

/** Keeps a brand colour that stays legible on the tile across all dark & light Catppuccin themes;
 *  insufficient contrast colors fall back to the active theme's text colour. */
const fillFor = (hex: string) => {
  const isLight =
    typeof document !== "undefined" &&
    document.documentElement.getAttribute("data-theme") === "latte";
  const tileRgb = isLight ? [0xef, 0xf1, 0xf5] : [0x18, 0x18, 0x25];
  const rgb = [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
  const l1 = luminanceOf(rgb);
  const l2 = luminanceOf(tileRgb);
  const contrast = l1 > l2 ? (l1 + 0.05) / (l2 + 0.05) : (l2 + 0.05) / (l1 + 0.05);
  return contrast >= 2.8 ? `#${hex}` : "hsl(var(--ctp-text))";
};

/** A tool's logo: its brand glyph, or the semantic icon the data picked. Always
 *  decorative and always in the same 24x24 box, so names line up across tiles. */
const SkillGlyph = ({ icon, className }: { icon: SkillIcon; className?: string }) =>
  "brand" in icon ? (
    <svg
      viewBox="0 0 24 24"
      className={className}
      /* A style declaration, not a presentation attribute: only CSS resolves the
         `hsl(var(--ctp-text))` fallback for brand colours that are too dark. */
      style={{ fill: fillFor(brandLogos[icon.brand].hex) }}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={brandLogos[icon.brand].path} />
    </svg>
  ) : (
    <icon.lucide className={className} aria-hidden="true" />
  );

export default SkillGlyph;
