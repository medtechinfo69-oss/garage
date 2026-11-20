import { login } from "./_qa_login.mjs";

// QA_SHOTS='[{"w":1024,"h":768,"page":"/admin/dashboard.php"}]' ; writes PNGs into tests/_shots
export default async function run(page) {
  const l = await login(page);
  if (!l.ok) return { login: l };
  const shots = JSON.parse(process.env.QA_SHOTS || "[]");
  const done = [];
  for (const s of shots) {
    await page.setViewportSize({ width: s.w, height: s.h });
    await page.goto("http://localhost/garage1" + s.page, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    await page.waitForTimeout(400);
    const file = "c:/xampp/htdocs/garage1/tests/_shots/" + s.name + ".png";
    await page.screenshot({ path: file, fullPage: !!s.full });
    done.push(file);
  }
  return done;
}
