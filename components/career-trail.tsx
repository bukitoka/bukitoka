// Oldest first: each step sits a little further along, like the climb below it.
const stops = [
  {
    year: "2021",
    work: "Loan forms and customer records",
    at: "MKM Honda",
    step: "",
  },
  {
    year: "2024",
    work: "Warehouse spreadsheets",
    at: "Grune Technology",
    step: "sm:pl-6",
  },
  {
    year: "2024",
    work: "Career sites and DevOps",
    at: "Jobseeker Company",
    step: "sm:pl-12",
  },
  {
    year: "2025",
    work: "A wine shop from scratch",
    at: "WineAdore",
    step: "sm:pl-18",
  },
]

export function CareerTrail() {
  return (
    <ol aria-label="The route so far" className="space-y-6 lg:space-y-8">
      {stops.map((stop) => (
        <li
          key={stop.at}
          className={`grid grid-cols-[4rem_1fr] items-baseline gap-4 ${stop.step}`}
        >
          <span className="font-mono text-xs tracking-wider text-muted-foreground">
            {stop.year}
          </span>
          <span>
            <span className="block font-heading text-2xl leading-tight tracking-tight">
              {stop.work}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {stop.at}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
