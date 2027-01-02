import { expect, test } from "@playwright/test"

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
    page.getByRole("heading", { name: /You bring the problem/ }),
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
  expect(pdf.toString("latin1")).toContain("BricolageGrotesque")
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

test("project notes reveal the actual engineering work", async ({ page }) => {
  await page.goto("/")
  const wine = page.locator("article").filter({
    has: page.getByRole("heading", { name: "WineAdore", exact: true }),
  })
  await wine.locator("summary").click()
  await expect(
    wine.getByText(/custom server-side rendering, code splitting/),
  ).toBeVisible()
  await expect(
    wine.getByRole("link", { name: "Explore WineAdore", exact: true }),
  ).toHaveAttribute("href", "https://wineadore.com")
})

test("the mobile opening leads straight into the story", async ({ page }) => {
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
  await read.click()
  await expect(page).toHaveURL(/#work$/)
  await expect(
    page.getByRole("heading", { name: /From loan forms/ }),
  ).toBeVisible()
  const latest = page.locator("#experience details").first()
  await expect(latest).toContainText("WineAdore")
  await expect(latest).toHaveAttribute("open", "")
})

test("background contours keep changing shape, and rest with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const map = page.locator("[data-contour-background]")
  const summit = page.locator("[data-contour]").first()
  const morph = page.locator("[data-contour] animate")
  await expect(map).toHaveAttribute("aria-hidden", "true")
  await expect(map).toHaveCSS("pointer-events", "none")
  await expect(summit).toHaveCSS("animation-name", "creep")
  await expect(summit).toHaveCSS("animation-duration", "34s")
  await expect(morph).toHaveCount(27)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(summit).toHaveCSS("animation-name", "creep")
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(summit).toHaveCSS("animation-name", "none")
  await expect(morph).toHaveCount(0)
  await expect(map).toBeVisible()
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

test("the AutoCRM screenshots slide and can be paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  // Tall enough that the controls sit above the hill without scrolling further.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await page.getByRole("button", { name: "Go to AutoCRM" }).click()
  const shots = page.getByRole("group", { name: "AutoCRM screenshots" })
  const deals = shots.getByRole("button", {
    name: "AutoCRM deals board with stages",
  })
  const pause = shots.getByRole("button", { name: "Pause slideshow" })
  // Clicking mid-jump would cut the smooth scroll short: wait until it lands.
  await expect
    .poll(() =>
      pause.evaluate((button) => {
        const box = button.getBoundingClientRect()
        const x = box.x + box.width / 2
        return button.contains(
          document.elementFromPoint(x, box.y + box.height / 2),
        )
      }),
    )
    .toBe(true)
  await pause.click()
  await shots.getByRole("button", { name: "Next screenshot" }).click()
  await expect(deals).toHaveAttribute("aria-current", "true")
  await expect(
    page.getByRole("img", { name: "AutoCRM deals board with stages" }),
  ).toBeInViewport()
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
  await expect(page.locator("[data-contour-background]")).toHaveCount(0)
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
  await expect(page.getByRole("application")).toHaveCount(0)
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

test("email is kept out and no phone number is served of served pages but work in the browser", async ({
  page,
}) => {
  const email = /kusuma\.jaya\d+@|mailto:/
  const phone = /wa\.me|tel:/
  for (const path of ["/", "/resume", "/missing-page"]) {
    const html = await (await page.request.get(path)).text()
    expect(html).not.toMatch(email)
    expect(html).not.toMatch(phone)
  }
  await page.goto("/")
  await expect(
    page.getByRole("link", { name: "Email Kusuma" }),
  ).toHaveAttribute("href", /^mailto:/)
  // The button and the three starting points are mail links too.
  const mail = page.locator("#contact a[href^='mailto:']")
  await expect(mail).toHaveCount(5)
  await expect(mail.filter({ hasText: "@" })).toHaveCount(1)
  await page.goto("/resume")
  await expect(page.locator("address a[href^='mailto:']")).toContainText("@")
})
