// Mobile + tablet QA across key PROS AUTO pages.
const BASE = "http://localhost/garage1";

export default async function run(page, ui) {
  const results = [];
  const viewports = [
    { name: "phone-390", width: 390, height: 844 },
    { name: "phone-360", width: 360, height: 800 },
    { name: "tablet-820", width: 820, height: 1180 },
    { name: "tablet-768", width: 768, height: 1024 },
  ];
  const pages = [
    "/auth/login.php",
    "/search.php?q=a",
    "/notifications/index.php",
  ];

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const p of pages) {
      const issues = [];
      try {
        await page.goto(BASE + p, {
          waitUntil: "domcontentloaded",
          timeout: 45000,
        });
        await page.waitForTimeout(600);
        const m = await page.evaluate(() => {
          const d = document.documentElement;
          const overflowX = d.scrollWidth - d.clientWidth;
          const offenders = [];
          document.querySelectorAll("body *").forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && (r.right > d.clientWidth + 4 || r.left < -4)) {
              offenders.push(
                el.tagName +
                  "." +
                  String(el.className).split(" ").slice(0, 3).join("."),
              );
            }
          });
          return {
            vw: d.clientWidth,
            scrollW: d.scrollWidth,
            overflow: overflowX,
            offenders: [...new Set(offenders)].slice(0, 8),
            bodyChars: document.body.innerText.length,
          };
        });
        if (m.overflow > 2)
          issues.push(
            "horizontal overflow " +
              m.overflow +
              "px; offenders: " +
              m.offenders.join(" | "),
          );
        results.push({ viewport: vp.name, page: p, ...m, issues });
      } catch (e) {
        results.push({
          viewport: vp.name,
          page: p,
          error: String(e).slice(0, 120),
        });
      }
    }
  }
  return results;
}
