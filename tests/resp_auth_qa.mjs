// Login as admin, then sweep responsive QA across authenticated pages.
const BASE = "http://localhost/garage1";

export default async function run(page, ui) {
  // 1. login
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .goto(BASE + "/auth/login.php", { waitUntil: "load", timeout: 60000 })
    .catch(() => {});
  try {
    await page.waitForLoadState("domcontentloaded", { timeout: 20000 });
  } catch (e) {}
  await page.fill("#identity", "admin").catch(() => {});
  const userField = await page.$('input[name="identity"]');
  if (userField) await userField.fill("admin");
  const passField = await page.$('input[name="password"]');
  if (!passField) return { error: "no login form" };
  await passField.fill("admin123");
  await Promise.all([
    page.waitForNavigation({ timeout: 60000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1500);
  const url1 = page.url();
  const logged = !/login\.php/.test(url1);
  if (!logged) {
    const txt = await page.evaluate(() =>
      document.body.innerText.slice(0, 300),
    );
    return { error: "login failed", url: url1, txt };
  }

  // 2. responsive sweep
  const viewports = [
    { name: "phone-390", width: 390, height: 844 },
    { name: "phone-360", width: 360, height: 800 },
    { name: "tablet-820", width: 820, height: 1180 },
    { name: "tablet-768", width: 768, height: 1024 },
  ];
  const pages = [
    "/admin/dashboard.php",
    "/admin/clients/index.php",
    "/admin/vehicles/index.php",
    "/admin/mechanics/index.php",
    "/admin/inspections/index.php",
    "/admin/assignments/index.php",
    "/admin/repairs/index.php",
    "/admin/devis/index.php",
    "/admin/factures/index.php",
    "/admin/attendance/index.php",
    "/admin/users/index.php",
    "/admin/settings.php",
    "/admin/logs/index.php",
    "/notifications/index.php",
    "/chat/index.php",
  ];

  const results = [];
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const p of pages) {
      const r = { viewport: vp.name, page: p };
      try {
        await page.goto(BASE + p, { timeout: 60000 }).catch(() => {});
        try {
          await page.waitForLoadState("domcontentloaded", { timeout: 20000 });
        } catch (e) {}
        await page.waitForTimeout(500);
        Object.assign(
          r,
          await page.evaluate(() => {
            const d = document.documentElement;
            const offenders = [];
            document.querySelectorAll("body *").forEach((el) => {
              const rect = el.getBoundingClientRect();
              if (
                rect.width > 0 &&
                (rect.right > d.clientWidth + 6 || rect.left < -6)
              ) {
                const cls = String(
                  el.className && el.className.baseVal !== undefined
                    ? el.className.baseVal
                    : el.className,
                )
                  .split(" ")
                  .slice(0, 3)
                  .join(".");
                offenders.push(el.tagName + "." + cls);
              }
            });
            return {
              title: document.title.slice(0, 40),
              overflow: d.scrollWidth - d.clientWidth,
              offenders: [...new Set(offenders)].slice(0, 6),
              isLogin: !!document.querySelector(".login-page"),
            };
          }),
        );
      } catch (e) {
        r.error = String(e).slice(0, 100);
      }
      results.push(r);
    }
  }
  return {
    login: url1,
    results: results.filter((x) => x.overflow > 2 || x.isLogin || x.error),
  };
}
