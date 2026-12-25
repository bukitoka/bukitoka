import { Mail } from "lucide-react"
import { EmailLink } from "@/components/contact"
import { SectionLabel } from "@/components/sections/section-label"
import { GitHubIcon, LinkedInIcon } from "@/components/social-icons"

// Each habit is backed by a job listed further down.
const habits = [
  {
    verb: "Build it",
    proof:
      "WineAdore’s wine shop, started from scratch, with corkage and a wine cellar.",
  },
  {
    verb: "Keep it running",
    proof:
      "Career site upkeep and DevOps help at Jobseeker. Production fixes after launch at MKM Honda.",
  },
  {
    verb: "Leave it usable",
    proof:
      "Tests and documentation for the daily warehouse work at Grune Technology.",
  },
]

export function AboutSection() {
  return (
    <section id="about" data-waypoint="About" className="py-12 md:py-24">
      <SectionLabel number="02">How I work</SectionLabel>
      <h2
        data-layer
        className="max-w-4xl pb-2 font-heading text-4xl sm:text-5xl leading-[1.05] tracking-[-0.055em] md:text-6xl"
      >
        The release isn’t the end of the job.
      </h2>
      <ul className="mt-8 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-10">
        {habits.map((habit) => (
          <li key={habit.verb} data-layer>
            <h3 className="font-heading text-2xl tracking-tight">
              {habit.verb}
            </h3>
            <p className="mt-2 max-w-sm leading-relaxed text-muted-foreground">
              {habit.proof}
            </p>
          </li>
        ))}
      </ul>
      <div data-layer className="mt-6 flex gap-3 md:mt-10">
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
    </section>
  )
}
