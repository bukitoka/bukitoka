import { expect, test } from "@playwright/test"
import { reveal } from "../lib/contact"

const openArcade = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: "Take a small detour", exact: true }).click()

test("profile and resume are available without JavaScript", async ({
  browser,
  request,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "paperwork.",
  )
  await expect(
    page
      .locator("#work")
      .getByRole("heading", { name: "WineAdore", exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: /Someone has to/ }),
  ).toBeVisible()
  const response = await request.get("/resume/pdf")
  expect(response.status()).toBe(200)
  expect(response.headers()["content-type"]).toBe("application/pdf")
  expect(response.headers()["content-disposition"]).toContain(
    "Kusuma-Jaya-Resume.pdf",
  )
  const pdf = await response.body()
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
  expect(pdf.toString("latin1")).toMatch(/\/Type \/Pages\s+\/Count 2/)
  expect(pdf.toString("latin1")).toContain("FixelText-Regular")
  expect(pdf.toString("latin1")).toContain("JetBrainsMono-Regular")
  await context.close()
})

test("themes default to device, persist overrides, and follow system changes", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await expect(page.locator("html")).toHaveClass(/light/)
  await expect(
    page.getByRole("button", { name: "Device theme", exact: true }),
  ).toHaveAttribute("aria-pressed", "true")
  await page.emulateMedia({ colorScheme: "dark" })
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.getByRole("button", { name: "light theme", exact: true }).click()
  await expect(page.locator("html")).toHaveClass(/light/)
  await expect(
    page.getByRole("button", { name: "light theme", exact: true }),
  ).toHaveAttribute("aria-pressed", "true")
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/light/)
  await page.getByRole("button", { name: "Device theme", exact: true }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.emulateMedia({ colorScheme: "light" })
  await expect(page.locator("html")).toHaveClass(/light/)
})

