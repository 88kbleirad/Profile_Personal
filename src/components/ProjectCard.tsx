import { useState } from "react";
import { Github } from "lucide-react";

import type { Project } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const ProjectCard = ({ project }: { project: Project }) => {
  const { name, title, category, description, url, tech, icon: Icon, image, imageAlt, imageFit = "cover", status } =
    project;
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(image) && !imageFailed;

  return (
    <article className="flex h-full flex-col border border-ctp-surface1 bg-ctp-surface0 transition-colors hover:border-ctp-blue">
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-ctp-surface1 bg-ctp-crust">
        {showImage ? (
          <img
            src={image}
            alt={imageAlt ?? ""}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className={cn("h-full w-full", imageFit === "contain" ? "object-contain p-2" : "object-cover")}
          />
        ) : (
          <Icon className="h-10 w-10 text-ctp-blue" aria-hidden="true" />
        )}
        <span className="absolute left-0 top-0 bg-ctp-base/90 px-2 py-1 text-xs text-ctp-subtext0">{category}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-lg font-semibold leading-tight">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ctp-text transition-colors hover:text-ctp-blue"
            >
              {title}
              <span className="sr-only"> (opens the repository in a new tab)</span>
            </a>
          </h3>
          {status ? (
            <span className="border border-ctp-yellow/40 bg-ctp-yellow/10 px-2 py-0.5 text-xs text-ctp-yellow">{status}</span>
          ) : null}
        </div>

        <p className="text-sm leading-relaxed text-ctp-subtext1">{description}</p>

        <ul className="flex flex-wrap gap-2">
          {tech.map((item) => (
            <li key={item} className="border border-ctp-surface1 bg-ctp-surface1/40 px-2 py-1 text-xs text-ctp-subtext0">
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ctp-surface1 pt-3">
          <span className="truncate font-mono text-xs text-ctp-overlay2">{name}</span>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 shrink-0 items-center gap-2 text-sm font-medium text-ctp-blue transition-colors hover:text-ctp-lavender"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            Source code
            <span className="sr-only"> for {title} (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
