import { expect, test } from '@playwright/test'

test('navigates from the tool index to the generator', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /换个角度/ })).toBeVisible()
  await page.getByRole('link', { name: /斜着看生成器/ }).click()
  await expect(page).toHaveURL(/\/tools\/xzk/)
  await expect(page.getByRole('heading', { name: /斜着看/ })).toBeVisible()
})

test('updates and restores a generator configuration through the URL', async ({ page }) => {
  await page.goto('/tools/xzk')
  const horizontal = page.getByLabel('横向斜着看')
  await horizontal.fill('师兄从右边看')
  await expect(page).toHaveURL(/horizontal=/)

  await page.reload()
  await expect(horizontal).toHaveValue('师兄从右边看')

  await page.getByRole('button', { name: '恢复默认' }).click()
  await expect(horizontal).toHaveValue('')
  await expect(page).not.toHaveURL(/horizontal=/)
})

test('renders a 1200 square image and offers a PNG download', async ({ page }) => {
  await page.goto('/tools/xzk?horizontal=%E6%A8%AA%E5%90%91&vertical=%E7%BA%B5%E5%90%91&tip=%E8%AF%B4%E6%98%8E')
  const preview = page.getByRole('img', { name: '斜着看文字图片预览' })
  await expect(preview).toBeVisible({ timeout: 15_000 })

  const dimensions = await preview.evaluate((image: HTMLImageElement) => ({
    width: image.naturalWidth,
    height: image.naturalHeight,
  }))
  expect(dimensions).toEqual({ width: 1200, height: 1200 })

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /下载 PNG/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^xzk-.*\.png$/)
})

test('shows the custom 404 page for an unknown route', async ({ page }) => {
  await page.goto('/tools/not-here')
  await expect(page.getByRole('heading', { name: /什么也没看见/ })).toBeVisible()
})