test("layouts fit narrow phones through desktop with reduced motion", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 390, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}px`,
    ).toBe(true)
    const clippedHeadings = await page
      .locator("h1, h2, h3")
      .evaluateAll((headings) =>
        headings
          .filter((heading) => {
            const range = document.createRange()
            range.selectNodeContents(heading)
            const text = range.getBoundingClientRect()
            const box = heading.getBoundingClientRect()
            return text.right > box.right + 2 || text.left < box.left - 2
          })
          .map((heading) => heading.textContent),
      )
    expect(clippedHeadings, `clipped headings at ${width}px`).toEqual([])

    const corner = await page
      .locator("[data-profile-badge]")
      .evaluate((badge) => {
        const photo = badge.parentElement?.querySelector("img")
        if (!photo) throw new Error("Profile photo is missing")
        const image = photo.getBoundingClientRect()
        const circle = badge.getBoundingClientRect()
        return {
          right: circle.right - image.right,
          bottom: circle.bottom - image.bottom,
        }
      })
    expect(corner.right).toBeCloseTo(width < 640 ? 8 : width < 768 ? 12 : 20, 0)
    expect(corner.bottom).toBeCloseTo(width < 640 ? 8 : 20, 0)
  }

  const experience = page
    .locator("details")
    .filter({ hasText: "Jobseeker Company" })
  await experience.locator("summary").click()
  await expect(experience).toHaveAttribute("open", "")
  expect(errors).toEqual([])
})

test("the hiker tracks progress, and its stops jump to sections", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const trail = page.getByRole("navigation", {
    name: "Sections along the trail",
  })
  const hiker = page.locator("[data-hiker]")
  const start = (await hiker.boundingBox())?.x ?? 0
  await trail.getByRole("button", { name: "Go to About" }).click()
  await expect(
    trail.getByRole("button", { name: "Go to About" }),
  ).toHaveAttribute("aria-current", "step")
  await expect
    .poll(async () => (await hiker.boundingBox())?.x ?? 0)
    .toBeGreaterThan(start + 100)
  await expect(page.locator("#about")).toBeInViewport()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(trail).toHaveCount(0)
  await expect(page.locator("[data-page]").first()).toHaveCSS("opacity", "1")
})

test("mobile navigation and touch controls are usable without parallax", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 740 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.goto("/")
  const nav = page.getByRole("navigation", { name: "Main navigation" })
  await expect(nav).toBeVisible()
  for (const control of await nav.getByRole("link").all()) {
    expect(
      Math.round((await control.boundingBox())?.height ?? 0),
    ).toBeGreaterThanOrEqual(44)
  }
  for (const control of await page
    .getByRole("group", { name: "Color theme" })
    .getByRole("button")
    .all()) {
    const box = await control.boundingBox()
    expect(Math.round(box?.width ?? 0)).toBeGreaterThanOrEqual(44)
    expect(Math.round(box?.height ?? 0)).toBeGreaterThanOrEqual(44)
  }
  await nav.getByRole("link", { name: "About", exact: true }).click()
  await expect(page).toHaveURL(/#about$/)
  await context.close()
})

test("arcade supports platform movement, jumping, and switching games on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await openArcade(page)
  await page.locator("[data-arcade]").scrollIntoViewIfNeeded()
  await expect(page.locator("[data-whatsapp-link]")).not.toBeVisible()
  const platform = page.getByRole("application", {
    name: "Mini Jump platform game",
    includeHidden: true,
  })
  await expect(platform).toHaveAttribute("data-platform-status", "ready")
  await page
    .getByRole("button", { name: "Start adventure", exact: true })
    .click()
  await expect(platform).toHaveAttribute("data-platform-status", "running")
  const hero = page.locator("[data-platform-player]")
  const before = await hero.getAttribute("transform")
  await page.keyboard.down("ArrowRight")
  await expect.poll(() => hero.getAttribute("transform")).not.toBe(before)
  await page.keyboard.up("ArrowRight")
  await page.keyboard.press("Space")
  await expect
    .poll(async () => {
      const transform = await hero.getAttribute("transform")
      return Number(transform?.match(/translate\([^ ]+ ([^)]+)\)/)?.[1] ?? 216)
    })
    .toBeLessThan(210)
  await page.keyboard.press("p")
  await expect(platform).toHaveAttribute("data-platform-status", "paused")
  await page.getByRole("button", { name: "Arcade Racer", exact: true }).click()
  const racer = page.getByRole("application", {
    name: "Arcade racing game",
    exact: true,
    includeHidden: true,
  })
  await racer.getByRole("button", { name: "Start racing", exact: true }).click()
  await expect(racer).toHaveAttribute("data-race-status", "running")
  await page.getByRole("button", { name: "Mini Jump", exact: true }).click()
  await expect(racer).toHaveAttribute("data-race-status", "paused")
  await expect(platform).toHaveAttribute("data-platform-status", "paused")
  await platform
    .getByRole("button", { name: "Resume adventure", exact: true })
    .first()
    .click()
  await expect(platform).toHaveAttribute("data-platform-status", "running")
  await page
    .getByRole("button", { name: "Take a small detour", exact: true })
    .click()
  await expect(platform).toHaveAttribute("data-platform-status", "paused")
  await expect(platform).not.toBeVisible()
  await expect(page.locator("[data-whatsapp-link]")).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test("project notes reveal the actual engineering work", async ({ page }) => {
  await page.goto("/")
  const wine = page.locator("article").filter({
    has: page.getByRole("heading", { name: "WineAdore", exact: true }),
  })
  await wine.locator("summary").click()
  await expect(wine.getByText(/Custom SSR, code splitting/)).toBeVisible()
  await expect(
    wine.getByRole("link", { name: "Explore WineAdore", exact: true }),
  ).toHaveAttribute("href", "https://wineadore.com")
})

test("the mobile opening leads into the story before the optional playground", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const hero = page.locator("main section").first()
  await expect(hero.getByRole("heading", { level: 1 })).toContainText(
    "with paperwork.",
  )
  await expect(hero).not.toContainText("Full-stack software engineer")
  await expect(hero).not.toContainText("UTC +08:00")
  const read = hero.getByRole("link", { name: "Read the work", exact: true })
  const box = await read.boundingBox()
  expect(box).not.toBeNull()
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThan(740)
  const detour = page.getByRole("button", {
    name: "Take a small detour",
    exact: true,
  })
  await expect(detour).toHaveAttribute("aria-expanded", "false")
  await expect(
    page.getByRole("button", { name: "Mini Jump", exact: true }),
  ).not.toBeVisible()
  await read.click()
  await expect(page).toHaveURL(/#work$/)
  await expect(
    page.getByRole("heading", { name: /From loan forms/ }),
  ).toBeVisible()
  const latest = page.locator("#experience details").first()
  await expect(latest).toContainText("WineAdore")
  await expect(latest).toHaveAttribute("open", "")
})

test("WhatsApp button links to the resume number and stays compact", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  await page.locator("#about").scrollIntoViewIfNeeded()
  const badge = page.getByRole("link", {
    name: "Chat with Kusuma on WhatsApp",
    exact: true,
  })
  await expect(badge).toBeVisible()
  await expect(badge).toHaveAttribute(
    "href",
    `https://wa.me/${reveal("whatsapp")}`,
  )
  await expect(badge).toHaveAttribute("target", "_blank")
  const box = await badge.boundingBox()
  expect(box?.width).toBe(48)
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320)
})

