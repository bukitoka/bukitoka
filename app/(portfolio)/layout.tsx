import type { ReactNode } from "react"
import { GridBackground } from "@/components/grid-background"

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <GridBackground />
      {children}
    </>
  )
}
