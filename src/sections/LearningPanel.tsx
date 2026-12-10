import { GraduationCap, RefreshCw } from "lucide-react";

import PanelHeader from "@/components/PanelHeader";
import { learningFocus, profile, projects } from "@/data/portfolio";

const LearningPanel = () => (
  <div>
    <PanelHeader
      title="Learning"
      description="Where I study, what I keep practising, and what I am building right now."
    />

    <div className="grid gap-6 md:grid-cols-2">
      <section aria-labelledby="education" className="border border-ctp-surface1 bg-ctp-surface0 p-5">
        <h3 id="education" className="flex items-center gap-2 text-base font-semibold text-ctp-text">
          <GraduationCap className="h-5 w-5 text-ctp-lavender" aria-hidden="true" />
          Education
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-ctp-subtext1">{profile.education}</p>
        <p className="mt-3 text-sm text-ctp-subtext0">Major: Network and Information Security — VKU.</p>
      </section>

      <section aria-labelledby="currently-learning" className="border border-ctp-surface1 bg-ctp-surface0 p-5">
        <h3 id="currently-learning" className="text-base font-semibold text-ctp-text">
          Currently learning
        </h3>
        <ul className="mt-3 space-y-2">
          {learningFocus.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-ctp-subtext1">
              <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-ctp-lavender" />
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>

    <section aria-labelledby="building" className="mt-6 border border-ctp-surface1 bg-ctp-surface0 p-5">
      <h3 id="building" className="flex items-center gap-2 text-base font-semibold text-ctp-text">
        <RefreshCw className="h-5 w-5 text-ctp-blue" aria-hidden="true" />
        Currently building
      </h3>
      <ul className="mt-4 divide-y divide-ctp-surface1">
        {projects.map((project) => (
          <li key={project.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ctp-text transition-colors hover:text-ctp-blue"
            >
              {project.title}
              <span className="sr-only"> (opens the repository in a new tab)</span>
            </a>
            <span className="text-xs text-ctp-overlay2">
              {project.category}
              {project.status ? ` · ${project.status}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default LearningPanel;