test("background grid animates quietly on desktop and stays static on phones or reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const grid = page.locator("[data-grid-background]")
  const trace = page.locator("[data-grid-trace]").first()
  await expect(grid).toHaveAttribute("aria-hidden", "true")
  await expect(grid).toHaveCSS("pointer-events", "none")
  await expect(trace).toHaveCSS("animation-name", "grid-trace")
  await expect(trace).toHaveCSS("animation-duration", "24s")
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(trace).toHaveCSS("animation-name", "none")
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(trace).toHaveCSS("animation-name", "none")
  await expect(grid).toBeVisible()
  await page.getByRole("link", { name: "Read the work", exact: true }).click()
  await expect(page).toHaveURL(/#work$/)
})

test("navigation animates focus and follows the section being read", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const nav = page.getByRole("navigation", { name: "Main navigation" })
  const about = nav.getByRole("link", { name: "About", exact: true })
  await about.focus()
  await expect(about.locator("[data-nav-indicator]")).toBeVisible()
  await expect(
    nav.getByRole("link", { name: "Let’s talk", exact: true }).locator("svg"),
  ).toHaveClass(/lucide-arrow-up-right/)
  await about.click()
  await expect(about).toHaveAttribute("aria-current", "location")
  await expect(page.locator("header")).toHaveCSS("transform", "none")
  await page.locator("#work").scrollIntoViewIfNeeded()
  await expect(
    nav.getByRole("link", { name: "Selected work", exact: true }),
  ).toHaveAttribute("aria-current", "location")
})

