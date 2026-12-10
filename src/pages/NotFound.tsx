import { Link } from "react-router-dom";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <SiteHeader />
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm text-ctp-lavender">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ctp-text">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-ctp-subtext1">
          The page you are looking for does not exist. It may have been moved, or the link is incorrect.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/">Back to profile</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/portfolio">Open portfolio</Link>
          </Button>
        </div>
      </div>
    </main>
    <SiteFooter />
  </div>
);

export default NotFound;
