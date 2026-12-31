import localFont from "next/font/local"

// One variable family for text and headings. Its optical size axis follows the
// type size, so large headings tighten up on their own.
export const bricolage = localFont({
  src: "./fonts/BricolageGrotesque.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
})
