#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR for screenshot evidence}"
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
/usr/bin/time -p node --input-type=module <<'NODE'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const config = JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8'))
if (process.platform === 'linux') process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()
const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
let browser
let exitCode = 0
const infrastructureError = error => Object.assign(error, { exitCode: 75 })
try {
  browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }).catch(error => { throw infrastructureError(error) })
  for (const [name, width, height] of [['desktop', 1280, 800], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: name === 'mobile', hasTouch: name === 'mobile' }).catch(error => { throw infrastructureError(error) })
    page.setDefaultTimeout(30000)
    const renderErrors = []
    page.on('pageerror', error => renderErrors.push(error.message))
    let response
    try {
      response = await page.goto(url, { waitUntil: 'load', timeout: 45000 })
    } catch (error) {
      throw infrastructureError(error)
    }
    if (!response) throw Object.assign(new Error(`No document response from ${url}`), { exitCode: 75 })
    if (response.status() >= 500) throw Object.assign(new Error(`Preview returned HTTP ${response.status()}`), { exitCode: 75 })
    if (!response.ok()) throw new Error(`Preview returned HTTP ${response.status()}`)
    await page.locator('[data-game-ready]').waitFor({ state: 'visible', timeout: 20000 })
    await page.locator('#screen').waitFor({ state: 'visible', timeout: 20000 })
    await page.waitForFunction(() => {
      const canvas = document.querySelector('#screen')
      return document.fonts.status === 'loaded' && canvas && canvas.width > 0 && canvas.height > 0
    }, null, { timeout: 20000 })
    await page.waitForTimeout(1000)
    if (renderErrors.length) throw new Error(`App rendering failed: ${renderErrors.join('; ')}`)
    await page.screenshot({ path: join(output, `final-${name}.png`), fullPage: false, timeout: 30000 }).catch(error => { throw infrastructureError(error) })
    console.log(`Saved ${join(output, `final-${name}.png`)} (${width}x${height})`)
    await page.close().catch(error => { throw infrastructureError(error) })
  }
} catch (error) {
  console.error(error)
  exitCode = error.exitCode || 1
} finally {
  if (browser) await browser.close().catch(error => { console.error(error); exitCode ||= 75 })
}
process.exitCode = exitCode
NODE
