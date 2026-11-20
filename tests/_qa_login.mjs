// Reusable: log in as admin at a desktop-ish viewport.
export const BASE = "http://localhost/garage1";

export async function login(page, user = "admin", pass = "admin123") {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE + "/auth/login.php", {
    waitUntil: "load",
    timeout: 60000,
  });
  const idf = await page.$('input[name="identity"]');
  if (!idf) throw new Error("no login form");
  await idf.fill(user);
  await page.fill('input[name="password"]', pass);
  await Promise.all([
    page.waitForNavigation({ timeout: 60000 }).catch(() => {}),
    page.click('button[type="submit"]', { timeout: 8000, force: true }).catch(() => {}),
  ]);
  await page.waitForTimeout(800);
  const ok = !/login\.php/.test(page.url());
  const txt = ok
    ? ""
    : await page.evaluate(() => document.body.innerText.slice(0, 400));
  return { url: page.url(), ok, txt };
}

export default async function run(page) {
  const r = await login(page);
  return r;
}
