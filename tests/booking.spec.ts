import { test, expect } from "@playwright/test";
test("Student books a room and a conflict rolls back", async ({ page }) => {
  await page.goto("/", {waitUntil:"networkidle"});
  await page.screenshot({ path: "evidence/home.png", fullPage: true });
  await page.goto("/dashboard");
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/dashboard");
  const date = new Date(
    Date.now() + (3 + Math.floor(Math.random() * 300)) * 86400000,
  )
    .toISOString()
    .slice(0, 10);
  await page.locator("select").selectOption("1");
  await page.getByLabel("Date").fill(date);
  const hour = 9 + Math.floor(Math.random() * 9);
  await page
    .getByLabel("Start", { exact: true })
    .fill(String(hour).padStart(2, "0") + ":00");
  await page.getByLabel("End", { exact: true }).fill(hour + 1 + ":00");
  const submit = page.getByRole("button", { name: "Book room" });
  const response = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/v1/bookings") && r.request().method() === "POST",
  );
  await submit.click();
  expect((await response).status()).toBe(201);
  await expect(page.locator("article").first()).toContainText("Pending");
  await expect(page.locator("article").first()).toContainText("Cedar Room");
  const count = await page.locator("article").count();
  await submit.click();
  await expect(page.locator("form").getByRole("alert")).toContainText("already booked");
  await expect(page.locator("article")).toHaveCount(count);
  await page.waitForLoadState("networkidle"); await page.screenshot({ path: "evidence/dashboard.png", fullPage: true });
  await page.goto("/staff");
  await expect(page).toHaveURL(/dashboard/);
});


