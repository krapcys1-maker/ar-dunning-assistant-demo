const queue = document.querySelector("#queue");
const runBtn = document.querySelector("#runBtn");
const machine = document.querySelector("#machine");
const csvInput = document.querySelector("#csvInput");

function money(value) {
  return `€${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function parseCsv(text) {
  return text.trim().split(/\r?\n/).slice(1).map((line) => {
    const [customer, invoice, amount, days] = line.split(",").map((part) => part.trim());
    return { customer, invoice, amount: Number(amount), days: Number(days) };
  }).filter((row) => row.customer && row.invoice && Number.isFinite(row.amount) && Number.isFinite(row.days));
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

function renderRows(sorted = false) {
  const order = { High: 0, Medium: 1, Low: 2 };
  const rows = parseCsv(csvInput.value).map((row) => ({
    ...row,
    risk: riskFor(row),
    stage: stage(row.days),
    score: row.days * 2 + row.amount / 1000
  })).sort((a, b) => sorted ? order[a.risk] - order[b.risk] || b.score - a.score : 0);
  const highest = [...rows].sort((a, b) => b.score - a.score)[0];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);

  queue.innerHTML = rows.map((row) => `
    <div class="row">
      <span>${row.customer}<br><em>${row.invoice} · ${row.stage}</em></span>
      <strong>${money(row.amount)}</strong>
      <em>${row.days}d overdue</em>
      <b class="risk ${row.risk}">${row.risk}</b>
    </div>
  `).join("");

  if (highest) {
    document.querySelector("#totalOverdue").textContent = money(total);
    document.querySelector("#highestRisk").textContent = highest.customer;
    document.querySelector("#nextAction").textContent = `${highest.stage} email`;
    document.querySelector("#draftSubject").textContent = `Subject: Payment follow-up for invoice ${highest.invoice}`;
    document.querySelector("#draftBody").textContent = `Hello, this is a polite follow-up regarding invoice ${highest.invoice}. Please review the outstanding balance of ${money(highest.amount)} and confirm the expected payment date.`;
  }
}

function runDemo() {
  renderRows(false);
  [...machine.querySelectorAll("[data-step]")].forEach((item) => item.classList.remove("active"));
  [...machine.querySelectorAll("[data-step]")].forEach((item, index) => {
    window.setTimeout(() => item.classList.add("active"), 250 + index * 520);
  });
  window.setTimeout(() => renderRows(true), 1500);
}

runBtn.addEventListener("click", runDemo);
runDemo();
