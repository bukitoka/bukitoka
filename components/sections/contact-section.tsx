import { ArrowUpRight, FileText } from "lucide-react"
import { ContactActions, ContactStarts } from "@/components/contact-actions"
import { GitHubIcon, LinkedInIcon } from "@/components/social-icons"

export function ContactSection() {
  return (
    <section
      id="contact"
      data-waypoint="Contact"
      className="relative isolate mb-6 overflow-hidden px-5 py-10 text-action-foreground [--ring:var(--color-action-foreground)] md:px-12 md:py-8"
    >
      <span
        data-layer
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-[2rem] bg-action"
      />
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-7">
          <h2
            data-layer
            className="pb-2 max-w-3xl font-heading text-[clamp(2.25rem,5.5vw,5rem)] leading-[0.98] tracking-[-0.03em]"
          >
            What are you
            <br />
            working on?
          </h2>
          <p data-layer className="mt-5 max-w-md text-base leading-relaxed">
            A new product, a slow checkout, or a workflow held together by
            spreadsheets. Tell me where you’re stuck.
          </p>
          <ContactActions />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <ContactStarts />
          <div
            data-layer
            className="mt-3 flex flex-wrap gap-x-6 gap-y-2 px-4 text-sm"
          >
            <a
              href="https://github.com/bukitoka"
              className="flex min-h-11 items-center gap-2"
            >
              <GitHubIcon />
              GitHub
              <ArrowUpRight size={14} />
            </a>
            <a
              href="https://linkedin.com/in/kusumajy"
              className="flex min-h-11 items-center gap-2"
            >
              <LinkedInIcon />
              LinkedIn
              <ArrowUpRight size={14} />
            </a>
            <a href="/resume" className="flex min-h-11 items-center gap-2">
              View résumé
              <FileText size={14} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
