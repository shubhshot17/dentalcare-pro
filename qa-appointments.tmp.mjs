export default async function run(page, ui) {
  await page
    .goto("http://localhost:5173/appointments", { waitUntil: "networkidle" })
    .catch(() => {});
  await page.waitForTimeout(2500);

  let snap = await ui.snapshot();
  const byLabel = (label) => {
    const line = snap
      .split("\n")
      .find(
        (l) =>
          l.includes(`"${label}"`) &&
          !l.includes("button") &&
          !l.includes("link"),
      );
    return line?.match(/@(e\d+)/)?.[1];
  };

  await ui.fill(byLabel("Full name"), "Alex Morgan");
  await ui.fill(byLabel("Email address"), "alex@example.com");
  await ui.fill(byLabel("Phone number"), "+1 (555) 010-0140");
  snap = await ui.snapshot();
  await ui.click(snap.match(/@(e\d+) button "Continue"/)[1]);
  await page.waitForTimeout(600);

  snap = await ui.snapshot();
  // select service via native select_option on the combobox ref
  const combos = [...snap.matchAll(/@(e\d+) combobox/g)].map((m) => m[1]);
  await page
    .locator(`[data-ref="${combos[0]}"]`)
    .selectOption({ label: "General Dentistry" })
    .catch(async () => {
      // fall back: click and choose option ref
      await ui.click(combos[0]);
      await page.waitForTimeout(200);
      const s2 = await ui.snapshot();
      const opt = s2.match(/@(e\d+) option[^\n]*General Dentistry/);
      if (opt) await ui.click(opt[1]);
    });
  await page.waitForTimeout(300);

  snap = await ui.snapshot();
  const combos2 = [...snap.matchAll(/@(e\d+) combobox/g)].map((m) => m[1]);
  await page
    .locator(`[data-ref="${combos2[1]}"]`)
    .selectOption({ label: "Dr. Maya Chen — fictional sample" })
    .catch(async () => {
      await ui.click(combos2[1]);
      await page.waitForTimeout(200);
      const s2 = await ui.snapshot();
      const opt = s2.match(/@(e\d+) option[^\n]*Dr\. Maya Chen/);
      if (opt) await ui.click(opt[1]);
    });
  await page.waitForTimeout(300);

  snap = await ui.snapshot();
  const dateRef = snap.match(/@(e\d+) textbox "Preferred date"/)?.[1];
  await ui.fill(dateRef, "2099-03-15");
  const timeRef = [...snap.matchAll(/@(e\d+) combobox/g)]
    .map((m) => m[1])
    .pop();
  await page
    .locator(`[data-ref="${timeRef}"]`)
    .selectOption({ label: "9:00 AM" })
    .catch(async () => {
      await ui.click(timeRef);
      await page.waitForTimeout(200);
      const s2 = await ui.snapshot();
      const opt = s2.match(/@(e\d+) option[^\n]*9:00 AM/);
      if (opt) await ui.click(opt[1]);
    });
  await page.waitForTimeout(300);

  snap = await ui.snapshot();
  await ui.click(snap.match(/@(e\d+) button "Continue"/)[1]);
  await page.waitForTimeout(600);

  snap = await ui.snapshot();
  const submit = snap.match(/@(e\d+) button "Submit Appointment Request"/);
  if (!submit) return { error: "submit button missing", snap };
  await ui.click(submit[1]);
  await page.waitForTimeout(2500);

  const full = await ui.snapshot({ full: true });
  return {
    confirmed: full.includes("REQUEST RECEIVED"),
    submitError: full.includes("couldn\u2019t send your appointment request"),
    headings: full
      .split("\n")
      .filter((l) => l.includes("heading"))
      .slice(0, 4),
  };
}
