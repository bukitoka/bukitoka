import { ExperienceStep } from "@/components/experience-step"
import { SectionLabel } from "@/components/sections/section-label"
import { experience } from "@/data/profile"
import { resume } from "@/data/resume"

export function ExperienceSection() {
  return (
    <section
      id="experience"
      data-waypoint="Experience"
      className="py-12 md:py-24"
    >
      <SectionLabel number="03">The longer version</SectionLabel>
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="self-start lg:sticky lg:top-24">
          <h2
            data-layer
            className="pb-2 font-heading text-4xl sm:text-5xl tracking-[-0.025em] md:text-6xl"
          >
            How one role
            <br />
            led to the next.
          </h2>
        </div>
        <div>
          {experience.map((job, i) => (
            <ExperienceStep key={job.company} index={i}>
              <div data-layer>
                <details className="group py-4 md:py-5" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4">
                    <div>
                      <p className="mb-2 font-mono text-[11px] tracking-wider text-muted-foreground">
                        {job.date.replaceAll("—", "/")}
                      </p>
                      <h3 className="font-heading text-2xl tracking-tight">
                        {job.company}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {job.role}
                      </p>
                    </div>
                    <span
                      className="mt-5 text-2xl text-muted-foreground transition-transform group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground">
                    {job.description}
                  </p>
                </details>
              </div>
            </ExperienceStep>
          ))}
          <ExperienceStep index={experience.length}>
            <div data-layer>
              <article className="py-4 md:py-5">
                <p className="mb-2 font-mono text-[11px] tracking-wider text-muted-foreground">
                  {resume.education.period}
                </p>
                <h3 className="font-heading text-2xl tracking-tight">
                  {resume.education.school}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {resume.education.degree}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {resume.education.result}
                </p>
              </article>
            </div>
          </ExperienceStep>
        </div>
      </div>
    </section>
  )
}
