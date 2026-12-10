import PanelHeader from "@/components/PanelHeader";
import ProjectCard from "@/components/ProjectCard";
import { labWork, projects } from "@/data/portfolio";

const ProjectsPanel = () => (
  <div>
    <PanelHeader
      title="Projects"
      description="Public repositories — networking, Linux tooling and Android development. Every card links to its source."
    />

    <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <li key={project.id} className="h-full">
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>

    <section aria-labelledby="lab-work" className="mt-10 border-t border-ctp-surface1 pt-6">
      <h3 id="lab-work" className="text-lg font-semibold text-ctp-text">
        Additional lab work
      </h3>
      <p className="mt-1 text-sm text-ctp-subtext0">Practice topologies and tooling kept from earlier coursework.</p>

      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {labWork.map((lab) => (
          <li key={lab.title} className="border border-ctp-surface1 bg-ctp-surface0 p-5">
            <h4 className="text-base font-semibold text-ctp-text">{lab.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-ctp-subtext1">{lab.description}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {lab.tech.map((item) => (
                <li key={item} className="border border-ctp-surface1 bg-ctp-surface1/40 px-2 py-1 text-xs text-ctp-subtext0">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default ProjectsPanel;
