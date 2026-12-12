import { test, expect } from '@playwright/test'

test('添加一条待办，列表里出现', async ({ page }) => {
  await page.goto('/')

  await page.getByPlaceholder('输入待办事项').fill('买牛奶')
  await page.getByRole('button', { name: '添加' }).click()

  await expect(page.getByText('买牛奶')).toBeVisible()
  await expect(page.getByPlaceholder('输入待办事项')).toHaveValue('')
})

test('删除一条待办，列表里消失', async ({ page }) => {
  await page.goto('/')

  await page.getByPlaceholder('输入待办事项').fill('要删除的项')
  await page.getByRole('button', { name: '添加' }).click()
  await expect(page.getByText('要删除的项')).toBeVisible()

  const row = page.locator('li', { hasText: '要删除的项' })
  await row.getByRole('button', { name: '删除' }).click()

  await expect(page.getByText('要删除的项')).toHaveCount(0)
})
