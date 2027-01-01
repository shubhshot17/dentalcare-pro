export default async function run(page, ui) {
  await page
    .goto("http://localhost:5173/contact", { waitUntil: "networkidle" })
    .catch(() => {});
  await page.waitForTimeout(2500);
  let snap = await ui.snapshot();
  await ui.fill(snap.match(/@(e\d+) textbox "Name"/)[1], "QA Tester");
  await ui.fill(
    snap.match(/@(e\d+) textbox "Email address"/)[1],
    "qa@example.com",
  );
  await ui.fill(
    snap.match(/@(e\d+) textbox "Phone number"/)[1],
    "+1 (555) 010-0140",
  );
  await ui.fill(
    snap.match(/@(e\d+) textbox "Message"/)[1],
    "This is a QA enquiry message to check the endpoint.",
  );
  await ui.click(snap.match(/@(e\d+) button "Send message"/)[1]);
  await page.waitForTimeout(2500);
  const full = await ui.snapshot({ full: true });
  return {
    successShown: full.includes("Thanks for reaching out"),
    errorShown: full.includes("couldn\u2019t send your message"),
    after: (await ui.snapshot()).slice(0, 800),
  };
}