test("Snake Xenzia supports play, scoring, touch steering, pause, and switching detours", async ({
  page,
}) => {
  await page.clock.install()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await openArcade(page)
  await page.getByRole("button", { name: "Snake Xenzia", exact: true }).click()
  const game = page.locator("[data-snake-status]")
  await expect(game).toHaveAttribute("data-snake-status", "ready")
  await page.getByRole("button", { name: "Start game", exact: true }).click()
  await expect(game).toHaveAttribute("data-snake-status", "running")
  await page.clock.runFor(700)
  await expect(game.getByRole("status")).toContainText("Score 1")
  await page.getByRole("button", { name: "Pause game", exact: true }).click()
  await expect(game).toHaveAttribute("data-snake-status", "paused")
  await page.clock.runFor(1000)
  await expect(game).toHaveAttribute("data-snake-status", "paused")
  await page.getByRole("button", { name: "Resume game", exact: true }).click()
  await page.getByRole("button", { name: "Steer up", exact: true }).click()
  await expect(game).toHaveAttribute("data-snake-status", "running")
  await page.clock.runFor(170)
  const best = await game.getByText(/^Best /).textContent()
  await page.getByRole("button", { name: "Mini Jump", exact: true }).click()
  await expect(game).toHaveAttribute("data-snake-status", "paused")
  await page.getByRole("button", { name: "Snake Xenzia", exact: true }).click()
  await page.getByRole("button", { name: "Restart", exact: true }).click()
  await expect(game.getByText(/^Best /)).toHaveText(best ?? "")
  await expect(game.getByRole("status")).toContainText("Score 0")
  await page
    .getByRole("button", { name: "Snake Xenzia game board", exact: true })
    .press("Space")
  await expect(game).toHaveAttribute("data-snake-status", "paused")
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test("hire me leads to contact and both projects show a screenshot", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const hire = page
    .locator("main section")
    .first()
    .getByRole("link", { name: "Hire me", exact: true })
  await expect(hire).toHaveAttribute("href", "#contact")
  await expect(hire).toHaveCSS("background-color", "rgb(231, 180, 90)")
  await expect(
    page.locator("header").getByRole("link", { name: "Hire me", exact: true }),
  ).toBeVisible()
  const storefront = page.getByRole("img", {
    name: "WineAdore shop page with wine type and price filters",
    exact: true,
  })
  await storefront.scrollIntoViewIfNeeded()
  await expect(storefront).toBeVisible()
  await expect(
    page.getByRole("img", {
      name: "AutoCRM dashboard with pipeline and follow-ups",
      exact: true,
    }),
  ).toBeVisible()
  await hire.click()
  await expect(page).toHaveURL(/#contact$/)
  await expect(page.locator("#contact").getByRole("heading")).toBeVisible()
})

test("headings are in place at load and the role stops on full-stack", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  for (const heading of await page.locator("h1, h1 span, main h2").all()) {
    await expect(heading).toHaveCSS("transform", "none")
    await expect(heading).toHaveCSS("opacity", "1")
  }
  const role = page.locator("main section p[aria-hidden]").first()
  await expect(role).toContainText("frontend engineer")
  await page.waitForTimeout(5000)
  await expect(role).toHaveText(/full-stack engineer\.$/)
})

test("resume stays light, works without JavaScript, and generates a fresh PDF download", async ({
  browser,
  request,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await page.goto("/resume")
  await expect(page.locator("[data-resume]")).toHaveCSS(
    "background-color",
    "rgb(239, 248, 241)",
  )
  await expect(page.locator("[data-resume]")).toHaveCSS(
    "color",
    "rgb(5, 31, 32)",
  )
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "I Ketut Kusumajaya",
  )
  for (const name of [
    "Summary",
    "Work Experience",
    "Projects",
    "Skills",
    "Education",
    "Certifications",
    "Languages",
  ]) {
    await expect(
      page.getByRole("heading", { level: 2, name, exact: true }),
    ).toBeVisible()
  }
  await expect(page.locator("main")).toContainText("May 2025 – Sep 2026")
  await expect(page.locator("main")).not.toContainText("A practical toolkit")
  await expect(
    page.getByRole("heading", { name: "WineAdore", exact: true }),
  ).toHaveCount(2)
  await expect(
    page.getByRole("heading", { name: "MKM Honda", exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole("link", { name: "Download PDF", exact: true }),
  ).toHaveAttribute("href", "/resume/pdf")
  await expect(
    page.getByRole("link", {
      name: "Chat with Kusuma on WhatsApp",
      exact: true,
    }),
  ).toHaveCount(0)
  await expect(page.locator("[data-grid-background]")).toHaveCount(0)
  await expect(page.locator("main")).not.toContainText("yopmail")
  await expect(page.locator("main")).not.toContainText("Password")
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  expect((await request.get("/Kusuma_resume.pdf")).status()).toBe(404)
  await context.close()
})

test("viewing the light resume preserves the portfolio theme and the download works", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "dark theme", exact: true }).click()
  await page
    .locator("main section")
    .first()
    .getByRole("link", { name: "View résumé", exact: true })
    .click()
  await expect(page).toHaveURL(/\/resume$/)
  await expect(page.locator("[data-resume]")).toHaveCSS(
    "background-color",
    "rgb(239, 248, 241)",
  )
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Download PDF", exact: true }).click(),
  ])
  expect(download.suggestedFilename()).toBe("Kusuma-Jaya-Resume.pdf")
  expect(await download.failure()).toBeNull()
  await page.getByRole("link", { name: "Back to profile", exact: true }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)
})

