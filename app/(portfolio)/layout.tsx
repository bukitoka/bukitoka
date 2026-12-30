import type { ReactNode } from "react"
import { ContourBackground } from "@/components/contour-background"

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ContourBackground />
      {children}
    </>
  )
}
