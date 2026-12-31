import { ArrowUpRight, Mail } from "lucide-react"
import { EmailLink } from "@/components/contact"
import { SectionLabel } from "@/components/sections/section-label"
import { GitHubIcon, LinkedInIcon } from "@/components/social-icons"
import { Button } from "@/components/ui/button"

// The pitch is about the reader's problem, not the tools or past projects.
const reasons = [
  {
    gain: "I start with what’s wrong",
    proof:
      "Before picking any tool, I ask what is slowing you down and who it affects.",
  },
  {
    gain: "The fix fits the problem",
    proof:
      "That might be something new, a small automation, or a repair to what you already have.",
  },
  {
    gain: "Solved means it keeps working",
    proof:
      "I stay for what comes up after launch, and leave notes your team can follow.",
  },
]

export function AboutSection() {
  return (
    <section id="about" data-waypoint="About" className="py-12 md:py-24">
      <SectionLabel number="02">Why hire me</SectionLabel>
      <h2
        data-layer
        className="max-w-4xl text-balance pb-2 font-heading text-4xl sm:text-5xl leading-[1.05] tracking-[-0.025em] md:text-6xl"
      >
        You bring the problem. I work out the tech.
      </h2>
      <p data-layer className="mt-4 max-w-2xl text-lg leading-relaxed md:mt-6">
        You don’t need to know what to build. Tell me what isn’t working, and
        technology is how we fix it.
      </p>
      <ul className="mt-8 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-10">
        {reasons.map((reason) => (
          <li key={reason.gain} data-layer>
            <h3 className="font-heading text-2xl tracking-tight">
              {reason.gain}
            </h3>
            <p className="mt-2 max-w-sm leading-relaxed text-muted-foreground">
              {reason.proof}
            </p>
          </li>
        ))}
      </ul>
      <div
        data-layer
        className="mt-6 flex flex-wrap items-center gap-3 md:mt-10"
      >
        <Button asChild className="mr-3 px-6">
          <a href="#contact">
            Tell me what you need
            <ArrowUpRight size={16} />
          </a>
        </Button>
        <a
          href="https://github.com/bukitoka"
          aria-label="GitHub profile"
          className="grid size-11 place-items-center rounded-full transition-colors hover:bg-muted"
        >
          <GitHubIcon />
        </a>
        <a
          href="https://linkedin.com/in/kusumajy"
          aria-label="LinkedIn profile"
          className="grid size-11 place-items-center rounded-full transition-colors hover:bg-muted"
        >
          <LinkedInIcon />
        </a>
        <EmailLink
          aria-label="Email Kusuma"
          className="grid size-11 place-items-center rounded-full transition-colors hover:bg-muted"
        >
          <Mail size={20} />
        </EmailLink>
      </div>
    </section>
  )
}