test("experience timeline follows scrolling, replays, and respects reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const entries = page.locator("[data-experience-entry]")
  const progress = page.locator("[data-experience-progress]").first()
  const scale = () =>
    progress.evaluate(
      (element) => new DOMMatrix(getComputedStyle(element).transform).m22,
    )

  await expect(entries).toHaveCount(5)
  await expect(entries.first()).toContainText("WineAdore")
  await expect(entries.last()).toContainText("ITB STIKOM Bali")
  await expect(page.locator("#experience details").first()).not.toContainText(
    "Laravel",
  )
  await expect.poll(scale).toBeLessThan(0.01)
  const arrive = () =>
    page
      .locator("[data-scene]")
      .nth(4)
      .evaluate((scene: HTMLElement) =>
        window.scrollTo({
          top: scene.offsetTop + Number(scene.dataset.rest),
          behavior: "instant",
        }),
      )
  await arrive()
  await expect.poll(scale).toBeGreaterThan(0.9)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
  await expect.poll(scale).toBeLessThan(0.01)
  await arrive()
  await expect.poll(scale).toBeGreaterThan(0.9)

  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const line of await page.locator("[data-experience-progress]").all()) {
    await expect(line).toHaveCSS("transform", "none")
  }
  for (const entry of await entries.all()) {
    await expect(entry).toHaveCSS("transform", "none")
    await expect(entry).toHaveCSS("opacity", "1")
  }
})

test("not-found page matches the theme and offers working recovery links", async ({
  page,
  browser,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
  const response = await page.goto("/this-page-does-not-exist")
  expect(response?.status()).toBe(404)
  await expect(page).toHaveTitle("Page not found · Kusuma")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This page took a detour.",
  )
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  )
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.getByRole("button", { name: "light theme", exact: true }).click()
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/light/)
  await expect(
    page.getByRole("link", { name: "See selected work", exact: true }),
  ).toHaveAttribute("href", "/#work")
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  await page.getByRole("link", { name: "Back to home", exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator("h1")).toContainText("It started")

  const context = await browser.newContext({ javaScriptEnabled: false })
  const staticPage = await context.newPage()
  expect((await staticPage.goto("/another-missing-page"))?.status()).toBe(404)
  await expect(
    staticPage.getByRole("link", { name: "Back to home", exact: true }),
  ).toBeVisible()
  await context.close()
})

