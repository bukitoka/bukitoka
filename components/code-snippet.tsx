const code = `# what do you need?
def handle(problem: str) -> str:
    match problem:
        case "paper forms":
            return "a web app"
        case "spreadsheets":
            return "a real database"
        case "copy and paste":
            return "an automation"
        case "slow checkout":
            return "faster pages"
        case _:
            return "let’s talk"`

// Comments, strings, then keywords: the three things worth telling apart here.
const token = /(#.*|"[^"]*"|\b(?:def|match|case|return)\b)/

function colour(part: string) {
  if (part.startsWith("#")) return "text-brand-400"
  if (part.startsWith('"')) return "text-action"
  if (token.test(part)) return "text-brand-300"
}

/** A terminal window, dark in both themes, printing the file. */
export function CodeSnippet() {
  return (
    <figure className="overflow-hidden rounded-xl border border-white/10 bg-brand-900 text-brand-100 shadow-xl">
      <figcaption className="grid grid-cols-[3rem_1fr_3rem] items-center bg-white/5 px-4 py-2.5 font-mono text-xs text-brand-300">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-center">kusuma — zsh</span>
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-relaxed sm:px-6 sm:py-5 sm:text-sm">
        <span className="text-brand-300">$ </span>cat problems.py{"\n"}
        <code>
          {code.split(token).map((part, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
            <span key={index} className={colour(part)}>
              {part}
            </span>
          ))}
        </code>
        {"\n"}
        <span aria-hidden="true">
          <span className="text-brand-300">$ </span>
          <span className="inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] bg-brand-100 motion-safe:animate-pulse" />
        </span>
      </pre>
    </figure>
  )
}
