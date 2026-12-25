import { ArrowUpRight } from "lucide-react"
import Image from "next/image"
import { SectionLabel } from "@/components/sections/section-label"
import { projects } from "@/data/profile"

/** One project to a screen: the screenshot gets the room, the text stays plain. */
export function WorkSection({ index }: { index: number }) {
  const project = projects[index]
  const first = index === 0
  const flipped = index % 2 === 1

  return (
    <section
      id={first ? "work" : undefined}
      data-nav="work"
      data-waypoint={project.name}
      data-tone={project.kind}
      className="py-10 md:py-14"
    >
      {first && (
        <>
          <SectionLabel number="01">What happened next</SectionLabel>
          <h2
            data-layer
            className="mb-8 pb-2 font-heading text-3xl leading-none tracking-[-0.045em] sm:text-4xl md:mb-10"
          >
            From loan forms to wine cellars.
          </h2>
        </>
      )}
      <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div
          data-layer
          className={`min-w-0 lg:col-span-7 ${flipped ? "" : "lg:order-2"}`}
        >
          <a
            href={project.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Visit ${project.name}`}
            data-tone-art
            className="group relative block aspect-[1.35] overflow-hidden bg-muted"
          >
            <Image
              src={project.shot.src}
              alt={project.shot.alt}
              fill
              sizes="(max-width: 1023px) 100vw, 55vw"
              className="object-cover object-top"
            />
          </a>
        </div>
        <div className="min-w-0 lg:col-span-5">
          <h3
            data-layer
            className="font-heading text-6xl text-(--tone) leading-[0.9] tracking-[-0.06em] md:text-7xl xl:text-8xl"
          >
            {project.name}
          </h3>
          <p
            data-layer
            className="mt-3 font-mono text-xs leading-relaxed text-muted-foreground"
          >
            {project.year}, {project.stack.join(", ")}
          </p>
          <p
            data-layer
            className="mt-6 text-xl leading-snug tracking-tight md:text-2xl"
          >
            {project.outcome}
          </p>
          <p
            data-layer
            className="mt-4 text-[15px] leading-relaxed text-muted-foreground"
          >
            {project.description}
          </p>
          <details data-layer className="group/notes mt-3">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-sm">
              Behind the build
              <span
                aria-hidden="true"
                className="text-xl transition-transform group-open/notes:rotate-45"
              >
                +
              </span>
            </summary>
            <ul className="mb-4 list-disc space-y-3 pl-4 text-sm leading-relaxed text-muted-foreground">
              {project.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </details>
          <a
            data-layer
            href={project.href}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-base underline decoration-(--tone) decoration-2 underline-offset-8"
          >
            Explore {project.name}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </article>
    </section>
  )
}