test("404 plane shooter supports scoring, steering, pause, and touch controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/flight-detour")
  const board = page.getByRole("application", { name: "404 plane shooter" })
  const player = page.locator("[data-flight-player]")
  const score = page.locator("[data-flight-score]")
  await expect(board).toHaveAttribute("data-flight-state", "ready")
  await page.getByRole("button", { name: "Start flight", exact: true }).click()
  await expect(board).toHaveAttribute("data-flight-state", "running")
  await expect
    .poll(async () => Number(await score.textContent()))
    .toBeGreaterThanOrEqual(10)
  const start = await player.getAttribute("transform")
  await page.keyboard.down("ArrowLeft")
  await expect.poll(() => player.getAttribute("transform")).not.toBe(start)
  await page.keyboard.up("ArrowLeft")
  await page.keyboard.press("Space")
  await expect(board).toHaveAttribute("data-flight-state", "paused")
  const stopped = await player.getAttribute("transform")
  await page.waitForTimeout(150)
  await expect(player).toHaveAttribute("transform", stopped ?? "")
  await board
    .getByRole("button", { name: "Resume flight", exact: true })
    .first()
    .click()
  await expect(board).toHaveAttribute("data-flight-state", "running")
  await page.getByRole("link", { name: "Back to home", exact: true }).focus()
  await expect(board).toHaveAttribute("data-flight-state", "paused")

  await page.setViewportSize({ width: 320, height: 900 })
  await board.scrollIntoViewIfNeeded()
  await board
    .getByRole("button", { name: "Resume flight", exact: true })
    .first()
    .click()
  const right = page.getByRole("button", { name: "Steer right", exact: true })
  const bounds = await right.boundingBox()
  expect(bounds?.width).toBeGreaterThanOrEqual(44)
  expect(bounds?.height).toBeGreaterThanOrEqual(44)
  const before = await player.getAttribute("transform")
  await page.mouse.move((bounds?.x ?? 0) + 22, (bounds?.y ?? 0) + 22)
  await page.mouse.down()
  await expect.poll(() => player.getAttribute("transform")).not.toBe(before)
  await page.mouse.up()
  await page
    .getByRole("button", { name: "Restart flight", exact: true })
    .click()
  await expect(score).toHaveText("0")
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test("homepage racing replaces the plane and supports steering, distance, pause, and restart", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await openArcade(page)
  await expect(page.locator("[data-flight-state]")).toHaveCount(0)
  await page.getByRole("button", { name: "Arcade Racer", exact: true }).click()
  const racer = page.getByRole("application", { name: "Arcade racing game" })
  await page.getByRole("button", { name: "Start racing", exact: true }).click()
  await expect(racer).toHaveAttribute("data-race-status", "running")
  const car = page.locator("[data-race-player]")
  await page.keyboard.press("ArrowLeft")
  await expect(car).toHaveAttribute("transform", "translate(120.00 244)")
  await expect
    .poll(async () =>
      Number(await page.locator("[data-race-distance]").textContent()),
    )
    .toBeGreaterThan(0)
  await page.keyboard.press("Space")
  await expect(racer).toHaveAttribute("data-race-status", "paused")
  const distance = await page.locator("[data-race-distance]").textContent()
  await page.waitForTimeout(150)
  await expect(page.locator("[data-race-distance]")).toHaveText(distance ?? "")
  await racer
    .getByRole("button", { name: "Resume racing", exact: true })
    .first()
    .click()
  const right = page.getByRole("button", {
    name: "Change lane right",
    exact: true,
  })
  await right.click()
  await expect(car).toHaveAttribute("transform", "translate(210.00 244)")
  await right.click()
  await expect(car).toHaveAttribute("transform", "translate(300.00 244)")
  await right.click()
  await expect(car).toHaveAttribute("transform", "translate(300.00 244)")
  await page
    .getByRole("button", { name: "Restart racing", exact: true })
    .click()
  await expect(car).toHaveAttribute("transform", "translate(210.00 244)")
  await expect(page.locator("[data-race-distance]")).toHaveText("0")
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test("arcade restores saved worlds and checkpoints without starting automatically", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "bukitoka.arcade.jump.v1",
      JSON.stringify({
        version: 1,
        level: 3,
        checkpoint: 2360,
        best: 8,
        completed: false,
      }),
    )
    localStorage.setItem(
      "bukitoka.arcade.racing.v1",
      JSON.stringify({
        version: 1,
        level: 3,
        checkpoint: 0,
        best: 300,
        completed: false,
      }),
    )
    localStorage.setItem(
      "bukitoka.arcade.snake.v1",
      JSON.stringify({
        version: 1,
        level: 2,
        checkpoint: 0,
        best: 17,
        completed: false,
      }),
    )
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await openArcade(page)
  const jump = page.locator("[data-platform-status]")
  await expect(jump).toHaveAttribute("data-platform-status", "ready")
  await page
    .getByRole("button", { name: "Continue world 3", exact: true })
    .click()
  await expect(page.locator("[data-platform-boss]")).toHaveCount(1)
  await expect(page.locator("[data-platform-player]")).toHaveAttribute(
    "transform",
    /translate\(2360 /,
  )
  await page.getByRole("button", { name: "Arcade Racer", exact: true }).click()
  await page
    .getByRole("button", { name: "Continue level 3", exact: true })
    .click()
  await expect(page.locator("[data-race-status]")).toContainText("FINAL RIVAL")
  await page.getByRole("button", { name: "Snake Xenzia", exact: true }).click()
  const snake = page.locator("[data-snake-status]")
  await expect(snake).toContainText("Best 17")
  await page
    .getByRole("button", { name: "Continue level 2", exact: true })
    .click()
  await expect(snake).toHaveAttribute("data-snake-status", "running")
  await expect(snake).toContainText("L2")
  const board = await page
    .getByRole("button", { name: "Snake Xenzia game board", exact: true })
    .boundingBox()
  expect((board?.width ?? 0) / (board?.height ?? 1)).toBeCloseTo(1.5, 1)
})

