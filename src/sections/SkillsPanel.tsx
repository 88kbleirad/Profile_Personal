import PanelHeader from "@/components/PanelHeader";
import SkillGlyph from "@/components/icons/SkillGlyph";
import { skillGroups } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/** One card per group, the sub-groups labelled inside, every tool its own tile:
 *  logo or semantic icon left, name right — nothing hidden, names wrap freely. */
const SkillsPanel = () => (
  <div>
    <PanelHeader
      title="Skills"
      description="Comprehensive toolkit for modern network engineering and infrastructure management."
    />

    <ul className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {skillGroups.map(({ title, icon: GroupIcon, accent, subGroups }) => (
        <li key={title} className="border border-ctp-surface1 bg-ctp-surface0 p-5">
          <div className="flex items-center gap-3">
            <GroupIcon className={cn("h-6 w-6 shrink-0", accent)} aria-hidden="true" />
            <h3 className="text-base font-semibold text-ctp-text">{title}</h3>
          </div>

          <div className="mt-4 space-y-4">
            {subGroups.map((subGroup) => (
              <div key={subGroup.title}>
                <h4 className="text-xs font-medium text-ctp-subtext0">{subGroup.title}</h4>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {subGroup.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex max-w-full min-w-0 items-center gap-2 border border-ctp-surface1/60 bg-ctp-mantle px-2.5 py-1.5 text-sm text-ctp-text transition-colors duration-tab hover:border-ctp-surface1"
                    >
                      <SkillGlyph icon={item.icon} className="h-6 w-6 shrink-0 text-ctp-subtext0" />
                      <span className="min-w-0 break-words">{item.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default SkillsPanel;
