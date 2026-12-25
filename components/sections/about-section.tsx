import { Mail } from "lucide-react"
import { EmailLink } from "@/components/contact"
import { SectionLabel } from "@/components/sections/section-label"
import { GitHubIcon, LinkedInIcon } from "@/components/social-icons"

export function AboutSection() {
  return (
    <section id="about" data-waypoint="About" className="py-12 md:py-24">
      <SectionLabel number="02">What stayed the same</SectionLabel>
      <div className="grid gap-9 md:gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <h2
          data-layer
          className="pb-2 font-heading text-4xl sm:text-5xl leading-[1.05] tracking-[-0.055em] md:text-6xl"
        >
          Someone has to
          <br />
          use this tomorrow.
        </h2>
        <div className="min-w-0">
          <p
            data-layer
            className="max-w-xl leading-relaxed text-muted-foreground"
          >
            At MKM Honda, that meant moving customer records and loan workflows
            off paper. At Grune, it meant turning stock and delivery tracking
            into a warehouse app.
          </p>
          <p
            data-layer
            className="mt-5 max-w-xl leading-relaxed text-muted-foreground"
          >
            The release wasn’t the end of the job. There were reports to get
            right and production issues to fix. That’s the part of building
            software I keep coming back to.
          </p>
          <div data-layer className="mt-6 flex gap-3">
            <a
              href="https://github.com/bukitoka"
              aria-label="GitHub profile"
              className="grid size-11 place-items-center transition-colors hover:bg-muted"
            >
              <GitHubIcon />
            </a>
            <a
              href="https://linkedin.com/in/kusumajy"
              aria-label="LinkedIn profile"
              className="grid size-11 place-items-center transition-colors hover:bg-muted"
            >
              <LinkedInIcon />
            </a>
            <EmailLink
              aria-label="Email Kusuma"
              className="grid size-11 place-items-center transition-colors hover:bg-muted"
            >
              <Mail size={20} />
            </EmailLink>
          </div>
        </div>
      </div>
    </section>
  )
}