test("snake best score persists after reload and blocked storage does not break the arcade", async ({
  page,
  browser,
}) => {
  await page.clock.install()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await openArcade(page)
  await page.getByRole("button", { name: "Snake Xenzia", exact: true }).click()
  await page.getByRole("button", { name: "Start game", exact: true }).click()
  await page.clock.runFor(700)
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("bukitoka.arcade.snake.v1") ?? "{}")
            .best,
      ),
    )
    .toBe(1)
  await page.reload()
  await openArcade(page)
  await page.getByRole("button", { name: "Snake Xenzia", exact: true }).click()
  await expect(page.locator("[data-snake-status]")).toContainText("Best 01")

  const context = await browser.newContext()
  const blocked = await context.newPage()
  const errors: string[] = []
  blocked.on("pageerror", (error) => errors.push(error.message))
  await blocked.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("Storage blocked")
    }
    Storage.prototype.setItem = () => {
      throw new Error("Storage blocked")
    }
  })
  await blocked.goto("/")
  await openArcade(blocked)
  await blocked
    .getByRole("button", { name: "Start adventure", exact: true })
    .click()
  await expect(blocked.locator("[data-platform-status]")).toHaveAttribute(
    "data-platform-status",
    "running",
  )
  expect(errors).toEqual([])
  await context.close()
})

test("404 flight continues an unlocked boss level and renders its attacks", async ({
  page,
}) => {
  await page.clock.install()
  await page.addInitScript(() => {
    localStorage.setItem(
      "bukitoka.arcade.flight.v1",
      JSON.stringify({
        version: 1,
        level: 3,
        best: 160,
        checkpoint: 0,
        completed: false,
      }),
    )
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/flight-final-boss")
  const game = page.locator("[data-flight-state]")
  await expect(game).toHaveAttribute("data-flight-state", "ready")
  await page
    .getByRole("button", { name: "Continue flight level 3", exact: true })
    .click()
  await expect(game).toHaveAttribute("data-flight-level", "3")
  await expect(page.locator("[data-flight-boss]")).toHaveCount(1)
  await page.clock.runFor(1500)
  await expect
    .poll(() => page.locator("[data-flight-bolt]").count())
    .toBeGreaterThan(0)
  await page.getByRole("button", { name: "Pause flight", exact: true }).click()
  await expect(game).toHaveAttribute("data-flight-state", "paused")
  await page.reload()
  await expect(
    page.getByRole("button", { name: "Continue flight level 3", exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test("mobile arcade stays folded until asked for and suppresses selection and long-press menus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  const toggle = page.getByRole("button", {
    name: "Take a small detour",
    exact: true,
  })
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  const start = page.getByRole("button", {
    name: "Start adventure",
    exact: true,
  })
  await expect(start).toBeVisible()
  await expect(start).toHaveCSS("user-select", "none")
  await expect(start).toHaveCSS("touch-action", "none")
  const contextMenuAllowed = () =>
    start.evaluate((element) =>
      element.dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
      ),
    )
  expect(await contextMenuAllowed()).toBe(false)
  await toggle.click()
  await expect(start).not.toBeVisible()
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await page.setViewportSize({ width: 1440, height: 900 })
  await toggle.click()
  expect(await contextMenuAllowed()).toBe(true)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/mobile-flight")
  const flight = page.getByRole("button", { name: "Start flight", exact: true })
  await expect(flight).toHaveCSS("user-select", "none")
  expect(
    await flight.evaluate((element) =>
      element.dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
      ),
    ),
  ).toBe(false)
})

test("Grune is described as a warehouse app on the website and resume", async ({
  page,
}) => {
  await page.goto("/")
  const grune = page.locator("#experience details").filter({
    has: page.getByRole("heading", { name: "Grune Technology", exact: true }),
  })
  await expect(grune).toContainText("warehouse app")
  await expect(grune).not.toContainText(/\bERP\b/i)
  await page.goto("/resume")
  const entry = page
    .locator("article")
    .filter({
      has: page.getByRole("heading", { name: "Grune Technology", exact: true }),
    })
    .last()
  await expect(entry).toContainText("warehouse app")
  await expect(entry).not.toContainText(/\bERP\b/i)
})

test("each section takes the screen in turn, and reduced motion gives a plain page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const pages = page.locator("[data-page]")
  await expect(pages).toHaveCount(7)
  await expect(pages.nth(0)).toHaveCSS("opacity", "1")
  await expect(pages.nth(2)).toHaveCSS("opacity", "0")

  const nav = page.getByRole("navigation", { name: "Main navigation" })
  await nav.getByRole("link", { name: "About" }).click()
  await expect(page).toHaveURL(/#about$/)
  await expect(pages.nth(3)).toHaveCSS("opacity", "1")
  await expect(pages.nth(3)).toHaveCSS("transform", "none")
  await expect(pages.nth(2)).toHaveCSS("opacity", "0")

  // Page Down hands over to exactly the next section.
  await page.keyboard.press("PageDown")
  await expect(pages.nth(4)).toHaveCSS("opacity", "1")
  await expect(pages.nth(4)).toHaveCSS("transform", "none")
  await expect(pages.nth(3)).toHaveCSS("opacity", "0")

  // Tabbing into a section that is not showing brings it on screen.
  await nav.getByRole("link", { name: "Selected work" }).focus()
  await page.locator("#work a").first().focus()
  await expect(pages.nth(1)).toHaveCSS("opacity", "1")

  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const section of await pages.all()) {
    await expect(section).toHaveCSS("opacity", "1")
    await expect(section).toHaveCSS("transform", "none")
  }
})

test("a shared link opens on its section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/#contact")
  const contact = page.locator("#contact")
  await expect(page.locator("[data-page]").filter({ has: contact })).toHaveCSS(
    "opacity",
    "1",
  )
  await expect(contact).toBeInViewport()
})

