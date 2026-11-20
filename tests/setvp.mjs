export default async function run(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "load", timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return await page.evaluate(
    () =>
      document.documentElement.clientWidth +
      "x" +
      document.documentElement.clientHeight,
  );
}
