import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TabNav from "@/components/TabNav";
import TabPanelStage from "@/components/TabPanelStage";
import { tabIds, type TabId } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const isTabId = (value: string | null): value is TabId => value !== null && tabIds.includes(value as TabId);

const Portfolio = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const active: TabId = isTabId(requestedTab) ? requestedTab : "about";
  const reduceMotion = usePrefersReducedMotion();

  // Unknown ?tab= value: normalise the URL once, without adding a history entry.
  useEffect(() => {
    if (requestedTab !== null && !isTabId(requestedTab)) {
      setSearchParams({ tab: "about" }, { replace: true });
    }
  }, [requestedTab, setSearchParams]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader>
        <TabNav active={active} />
      </SiteHeader>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <TabPanelStage requested={active} reduceMotion={reduceMotion} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};

export default Portfolio;