import { test, expect } from "@playwright/test";

test("Student books a room and a conflict rolls back", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "evidence/home.png", fullPage: true });
  await page.goto("/dashboard?room=1");
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/dashboard?room=1");
  await expect(page.locator("select")).toHaveValue("1");
  const session = await (await page.request.get("/api/auth/session")).json();
  expect(session.user.role).toBe("student");
  const existing = await (
    await page.request.get("/api/v1/bookings/mine")
  ).json();
  const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
  let day = Date.parse(today + "T10:00:00+05:00") + 86400000;
  while (
    existing.some(
      (r: { room: string; starts: string; ends: string }) =>
        r.room === "1" &&
        Date.parse(r.starts) < day + 3600000 &&
        Date.parse(r.ends) > day,
    )
  )
    day += 86400000;
  await page.getByLabel("Date").fill(new Date(day).toISOString().slice(0, 10));
  await page.getByLabel("Start", { exact: true }).fill("10:00");
  await page.getByLabel("End", { exact: true }).fill("11:00");
  const submit = page.getByRole("button", { name: "Book room" });
  const result = () =>
    page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/v1/bookings") && r.request().method() === "POST",
    );
  const created = result();
  await submit.click();
  const res = await created;
  expect(res.status()).toBe(201);
  const saved = await res.json();
  const row = page.locator('[data-booking-id="' + saved.id + '"]');
  await expect(row).toContainText("Pending");
  await expect(row).toContainText("Cedar Room");
  const count = await page.locator("article").count();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/api/v1/bookings",
    async (route) => {
      await gate;
      await route.continue();
    },
    { times: 1 },
  );
  const conflict = result();
  try {
    await submit.click();
    await expect(page.getByText("Saving…")).toBeVisible();
    await expect(page.locator("article")).toHaveCount(count + 1);
    await page.screenshot({ path: "evidence/optimistic.png", fullPage: true });
  } finally {
    release();
  }
  const rejected = await conflict;
  expect(rejected.status()).toBe(409);
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    (await rejected.json()).message,
  );
  await expect(page.locator("article")).toHaveCount(count);
  await expect(row).toBeVisible();
  await page.screenshot({ path: "evidence/dashboard.png", fullPage: true });
  await page.goto("/staff");
  await expect(page).toHaveURL(/dashboard/);
});

test("Public catalogue, pagination, footer, missing room and request IDs", async ({
  page,
  request,
}) => {
  const r = await request.get("/api/v1/resources?page=2&limit=6");
  expect((await r.json()).meta).toEqual({
    page: 2,
    limit: 6,
    total: 12,
    totalPages: 2,
  });
  expect(r.headers()["x-correlation-id"]).toBeTruthy();
  expect((await request.get("/api/v1/resources/999")).status()).toBe(404);
  const health = await request.get("/api/health", {
    headers: { "x-correlation-id": "exam-FA23-BCS-116" },
  });
  expect(health.headers()["x-correlation-id"]).toBe("exam-FA23-BCS-116");
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({
    status: "healthy",
    dependencies: { api: "up" },
    uptime: expect.any(Number),
    timestamp: expect.any(String),
  });
  await page.goto("/resources");
  await expect(page.locator(".card")).toHaveCount(6);
  await page.getByRole("link", { name: "2", exact: true }).click();
  await expect(page.locator(".card").first()).toContainText("Ash Room");
  await page.getByLabel("Search rooms").fill("Library");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.locator(".card")).toHaveCount(4);
  await page.locator(".card").first().click();
  await expect(page.locator("h1")).toHaveText("Cedar Room");
  expect((await page.goto("/resources/999"))?.status()).toBe(404);
  await expect(page.locator("footer")).toContainText(
    "Habib Ur Rehman — FA23-BCS-116",
  );
});

test("Access rules, invalid bookings and forward-only staff actions", async ({
  request,
  page,
}) => {
  expect((await request.get("/api/v1/bookings/mine")).status()).toBe(401);
  await page.goto("/staff");
  await expect(page).toHaveURL(/login/);
  const login = async (username: string) => {
    const r = await request.post("/api/v1/auth/login", {
      data: { username, password: "pass1234" },
    });
    const data = await r.json();
    expect(data.user.role).toBe(username.slice(0, -1));
    return { Authorization: "Bearer " + data.accessToken };
  };
  const student = await login("student1"),
    staff = await login("staff1");
  const path = "/api/v1/bookings";
  expect((await request.get(path, { headers: student })).status()).toBe(403);
  expect((await request.get(path + "/mine", { headers: staff })).status()).toBe(
    403,
  );
  expect(
    (await request.post(path, { headers: staff, data: {} })).status(),
  ).toBe(403);
  expect(
    (await request.post(path, { headers: student, data: {} })).status(),
  ).toBe(422);
  const start = Date.now() + 86400000 * 60;
  const reserve = (offset: number) =>
    request.post(path, {
      headers: student,
      data: {
        resourceId: "12",
        startTime: new Date(start + offset).toISOString(),
        endTime: new Date(start + offset + 5000).toISOString(),
      },
    });
  const booking = await reserve(0);
  expect(booking.status()).toBe(201);
  expect((await reserve(1000)).status()).toBe(409);
  expect((await reserve(5000)).status()).toBe(201);
  const id = (await booking.json()).id;
  const patch = async (status: string, headers = staff) =>
    (
      await request.patch(path + "/" + id + "/status", {
        headers,
        data: { status },
      })
    ).status();
  expect(await patch("Confirmed", student)).toBe(403);
  expect(await patch("Completed")).toBe(422);
  expect(await patch("Confirmed")).toBe(200);
  expect(await patch("Pending")).toBe(422);
  expect((await request.get(path, { headers: staff })).status()).toBe(200);
});
