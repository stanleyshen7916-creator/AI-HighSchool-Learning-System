/* playwright/tests/companion-2d.spec.js — 平面動態版巧巧老師在真的瀏覽器裡會動、能對話。 */
"use strict";
const { test, expect } = require("../helpers/fixtures.js");
const { fileUrl } = require("../helpers/urls.js");

test("巧巧老師：平面動態版會動，點她可以對話", async ({ page }) => {
  await page.goto(fileUrl("index.html"));
  await expect(page.locator(".qq.is-live .qq__canvas")).toBeVisible();
  const shot = () => page.locator(".qq__canvas").screenshot();
  const first = await shot();
  await expect.poll(async () => (await shot()).equals(first)).toBe(false);
  await page.locator(".qq__actor").click();
  await page.locator(".qq-input").fill("你好");
  await page.locator(".qq-send").click();
  await expect(page.locator(".qq-msg").last()).toContainText("今天想從哪裡開始");
});
