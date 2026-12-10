import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/data/portfolio";

const SiteHeader = ({ children }: { children?: ReactNode }) => (
  <header className="sticky top-0 z-50 border-b border-ctp-surface0 bg-ctp-mantle/95 backdrop-blur">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
      <Link
        to="/"
        className="inline-flex min-h-11 items-center text-base font-semibold tracking-tight text-ctp-text transition-colors hover:text-ctp-lavender"
      >
        {profile.name}
        <span className="sr-only"> — home</span>
      </Link>
      <div className="flex items-center gap-3">
        {children}
        <ThemeToggle />
      </div>
    </div>
  </header>
);

export default SiteHeader;
