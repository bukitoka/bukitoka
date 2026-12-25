import { SectionLabel } from "@/components/sections/section-label"
import { TechLogo } from "@/components/tech-logo"
import { coreSkills, skills } from "@/data/profile"

/** The layers of an app, top to bottom, with the main tools set large. */
export function SkillsSection() {
  return (
    <section data-waypoint="Skills" className="py-10 md:py-14">
      <SectionLabel number="04">How I build it</SectionLabel>
      <div>
        {skills.map((skill) => {
          const items = skill.items.split(" · ")
          return (
            <div key={skill.title} data-layer>
              <div className="grid gap-x-10 gap-y-4 py-5 md:grid-cols-[16rem_1fr] md:py-7">
                <h3 className="text-base text-muted-foreground md:pt-2">
                  {skill.title}
                </h3>
                <div className="min-w-0">
                  <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 font-heading text-3xl tracking-tight md:text-5xl">
                    {items
                      .filter((name) => coreSkills.includes(name))
                      .map((name) => (
                        <li
                          key={name}
                          className="inline-flex items-center gap-3 *:data-tech-logo:size-6 md:*:data-tech-logo:size-9"
                        >
                          <TechLogo name={name} />
                          <span>{name}</span>
                        </li>
                      ))}
                  </ul>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {items
                      .filter((name) => !coreSkills.includes(name))
                      .join(", ")}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
