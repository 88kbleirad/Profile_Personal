import { socials } from "@/data/portfolio";
import { cn } from "@/lib/utils";

type SocialLinksProps = {
  /** chips: bordered card with platform name, handle and icon · icons: icon-only Mocha colour block */
  variant?: "chips" | "icons";
  className?: string;
};

const SocialLinks = ({ variant = "chips", className }: SocialLinksProps) => {
  if (variant === "icons") {
    return (
      <ul className={cn("flex flex-nowrap items-center gap-x-3", className)}>
        {socials.map(({ label, href, icon: Icon, background }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} (opens in a new tab)`}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center text-ctp-crust transition hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-text",
                background,
              )}
            >
              <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {socials.map(({ label, handle, href, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border border-ctp-surface1 bg-ctp-surface0 px-3 py-2 text-sm transition-colors hover:border-ctp-blue"
          >
            <Icon className="h-4 w-4 shrink-0 text-ctp-blue" aria-hidden="true" />
            <span className="font-medium text-ctp-text">{label}</span>
            <span className="text-ctp-overlay2">{handle}</span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
};

export default SocialLinks;
