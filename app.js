const receivables = [
  { customer: "Northwind Demo", invoice: "AR-1001", amount: "€4,250", days: 12, risk: "Medium" },
  { customer: "Atlas Sample Ltd", invoice: "AR-1002", amount: "€9,800", days: 37, risk: "High" },
  { customer: "Blue River Test", invoice: "AR-1003", amount: "€1,120", days: 5, risk: "Low" },
  { customer: "Nova Retail Demo", invoice: "AR-1004", amount: "€6,430", days: 24, risk: "Medium" }
];

const queue = document.querySelector("#queue");
const runBtn = document.querySelector("#runBtn");
const machine = document.querySelector("#machine");

function stage(days) {
  if (days <= 7) return "Gentle reminder";
  if (days <= 30) return "Dunning follow-up";
  return "Escalation";
}

function renderRows(sorted = false) {
  const order = { High: 0, Medium: 1, Low: 2 };
  const rows = [...receivables].sort((a, b) => sorted ? order[a.risk] - order[b.risk] || b.days - a.days : 0);
  queue.innerHTML = rows.map((row) => `
    <div class="row">
      <span>${row.customer}<br><em>${row.invoice} · ${stage(row.days)}</em></span>
      <strong>${row.amount}</strong>
      <em>${row.days}d overdue</em>
      <b class="risk ${row.risk}">${row.risk}</b>
    </div>
  `).join("");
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
