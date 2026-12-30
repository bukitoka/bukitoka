import { ArrowDown, ArrowUpRight, FileText } from "lucide-react"
import { CodeSnippet } from "@/components/code-snippet"
import { RotatingRole } from "@/components/rotating-role"
import { HeroTitle } from "@/components/scroll-effects"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  return (
    <section
      data-waypoint="Start"
      className="pb-6 pt-7 sm:pb-10 sm:pt-12 md:pb-16 md:pt-20"
    >
      <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-[1.3fr_0.8fr]">
        <div>
          <div data-layer>
            <RotatingRole />
          </div>
          <div data-layer>
            <HeroTitle />
          </div>
          <div data-layer className="mt-6 max-w-lg md:mt-10">
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              In 2021, I was building tools to move customer records and loan
              applications off paper. Since then, the work has taken me through
              warehouses, career sites, and wine cellars.
            </p>
          </div>
          <div
            data-layer
            className="mt-6 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap md:mt-8"
          >
            <Button asChild variant="outline" className="px-4 sm:px-6">
              <a href="#work">
                Read the work
                <ArrowDown size={16} />
              </a>
            </Button>
            <Button asChild variant="outline" className="px-4 sm:px-6">
              <a href="/resume">
                View résumé
                <FileText size={16} />
              </a>
            </Button>
            <Button
              asChild
              className="group px-4 min-[400px]:col-span-2 sm:px-6"
            >
              <a href="#contact">
                Hire me
                <ArrowUpRight
                  size={16}
                  className="transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                />
              </a>
            </Button>
          </div>
        </div>
        <div
          data-layer
          className="mx-auto w-full min-w-0 max-w-lg lg:ml-auto lg:mr-0 lg:max-w-none lg:pb-2"
        >
          <CodeSnippet />
        </div>
      </div>
    </section>
  )
}
