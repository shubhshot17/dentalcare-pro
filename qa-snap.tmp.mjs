export default async function run(page, ui) {
  await page
    .goto("http://localhost:5173/contact", { waitUntil: "networkidle" })
    .catch(() => {});
  await page.waitForTimeout(2500);
  const full = await ui.snapshot({ full: true });
  const snap = await ui.snapshot();
  return { snapshot: snap, fullHead: full.slice(0, 3000) };
}
