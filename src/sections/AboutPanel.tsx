import { GraduationCap, Mail, MapPin } from "lucide-react";

import PanelHeader from "@/components/PanelHeader";
import { profile } from "@/data/portfolio";

const AboutPanel = () => (
  <div>
    <PanelHeader
      title="About me"
      description="Network engineer passionate about building robust and secure network infrastructure."
    />

    <div className="grid gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-ctp-subtext1">{profile.bio}</p>
        <p className="border-l-2 border-ctp-lavender pl-4 text-sm italic leading-relaxed text-ctp-subtext0">
          {profile.education}
        </p>

        <div>
          <h3 className="text-sm font-semibold text-ctp-text">Focus areas</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {profile.focusAreas.map((area) => (
              <li key={area} className="border border-ctp-surface1 bg-ctp-surface0 px-3 py-1 text-sm text-ctp-subtext0">
                {area}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <dl className="h-fit space-y-3 border border-ctp-surface1 bg-ctp-surface0 p-5 text-sm">
        <div>
          <dt className="text-ctp-overlay2">Role</dt>
          <dd className="mt-1 text-ctp-text">{profile.role}</dd>
        </div>
        <div>
          <dt className="text-ctp-overlay2">
            <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Location
          </dt>
          <dd className="mt-1 text-ctp-text">{profile.location}</dd>
        </div>
        <div>
          <dt className="text-ctp-overlay2">
            <Mail className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Email
          </dt>
          <dd className="mt-1">
            <a href={`mailto:${profile.email}`} className="break-all text-ctp-blue transition-colors hover:text-ctp-lavender">
              {profile.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-ctp-overlay2">
            <GraduationCap className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Education
          </dt>
          <dd className="mt-1 text-ctp-text">VKU — Network and Information Security</dd>
        </div>
      </dl>
    </div>
  </div>
);

export default AboutPanel;
