import SocialLinks from "@/components/SocialLinks";
import { profile } from "@/data/portfolio";

const SiteFooter = () => (
  <footer className="border-t border-ctp-surface0 bg-ctp-mantle">
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 md:gap-x-16">
      <div>
        <p className="text-base font-semibold text-ctp-text">{profile.name}</p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-ctp-subtext0">{profile.tagline}</p>
      </div>

      <div className="md:justify-self-end">
        <h2 className="text-sm font-semibold text-ctp-text">Connect</h2>
        <SocialLinks variant="icons" className="mt-2" />
      </div>
    </div>

    <div className="border-t border-ctp-surface0">
      <div className="mx-auto max-w-6xl px-4 py-5 text-sm text-ctp-overlay2 sm:px-6">
        <p>© {new Date().getFullYear()} {profile.name} | VKU Network Engineers</p>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
