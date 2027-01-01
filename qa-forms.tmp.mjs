export default async function run(page, ui) {
  const failures = [];

  // 1. Contact form
  await page
    .goto("http://localhost:5173/contact", { waitUntil: "networkidle" })
    .catch(() => {});
  await page.waitForTimeout(1500);
  let snap = await ui.snapshot();
  const fill = async (labelRe, value) => {
    const m = snap.match(labelRe);
    if (!m) {
      failures.push(`contact: field not found ${labelRe}`);
      return;
    }
    await ui.fill(m[1], value);
  };
  await fill(/@(e\d+) textbox[^\n]*"Name"/, "QA Tester");
  await fill(/@(e\d+) textbox[^\n]*"Email address"/, "qa@example.com");
  await fill(/@(e\d+) textbox[^\n]*"Phone number"/, "+1 (555) 010-0140");
  await fill(
    /@(e\d+) textbox[^\n]*"Message"/,
    "This is a QA enquiry message to check the endpoint.",
  );
  snap = await ui.snapshot();
  const send = snap.match(/@(e\d+) button[^\n]*"Send message"/);
  if (!send) failures.push("contact: send button not found");
  else await ui.click(send[1]);
  await page.waitForTimeout(2000);
  snap = await ui.snapshot();
  const contactSuccess = (await ui.snapshot({ full: true })).includes(
    "Thanks for reaching out",
  );
  const contactError = (await ui.snapshot({ full: true })).includes(
    "couldn\u2019t send your message",
  );

  // 2. Appointment form
  await page
    .goto("http://localhost:5173/appointments", { waitUntil: "networkidle" })
    .catch(() => {});
  await page.waitForTimeout(1500);
  const appt = { steps: [] };
  appt.steps.push("step1");
  await ui.fill(
    (await ui.snapshot()).match(/@(e\d+) textbox[^\n]*"Full name"/)[1],
    "QA Tester",
  );
  await ui.fill(
    (await ui.snapshot()).match(/@(e\d+) textbox[^\n]*"Email address"/)[1],
    "qa@example.com",
  );
  await ui.fill(
    (await ui.snapshot()).match(/@(e\d+) textbox[^\n]*"Phone number"/)[1],
    "+1 (555) 010-0140",
  );
  await ui.click(
    (await ui.snapshot()).match(/@(e\d+) button[^\n]*"Continue"/)[1],
  );
  await page.waitForTimeout(500);
  snap = await ui.snapshot();
  // selects: snapshot shows comboboxes
  const combos = [...snap.matchAll(/@(e\d+) combobox[^\n]*/g)].map((m) => m[0]);
  appt.combos = combos;
  await ui.click(combos[0].match(/@(e\d+)/)[1]);
  await page.waitForTimeout(300);
  snap = await ui.snapshot();
  const serviceOpt =
    snap.match(/@(e\d+) option[^\n]*"General Dentistry"/) ||
    snap.match(/@(e\d+) option[^\n]*General Dentistry/);
  if (serviceOpt) await ui.click(serviceOpt[1]);
  else appt.serviceOptionMissing = true;
  await page.waitForTimeout(300);
  snap = await ui.snapshot();
  const combo2 = [...snap.matchAll(/@(e\d+) combobox[^\n]*/g)].map((m) => m[0]);
  if (combo2[1]) await ui.click(combo2[1].match(/@(e\d+)/)[1]);
  await page.waitForTimeout(300);
  snap = await ui.snapshot();
  const doctorOpt = snap.match(/@(e\d+) option[^\n]*Dr\. Maya Chen/);
  if (doctorOpt) await ui.click(doctorOpt[1]);
  else appt.doctorOptionMissing = true;
  await page.waitForTimeout(300);
  snap = await ui.snapshot();
  appt.afterFields = snap;

  return { contactSuccess, contactError, appt, failures };
}
