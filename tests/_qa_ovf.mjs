import { login } from "./_qa_login.mjs";

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1024", width: 1024, height: 768 },
  { name: "tablet-820", width: 820, height: 1180 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "phone-390", width: 390, height: 844 },
  { name: "phone-360", width: 360, height: 800 },
];

const PAGES = [
  "/admin/dashboard.php",
  "/admin/clients/index.php",
  "/admin/clients/form.php",
  "/admin/clients/view.php?id=1",
  "/admin/vehicles/index.php",
  "/admin/vehicles/form.php",
  "/admin/vehicles/view.php?id=1",
  "/admin/mechanics/index.php",
  "/admin/inspections/form.php",
  "/admin/assignments/form.php",
  "/admin/repairs/index.php",
  "/admin/devis/index.php",
  "/admin/devis/form.php",
  "/admin/devis/view.php?id=1",
  "/admin/factures/form.php",
  "/admin/factures/view.php?id=1",
  "/admin/attendance/index.php",
  "/admin/attendance/history.php",
  "/admin/attendance/anomalies.php",
  "/admin/users/index.php",
  "/admin/roles/index.php",
  "/admin/logs/index.php",
  "/admin/settings.php",
  "/notifications/index.php",
  "/chat/index.php",
  "/search.php?q=a",
];

function measure() {
  const d = document.documentElement;
  const vw = d.clientWidth;
  const off = [];
  document.querySelectorAll("body *").forEach((el) => {
    let r;
    try {
      r = el.getBoundingClientRect();
    } catch (e) {
      return;
    }
    if (r.width < 1 || r.height < 1) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    if (cs.position === "fixed" || cs.position === "absolute") return;
    if (
      el.closest(".app-sidebar") &&
      !document.querySelector(".app-sidebar.open")
    )
      return;
    if (r.right > vw + 4) {
      const cls = String(
        el.className && el.className.baseVal !== undefined
          ? el.className.baseVal
          : el.className,
      )
        .split(" ")
        .slice(0, 2)
        .join(".");
      off.push(el.tagName + "." + cls + "=" + Math.round(r.right));
    }
  });
  return { ovf: d.scrollWidth - vw, off: [...new Set(off)].slice(0, 6) };
}

export default async function run(page) {
  const l = await login(page);
  if (!l.ok) return { login: l };
  const out = [];
  const vps = process.env.QA_VP
    ? process.env.QA_VP.split(",")
    : VIEWPORTS.map((v) => v.name);
  for (const v of VIEWPORTS) {
    if (!vps.includes(v.name)) continue;
    await page.setViewportSize({ width: v.width, height: v.height });
    for (const p of PAGES) {
      try {
        await page.goto("http://localhost/garage1" + p, {
          waitUntil: "domcontentloaded",
          timeout: 45000,
        });
        await page.waitForTimeout(150);
        const m = await page.evaluate(measure);
        if (m.ovf > 2 || m.off.length)
          out.push(v.name + " " + p + " ovf=" + m.ovf + " " + m.off.join(" "));
      } catch (e) {
        out.push(v.name + " " + p + " ERR " + String(e).slice(0, 60));
      }
    }
  }
  return out;
}
