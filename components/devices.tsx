import Image from "next/image"

type Shot = { src: string; alt: string; bar?: string }

/** Whether a slide is on screen or one step from it, counting the wrap. */
const near = (index: number, active: number, count: number) =>
  [0, 1, count - 1].includes((index - active + count) % count)

/**
 * A project shown on the machines it runs on, drawn in CSS so it scales with
 * its column. Sizes are in cqw, a share of the frame's own width.
 */
export function Devices({
  shots,
  active = 0,
  phone,
}: {
  shots: Shot[]
  active?: number
  phone?: Shot
}) {
  return (
    <div className="@container relative">
      <div className={phone ? "w-[90%]" : "w-full"}>
        {/* MacBook lid: the notch sits in a black strip above the page */}
        <div className="mx-[7%] rounded-t-[2.2cqw] border border-white/15 bg-neutral-950 p-[1cqw] pb-[1.6cqw]">
          <div className="overflow-hidden rounded-t-[1cqw] bg-black">
            <div aria-hidden="true" className="flex h-[1.8cqw] justify-center">
              <span className="relative h-full w-[13%] rounded-b-[0.8cqw] bg-neutral-950">
                <span className="absolute top-1/2 left-1/2 size-[0.6cqw] -translate-1/2 rounded-full bg-neutral-700" />
              </span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden bg-muted">
              <div
                className="flex h-full transition-transform duration-700 ease-in-out motion-reduce:transition-none"
                style={{ transform: `translateX(-${active * 100}%)` }}
              >
                {shots.map((shot, index) => (
                  <div
                    key={shot.src}
                    aria-hidden={index !== active}
                    className="relative h-full w-full shrink-0"
                  >
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      sizes="(max-width: 1023px) 85vw, 45vw"
                      // The neighbours are fetched early, so none slides in blank.
                      loading={
                        near(index, active, shots.length) ? "eager" : "lazy"
                      }
                      className="object-cover object-top"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* MacBook base, with the notch for opening the lid */}
        <div
          aria-hidden="true"
          className="relative h-[2cqw] rounded-t-[0.3cqw] rounded-b-[1.6cqw] bg-linear-to-b from-neutral-300 to-neutral-500 dark:from-neutral-500 dark:to-neutral-700"
        >
          <div className="mx-auto h-[0.8cqw] w-[14%] rounded-b-[0.8cqw] bg-neutral-400 dark:bg-neutral-600" />
        </div>
      </div>
      {phone && <IPhone15 shot={phone} />}
    </div>
  )
}

// Left: action switch and volume. Right: side button. Placed as on the handset.
const buttons = [
  "-left-[0.55cqw] top-[17%] h-[4%]",
  "-left-[0.55cqw] top-[24%] h-[8%]",
  "-left-[0.55cqw] top-[34%] h-[8%]",
  "-right-[0.55cqw] top-[28%] h-[12%]",
]

/** iPhone 15: a 393 by 852 screen with the Dynamic Island. */
function IPhone15({ shot }: { shot: Shot }) {
  return (
    <div className="absolute right-[0.6cqw] bottom-0 w-[21%] rounded-[4cqw] border border-neutral-400 bg-neutral-950 p-[0.7cqw] shadow-xl dark:border-neutral-500">
      {buttons.map((place) => (
        <span
          key={place}
          aria-hidden="true"
          className={`absolute w-[0.55cqw] rounded-full bg-neutral-400 dark:bg-neutral-500 ${place}`}
        />
      ))}
      <div
        className="relative aspect-[393/852] overflow-hidden rounded-[3.2cqw] bg-black"
        style={{ backgroundColor: shot.bar }}
      >
        {/* Status bar, 54 of 852 points, in the colour of the page below it */}
        <div aria-hidden="true" className="relative h-[6.34%]">
          <span className="absolute top-[20%] left-1/2 h-[68%] w-[32%] -translate-x-1/2 rounded-full bg-black" />
        </div>
        <div className="relative h-[93.66%]">
          <Image
            src={shot.src}
            alt={shot.alt}
            fill
            sizes="(max-width: 1023px) 20vw, 12vw"
            className="object-cover object-top"
          />
        </div>
      </div>
    </div>
  )
}
