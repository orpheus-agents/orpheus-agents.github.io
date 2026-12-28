import { test, expect, type Page } from '@playwright/test'

async function openPage(page: Page, path: string) {
  await page.goto(path)
  // Vue sets this after hydration. Visible SSR controls may have no listeners yet.
  await page.waitForFunction(() => '__vue_app__' in (document.querySelector('#app') ?? {}))
}

test('root home introduces the platform and opens either language', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await openPage(page, '/')
  const home = page.locator('.docs-home')
  await expect(home.locator('h1')).toHaveText('AI agents for your company')
  await expect(home.locator('h1')).toHaveCSS('font-weight', '800')
  await expect(home.locator('.home-route')).toHaveCount(3)
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    await expect(page.locator('html')).toHaveClass(colorScheme === 'dark' ? /dark/ : /^(?!.*dark)/)
    await expect(home.locator('.home-hero').getByRole('link', { name: 'Get started' })).toBeVisible()
    await expect(home.getByRole('link', { name: 'Читать на русском' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    await page.screenshot({ path: `test-results/root-${testInfo.project.name}-${colorScheme}.png`, fullPage: true })
  }
  await home.getByRole('link', { name: 'Читать на русском' }).click()
  await expect(page).toHaveURL(/\/ru\/$/)
  await expect(page.locator('h1')).toHaveText('Платформа AI-агентов компании')
  await openPage(page, '/')
  await home.locator('.home-hero').getByRole('link', { name: 'Get started' }).click()
  await expect(page).toHaveURL(/\/en\/getting-started\/requirements.html$/)
  expect(errors).toEqual([])
})

for (const lang of ['ru', 'en']) {
  const ru = lang === 'ru'
  test(`${lang}: home, reading and theme`, async ({ page }, testInfo) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    await openPage(page, `/${lang}/`)
    await expect(page.locator('.VPNavBarTitle a')).toHaveAccessibleName('Orpheus')
    await expect(page.locator('h1')).toHaveText(ru ? 'Платформа AI-агентов компании' : 'AI agents for your company')
    await page.emulateMedia({ colorScheme: 'light' })
    await page.screenshot({ path: `test-results/home-${lang}-${testInfo.project.name}-light.png`, fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    await page.locator('.home-hero .home-primary').click()
    await expect(page).toHaveURL(new RegExp(`/${lang}/getting-started/requirements.html$`))
    await expect(page.locator('h1')).toContainText(ru ? 'Подготовка' : 'Prepare')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(page.locator('html')).toHaveClass(/dark/)
    await page.screenshot({ path: `test-results/guide-${lang}-${testInfo.project.name}-dark.png`, fullPage: true })
    expect(errors).toEqual([])
  })
  test(`${lang}: home shows the path of a task`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openPage(page, `/${lang}/`)
    const flow = page.locator('#flow')
    // Without motion the score shows the finished task.
    await expect(flow.locator('.score-beat')).toHaveCount(10)
    await expect(flow.locator('.score-beat.now')).toHaveCount(1)
    await expect(flow.locator('.flow-step')).toHaveText(ru ? 'Шаг 10 из 10' : 'Step 10 of 10')
    await expect(flow.locator('.thread-post')).toHaveCount(3)
    await flow.locator('.score-beat').nth(5).click()
    await expect(flow.locator('.flow-step')).toHaveText(ru ? 'Шаг 6 из 10' : 'Step 6 of 10')
    await expect(flow.locator('.flow-caption')).toHaveText(ru ? 'Агент читает тикет через CLI хелпдеска.' : 'The agent reads the ticket through the helpdesk CLI.')
    await expect(flow.locator('.flow-console-line.command')).toHaveText(['helpdesk tickets show 4821'])
    await flow.getByRole('button', { name: ru ? 'Следующий шаг' : 'Next step' }).click()
    await expect(flow.locator('.flow-console-line.command')).toHaveCount(2)
    await flow.getByRole('tab', { name: ru ? 'Разбор ошибки' : 'Error investigation' }).click()
    await expect(flow.locator('.thread-place')).toHaveText(ru ? 'Telegram · Личный чат с ботом' : 'Telegram · Private chat with the bot')
    await expect(flow.locator('.score-name').first()).toHaveText('Telegram')
    await expect(flow.locator('.thread-voice')).toHaveText('0:09')
    await flow.getByRole('tab', { name: ru ? 'Исправление теста' : 'Flaky test fix' }).click()
    await expect(flow.locator('.flow-console-line.command').last()).toHaveText('glab mr merge 518 --yes')
    await expect(flow.locator('.thread-post.agent')).toContainText(ru ? 'слито в !518' : 'merged in !518')
    // A reviewer assignment in GitLab starts the review scenario.
    await flow.getByRole('tab', { name: ru ? 'Ревью merge request' : 'Merge request review' }).click()
    await expect(flow.locator('.score-name').first()).toHaveText('GitLab')
    await expect(flow.locator('.thread-place')).toHaveText('GitLab · merge request !517')
    await expect(flow.locator('.thread-post.agent').last()).toContainText(ru ? 'Подтверждено замечаний: 1' : 'Confirmed findings: 1')
    // A schedule in Space starts the last scenario instead of a message.
    await flow.getByRole('tab', { name: ru ? 'Сводка по расписанию' : 'Scheduled summary' }).click()
    await expect(flow.locator('.score-name').first()).toHaveText('Space')
    await expect(flow.locator('.thread-post.agent')).toContainText(ru ? 'Открыто 14 обращений' : '14 open tickets')
    expect(errors).toEqual([])
  })
  test(`${lang}: home explains schedules, systems, the interface and deployment`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    await openPage(page, `/${lang}/`)
    const space = page.locator('#space')
    await expect(space.locator('.space-lockup')).toHaveText('Space')
    await expect(space.locator('.space-task')).toHaveCount(3)
    await expect(space.locator('.space-task').first()).toContainText(ru ? 'по будням в 10:00' : 'weekdays at 10:00')
    await expect(space.locator('.space-runs .space-day')).toHaveCount(21)
    await expect(space.locator('.space-runs .space-day.latest')).toHaveCount(2)
    // The week fills in when the board comes into view.
    await space.locator('.space-board').scrollIntoViewIfNeeded()
    await expect(space.locator('.space-latest').first()).toBeVisible()
    await expect(space.locator('.space-latest').first()).toHaveCSS('opacity', '1')
    await expect(space.locator('.space-request .thread-text')).toContainText('@orpheus')
    await expect(space.locator('.space-foot a')).toHaveAttribute('href', `/${lang}/space/overview.html`)

    const systems = page.locator('#systems')
    await expect(systems.locator('.systems-group')).toHaveCount(4)
    for (const name of ['Mattermost', 'Telegram']) {
      const item = systems.locator('.systems-group li.connector', { hasText: name })
      await expect(item).toContainText(ru ? 'готовый коннектор' : 'ready-made connector')
    }
    for (const name of ['Mattermost', 'Telegram', 'GitLab', 'GitHub']) {
      await expect(systems.getByRole('link', { name, exact: true })).toHaveAttribute('href', `/${lang}/integrations/${name.toLowerCase()}/connect.html`)
    }
    await expect(systems.locator('.systems-group li', { hasText: 'Redmine' })).toContainText('CLI')
    await expect(systems.locator('li', { hasText: 'RetailCRM' }).locator('small')).toHaveText('MCP')
    await expect(systems.locator('.systems-group li.review', { hasText: 'GitLab' })).toContainText(ru ? 'ревью MR, CLI и MCP' : 'MR review, CLI and MCP')
    await expect(systems.locator('.systems-group li.review', { hasText: 'GitHub' })).toContainText(ru ? 'ревью PR, CLI и MCP' : 'PR review, CLI and MCP')
    await expect(systems.locator('.systems-group img')).toHaveCount(16)
    await expect(systems.locator('.systems-api a')).toHaveAttribute('href', `/${lang}/integrations/custom/overview.html`)

    const observe = page.locator('#observe')
    await expect(observe.locator('.observe-history article')).toHaveCount(6)
    await observe.locator('details summary').first().click()
    await expect(observe.locator('details pre').first()).toBeVisible()
    await observe.getByRole('tab', { name: ru ? 'Брокер' : 'Broker' }).click()
    await expect(observe.locator('.observe-requests tbody tr')).toHaveCount(4)
    await expect(observe.locator('.observe-note a')).toHaveAttribute('href', `/${lang}/configuration/secrets.html#broker`)
    await observe.getByRole('tab', { name: ru ? 'Аналитика' : 'Analytics' }).click()
    await expect(observe.locator('.observe-hour')).toHaveCount(24)
    await observe.locator('.observe-hour').nth(3).hover()
    await expect(observe.locator('.observe-interval')).toContainText(ru ? 'С 12:00 до 13:00' : 'From 12:00 to 13:00')
    await expect(observe.locator('.observe-ranks')).toContainText('schedule')
    await observe.getByRole('tab', { name: ru ? 'Лимиты' : 'Limits' }).click()
    await expect(observe.locator('.observe-windows > div')).toHaveCount(2)

    const deploy = page.locator('#deploy')
    await expect(deploy.locator('tbody tr')).toHaveCount(7)
    await expect(deploy.locator('tbody tr', { hasText: 'Orpheus Space' })).toHaveCount(1)
    await expect(deploy.locator('tbody tr', { hasText: ru ? 'Коннектор GitLab или GitHub' : 'GitLab or GitHub connector' })).toHaveCount(1)
    await expect(deploy.locator('.home-links a', { hasText: ru ? 'Ревью GitLab MR' : 'GitLab MR review' })).toHaveAttribute('href', `/${lang}/integrations/gitlab/connect.html`)
    await expect(deploy.locator('.home-links a', { hasText: ru ? 'Ревью GitHub PR' : 'GitHub PR review' })).toHaveAttribute('href', `/${lang}/integrations/github/connect.html`)
    await expect(deploy.locator('.home-links a', { hasText: 'Kubernetes' })).toHaveAttribute('href', `/${lang}/operations/kubernetes.html`)
    await expect(deploy.locator('.home-links a').first()).toHaveAttribute('href', `/${lang}/getting-started/requirements.html`)

    const start = page.locator('#start')
    await expect(start.getByRole('link', { name: ru ? 'Документация' : 'Documentation' })).toHaveAttribute('href', `/${lang}/guide/overview.html`)
    const help = start.getByRole('link', { name: ru ? 'Помочь с внедрением' : 'Get help with deployment' })
    await expect(help).toHaveAttribute('href', /^https:\/\/t\.me\/orymatom\?text=/)
    await expect(page.locator('.home-footer p')).toHaveText('Orpheus')
    const story = page.locator('#case')
    await expect(story.locator('.case-metrics b')).toHaveText(['−37%', '−27%', '−41%'])
    await expect(story.locator('.case-week')).toHaveCount(25)
    await expect(story.locator('.case-legend li')).toHaveText(ru ? ['До Orpheus', 'С Orpheus'] : ['Before Orpheus', 'With Orpheus'])
    const bar = story.locator('.case-week i').nth(10)
    const height = (await bar.boundingBox())!.height
    await story.getByRole('tab', { name: ru ? 'Среднее время решения' : 'Average time to resolve' }).click()
    await expect.poll(async () => (await bar.boundingBox())!.height).toBeGreaterThan(height)
    await expect(story.locator('blockquote')).toContainText('Orpheus')
    await expect(story.locator('.case-quote a')).toHaveAttribute('href', 'https://t.me/dev_salikhov/52')
    await expect(story.locator('.case-quote img')).toHaveAttribute('src', '/brand/people/ilyas-salikhov.jpg')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    expect(errors).toEqual([])
  })
  test(`${lang}: both quick starts lead to the same agent setup`, async ({ page }) => {
    for (const method of ['launch', 'kubernetes']) {
      await openPage(page, `/${lang}/getting-started/${method}.html`)
      await expect(page.locator('.VPDocFooter .next')).toHaveAttribute('href', `/${lang}/getting-started/mattermost.html`)
    }
  })
  test(`${lang}: local search`, async ({ page }) => {
    await openPage(page, `/${lang}/`)
    await page.locator('.VPNavBarSearch button').click()
    const search = page.locator('input[type="search"]')
    await search.fill('after_run')
    await expect(page.locator('.VPLocalSearchBox .results li').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(search).not.toBeVisible()
  })
  test(`${lang}: API navigation and schema`, async ({ page }) => {
    await openPage(page, `/${lang}/reference/api/`)
    await page.locator('.vp-doc a[href$="create-session.html"]').click()
    await expect(page.locator('h1')).toHaveText(lang === 'ru' ? 'Создание сессии' : 'Create Session')
    await page.locator('.vp-doc a[href$="schema-createsession.html"]').first().click()
    await expect(page.locator('h1')).toHaveText('CreateSession')
    await page.reload()
    await expect(page.locator('h1')).toHaveText('CreateSession')
  })
  test(`${lang}: nested pages highlight their navigation sections`, async ({ page }, testInfo) => {
    const mobile = testInfo.project.name === 'mobile'
    const guide = lang === 'ru' ? 'Руководство' : 'Guide'
    const routes = [
      ['reference/api/get-account-limits', 'API'],
      ['reference/api/schema-accountlimits', 'API'],
      ['reference/api/conventions', 'API'],
      ['reference/space-api/list-schedules', 'API'],
      ['reference/space-api/schema-schedule', 'API'],
      ['reference/space-api/conventions', 'API'],
      ['integrations/telegram/kubernetes', lang === 'ru' ? 'Интеграции' : 'Integrations'],
      ['integrations/telegram/connect', lang === 'ru' ? 'Интеграции' : 'Integrations'],
      ['integrations/mattermost/workflow', lang === 'ru' ? 'Интеграции' : 'Integrations'],
      ['integrations/custom/helpdesk', lang === 'ru' ? 'Интеграции' : 'Integrations'],
      ['getting-started/launch', lang === 'ru' ? 'Быстрый старт' : 'Quick start'],
      ['getting-started/kubernetes', lang === 'ru' ? 'Быстрый старт' : 'Quick start'],
      ['operations/kubernetes', guide],
      ['configuration/secrets', guide],
      ['reference/profiles', guide],
      ['operations/backup', guide],
      ['web/overview', guide],
      ['web/sessions', guide],
      ['web/settings', guide],
      ['space/overview', guide],
      ['space/setup', guide],
      ['reference/space', guide],
    ]
    for (const [path, section] of routes) {
      await openPage(page, `/${lang}/${path}.html`)
      if (mobile) await page.locator('.VPNavBarHamburger').click()
      const nav = page.locator(mobile ? '.VPNavScreenMenuLink.active' : '.VPNavBarMenuLink.active')
      await expect(nav).toHaveCount(1)
      await expect(nav).toHaveText(section)
      if (mobile) {
        await page.locator('.VPNavBarHamburger').click()
        await page.locator('.VPLocalNav .menu').click()
      }
      const link = page.locator(`.VPSidebar a[href="/${lang}/${path}.html"]`)
      await expect(link).toBeVisible()
      const pageLink = page.locator(`a[href="/${lang}/${path}.html"]`)
      const group = page.locator('.VPSidebarItem.level-0').filter({ has: pageLink })
      await expect(group).toHaveClass(/has-active/)
      await expect(group).not.toHaveClass(/collapsed/)
      const color = await page.evaluate(() => {
        const probe = document.createElement('span')
        probe.style.color = 'var(--vp-c-brand-1)'
        document.body.append(probe)
        const color = getComputedStyle(probe).color
        probe.remove()
        return color
      })
      await expect(link.locator('.text')).toHaveCSS('color', color)
      await expect(group.locator(':scope > .item > .text')).toHaveCSS('color', color)
      if (/^reference\/(api|space-api)\//.test(path) && !path.endsWith('conventions')) {
        const apiGroup = page.locator('.VPSidebarItem.level-1').filter({ has: pageLink })
        await expect(apiGroup).toHaveClass(/has-active/)
        await expect(apiGroup).not.toHaveClass(/collapsed/)
        await expect(apiGroup.locator(':scope > .item > .link > .text')).toHaveCSS('color', color)
      }
    }
  })
}
for (const compact of [false, true]) {
  test(`locale switch keeps language order and article${compact ? ' in compact navigation' : ''}`, async ({ page }, testInfo) => {
    test.skip(compact && testInfo.project.name === 'mobile', 'Compact navigation is a tablet layout')
    if (compact) await page.setViewportSize({ width: 1024, height: 768 })
    const mobile = testInfo.project.name === 'mobile'
    const menu = page.locator(mobile ? '.VPNavScreenTranslations' : compact ? '.VPNavBarExtra' : '.VPNavBarTranslations')
    async function openLanguages() {
      if (mobile) await page.locator('.VPNavBarHamburger').click()
      await menu.locator('button').first().focus()
      await page.keyboard.press('Enter')
      await expect(menu.locator('.language-options')).toBeVisible()
      await expect(menu.locator('.language-option')).toHaveText(['English', 'Русский'])
    }
    await openPage(page, '/ru/integrations/custom/helpdesk.html')
    await openLanguages()
    await expect(menu.locator('[aria-current="true"]')).toHaveText('Русский')
    await menu.getByRole('link', { name: 'English', exact: true }).click()
    await expect(page).toHaveURL(/\/en\/integrations\/custom\/helpdesk.html$/)
    await expect(page.locator('h1')).toHaveText('Example: helpdesk tickets')
    await page.mouse.move(0, 0)
    await openLanguages()
    await expect(menu.locator('[aria-current="true"]')).toHaveText('English')
    await menu.getByRole('link', { name: 'Русский', exact: true }).click()
    await expect(page).toHaveURL(/\/ru\/integrations\/custom\/helpdesk.html$/)
  })
}

test('pages describe themselves for link previews', async ({ page, request }) => {
  const site = 'https://orpheus-agents.github.io'
  const pages = [
    ['/', 'ru', 'Платформа AI-агентов компании | Orpheus'],
    ['/en/', 'en', 'AI agents for your company | Orpheus'],
    ['/ru/', 'ru', 'Платформа AI-агентов компании | Orpheus'],
    ['/en/guide/overview.html', 'en', 'What is Orpheus | Orpheus'],
  ]
  for (const [path, lang, title] of pages) {
    await openPage(page, path)
    const property = (name: string) => page.locator(`meta[property="og:${name}"]`)
    await expect(property('title')).toHaveAttribute('content', title)
    await expect(property('url')).toHaveAttribute('content', site + path)
    await expect(property('image')).toHaveAttribute('content', `${site}/og-${lang}.png`)
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  }
  for (const lang of ['ru', 'en']) {
    const image = await request.get(`/og-${lang}.png`)
    expect(image.status()).toBe(200)
    expect(image.headers()['content-type']).toBe('image/png')
  }
})
