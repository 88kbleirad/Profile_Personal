import { ArrowRight, FolderGit2 } from "lucide-react";
import { Link } from "react-router-dom";

import ProjectCard from "@/components/ProjectCard";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SocialLinks from "@/components/SocialLinks";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { featuredProjectIds, profile, projects } from "@/data/portfolio";

const featured = projects.filter((project) => featuredProjectIds.includes(project.id));

const Profile = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <SiteHeader>
      <nav aria-label="Main">
        <Link
          to="/portfolio"
          className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-ctp-subtext1 transition-colors hover:text-ctp-lavender"
        >
          Portfolio
        </Link>
      </nav>
    </SiteHeader>

    <main className="flex-1">
      <section className="flex items-center py-10 md:min-h-[50vh] md:py-8">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ctp-lavender">{profile.role}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-ctp-text sm:text-5xl">{profile.name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ctp-subtext1">{profile.tagline}</p>

            <ul className="mt-5 flex flex-wrap gap-2">
              {profile.focusAreas.map((area) => (
                <li key={area} className="border border-ctp-surface1 bg-ctp-surface0 px-3 py-1 text-sm text-ctp-subtext0">
                  {area}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/portfolio">
                  Explore portfolio
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/portfolio?tab=projects">
                  <FolderGit2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  Projects
                </Link>
              </Button>
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-x-4">
              <h2 className="text-sm font-semibold text-ctp-text">Find me online</h2>
              <SocialLinks variant="icons" />
            </div>
          </div>

          <Avatar className="order-first h-36 w-36 border-2 border-ctp-surface1 md:order-last md:h-48 md:w-48">
            <AvatarImage src={profile.avatarUrl} alt={profile.name} />
            <AvatarFallback className="bg-ctp-surface0 text-3xl font-bold text-ctp-blue">
              {profile.avatarFallback}
            </AvatarFallback>
          </Avatar>
        </div>
      </section>

      <section aria-labelledby="selected-work" className="border-t border-ctp-surface0 py-12">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="selected-work" className="text-2xl font-semibold tracking-tight text-ctp-text">
                Selected work
              </h2>
              <p className="mt-2 text-sm text-ctp-subtext0">
                A few public repositories. All {projects.length} projects live in the portfolio.
              </p>
            </div>
            <Link
              to="/portfolio?tab=projects"
              className="inline-flex min-h-11 items-center text-sm font-medium text-ctp-blue transition-colors hover:text-ctp-lavender"
            >
              See all projects
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((project) => (
              <li key={project.id} className="h-full">
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
);

export default Profile;
