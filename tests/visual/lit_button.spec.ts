import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { chromium, Browser, Page } from 'playwright'
import { ensureViteServer } from '../utils/server'
import { expectImageSnapshot } from '../utils/imageSnapshot'
import { isAvailable } from '../utils/available'

let browser: Browser
let page: Page
let stop: () => Promise<void>

const run = await isAvailable('lit')

describe.runIf(run)('Lit Button visual', () => {
  beforeAll(async () => {
    const server = await ensureViteServer()
    stop = server.stop
    browser = await chromium.launch()
    page = await browser.newPage({ viewport: { width: 600, height: 400 } })
    await page.goto(`${server.url}/lit/button`)
    await page.waitForURL('**/lit/button')
    await page.locator('main > div').first().waitFor({ state: 'visible' })
  }, 30000)

  afterAll(async () => {
    await page?.close()
    await browser?.close()
    await stop?.()
  })

  it('default state', async () => {
    const canvas = page.locator('main > div')
    const image = await canvas.screenshot()
    await expectImageSnapshot(image, { name: 'lit-button-default', threshold: 0.03 })
  })
})


