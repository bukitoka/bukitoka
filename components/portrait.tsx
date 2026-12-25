import Image from "next/image"

export function Portrait() {
  return (
    <figure className="mx-auto w-full max-w-56 sm:max-w-sm lg:mr-0 lg:max-w-sm">
      <div className="relative">
        <Image
          src="/portrait.jpeg"
          alt="I Ketut Kusumajaya, full-stack engineer based in Bali"
          width={362}
          height={429}
          sizes="(max-width: 639px) 224px, 448px"
          loading="eager"
          fetchPriority="high"
          className="aspect-square w-full object-cover transition-[filter] duration-700 sm:grayscale sm:hover:grayscale-0"
        />
        <div
          aria-hidden="true"
          data-profile-badge
          className="absolute -bottom-2 -right-2 grid size-14 place-items-center rounded-full border-4 border-background bg-brand-300 font-heading text-2xl text-brand-900 sm:-bottom-5 sm:-right-3 sm:size-24 sm:border-8 sm:text-4xl md:-right-5"
        >
          k.
        </div>
      </div>
      <figcaption className="mt-4 text-sm text-muted-foreground">
        I Ketut Kusumajaya.
      </figcaption>
    </figure>
  )
}