test("the hiker raises the summit flag at the last section", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const raised = page.locator("[data-raised-flag]")
  const planted = page.locator("[data-summit-flag]")
  await expect(planted).toBeVisible()
  await expect(raised).toHaveCount(0)
  await page.getByRole("button", { name: "Go to Contact" }).click()
  await expect(raised).toHaveCount(1)
  await expect(planted).not.toBeVisible()
  await page.getByRole("button", { name: "Go to Start" }).click()
  // Put back first, then walk down.
  await expect(page.locator("[data-hiker]")).toHaveAttribute(
    "data-flag",
    "putting",
  )
  await expect(raised).toHaveCount(0)
  await expect(planted).toBeVisible()
  await expect(page.getByRole("link", { name: /Back to top/ })).toHaveCount(0)
})

test("pages send security headers and load under them without violations", async ({
  page,
}) => {
  const blocked: string[] = []
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy"))
      blocked.push(message.text())
  })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  for (const path of ["/", "/resume", "/missing-page"]) {
    const response = await page.goto(path, { waitUntil: "networkidle" })
    const headers = response?.headers() ?? {}
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    )
    expect(headers["x-content-type-options"]).toBe("nosniff")
    expect(headers["x-powered-by"]).toBeUndefined()
  }
  expect(blocked).toEqual([])
})

test("email and number are kept out of served pages but work in the browser", async ({
  page,
}) => {
  const email = /kusuma\.jaya\d+@|mailto:/
  const phone = new RegExp(`${reveal("whatsapp").slice(-8)}|wa\\.me|tel:`)
  for (const path of ["/", "/resume", "/missing-page"]) {
    const html = await (await page.request.get(path)).text()
    expect(html).not.toMatch(email)
    expect(html).not.toMatch(phone)
  }
  await page.goto("/")
  await expect(
    page.getByRole("link", { name: "Email Kusuma" }),
  ).toHaveAttribute("href", /^mailto:/)
  await expect(page.locator("#contact a[href^='mailto:']")).toContainText("@")
  await page.goto("/resume")
  await expect(page.locator("address a[href^='mailto:']")).toContainText("@")
  await expect(page.locator("main")).not.toContainText("877")
})
