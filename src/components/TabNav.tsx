import { Link } from "react-router-dom";

import { tabs, type TabId } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const TabNav = ({ active }: { active: TabId }) => (
  <nav aria-label="Portfolio sections" className="w-full md:w-auto">
    <ul className="flex flex-wrap items-center gap-1">
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = id === active;
        return (
          <li key={id}>
            <Link
              to={`/portfolio?tab=${id}`}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 border-b-2 px-2.5 py-2 text-sm transition-colors duration-tab sm:px-3",
                isActive
                  ? "border-ctp-lavender bg-ctp-surface0 text-ctp-text"
                  : "border-transparent text-ctp-subtext1 hover:bg-ctp-surface0/60 hover:text-ctp-text",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors duration-tab",
                  isActive ? "text-ctp-lavender" : "text-ctp-overlay1",
                )}
                aria-hidden="true"
              />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  </nav>
);

export default TabNav;
