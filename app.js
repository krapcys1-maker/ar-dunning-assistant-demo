const queue = document.querySelector("#queue");
const runBtn = document.querySelector("#runBtn");
const exportBtn = document.querySelector("#exportBtn");
const machine = document.querySelector("#machine");
const csvInput = document.querySelector("#csvInput");
const errorBox = document.querySelector("#errorBox");
const accountsAnalyzed = document.querySelector("#accountsAnalyzed");
const highRiskAccounts = document.querySelector("#highRiskAccounts");
const cashAtRisk = document.querySelector("#cashAtRisk");
const draftGenerated = document.querySelector("#draftGenerated");
const totalOverdue = document.querySelector("#totalOverdue");
const highestRisk = document.querySelector("#highestRisk");
const nextAction = document.querySelector("#nextAction");
const draftSubject = document.querySelector("#draftSubject");
const draftBody = document.querySelector("#draftBody");
const reviewBadge = document.querySelector("#reviewBadge");

let currentRows = [];

function money(value) {
  return `EUR ${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function parseCsv(text) {
  const lines = String(text || "").trim().split(/\r?\n/).filter(Boolean);
  const body = lines[0] && /customer\s*,\s*invoice\s*,\s*amount\s*,\s*days/i.test(lines[0])
    ? lines.slice(1)
    : lines;

  return body.map((line) => {
    const [customer, invoice, amount, days] = line.split(",").map((part) => part.trim());
    const parsedAmount = Number(amount);
    const parsedDays = Number(days);
    if (!customer || !invoice || !Number.isFinite(parsedAmount) || !Number.isFinite(parsedDays)) return null;
    if (parsedAmount <= 0 || parsedDays < 0) return null;
    return { customer, invoice, amount: parsedAmount, days: parsedDays };
  }).filter(Boolean);
}

function riskFor(row) {
  if (row.days >= 31 || row.amount >= 8000) return "High";
  if (row.days >= 8 || row.amount >= 4000) return "Medium";
  return "Low";
}

function stage(days) {
  if (days <= 7) return "Gentle reminder";
  if (days <= 30) return "Dunning follow-up";
  return "Escalation";
}

function enrichRows(rows) {
  const riskOrder = { High: 0, Medium: 1, Low: 2 };
  return rows.map((row) => {
    const risk = riskFor(row);
    return {
      ...row,
      risk,
      stage: stage(row.days),
      score: row.days * 2 + row.amount / 1000 + (risk === "High" ? 40 : risk === "Medium" ? 15 : 0)
    };
  }).sort((a, b) => riskOrder[a.risk] - riskOrder[b.risk] || b.score - a.score);
}

function setError(message) {
  errorBox.hidden = !message;
  errorBox.textContent = message;
  machine.classList.toggle("has-error", Boolean(message));
}

function clearOutput() {
  queue.innerHTML = "";
  accountsAnalyzed.textContent = "0";
  highRiskAccounts.textContent = "0";
  cashAtRisk.textContent = "EUR 0";
  draftGenerated.textContent = "No";
  totalOverdue.textContent = "EUR 0";
  highestRisk.textContent = "No valid account";
  nextAction.textContent = "Add valid CSV";
  draftSubject.textContent = "Subject: Draft unavailable";
  draftBody.textContent = "Add at least one valid receivable row to generate a reviewable follow-up draft.";
  reviewBadge.textContent = "No draft";
  currentRows = [];
}

function buildDraft(row) {
  return {
    subject: `Subject: Action required: payment follow-up for invoice ${row.invoice}`,
    body: [
      `Hello ${row.customer},`,
      `our records show invoice ${row.invoice} has an outstanding balance of ${money(row.amount)} and is ${row.days} days overdue.`,
      "Could you please confirm the expected payment date or advise whether any information is blocking payment?",
      "This message is a synthetic draft and should be reviewed by a human before sending."
    ].join(" ")
  };
}

function renderRows() {
  const parsedRows = parseCsv(csvInput.value);
  if (!parsedRows.length) {
    setError("No valid receivables found. Use CSV rows like `Customer,AR-1001,4250,12` with positive amount and numeric overdue days.");
    clearOutput();
    return false;
  }

  setError("");
  currentRows = enrichRows(parsedRows);

  const highest = currentRows[0];
  const total = currentRows.reduce((sum, row) => sum + row.amount, 0);
  const highRisk = currentRows.filter((row) => row.risk === "High");
  const draft = buildDraft(highest);

  queue.innerHTML = currentRows.map((row) => `
    <div class="row">
      <span>${escapeHtml(row.customer)}<br><em>${escapeHtml(row.invoice)} / ${escapeHtml(row.stage)}</em></span>
      <strong>${money(row.amount)}</strong>
      <em>${row.days}d overdue</em>
      <b class="risk ${row.risk}">${row.risk}</b>
    </div>
  `).join("");

  accountsAnalyzed.textContent = String(currentRows.length);
  highRiskAccounts.textContent = String(highRisk.length);
  cashAtRisk.textContent = money(highRisk.reduce((sum, row) => sum + row.amount, 0));
  draftGenerated.textContent = "Yes";
  totalOverdue.textContent = money(total);
  highestRisk.textContent = highest.customer;
  nextAction.textContent = `${highest.stage} email`;
  draftSubject.textContent = draft.subject;
  draftBody.textContent = draft.body;
  reviewBadge.textContent = "Human review required";

  return true;
}

function toCsv(rows) {
  const header = ["customer", "invoice", "amount", "days_overdue", "risk", "stage", "score"];
  const body = rows.map((row) => [
    row.customer,
    row.invoice,
    row.amount,
    row.days,
    row.risk,
    row.stage,
    row.score.toFixed(1)
  ].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","));
  return [header.join(","), ...body].join("\n");
}

function exportQueue() {
  if (!currentRows.length && !renderRows()) return;

  const blob = new Blob([toCsv(currentRows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "synthetic-ar-collection-queue.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function runDemo() {
  const ok = renderRows();
  const items = [...machine.querySelectorAll("[data-step]")];
  items.forEach((item) => item.classList.remove("active"));
  if (!ok) return;

  items.forEach((item, index) => {
    window.setTimeout(() => item.classList.add("active"), 250 + index * 520);
  });
}

runBtn.addEventListener("click", runDemo);
exportBtn.addEventListener("click", exportQueue);
runDemo();
