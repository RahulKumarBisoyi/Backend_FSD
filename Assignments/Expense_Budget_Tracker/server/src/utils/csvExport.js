const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

function escapeCsvField(value) {
  if (value === null || value === undefined) {
    return "";
  }
  let text = String(value);
  if (FORMULA_PREFIX_RE.test(text) && !/^-\d+(\.\d+)?$/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function formatDateIso(dateValue) {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

function formatExpensesCsv(expenses = []) {
  const headers = [
    "Date",
    "Title",
    "Type",
    "Category",
    "Amount",
    "Payment Method",
    "Notes",
  ];

  const rows = expenses.map((item) => [
    formatDateIso(item.date),
    item.title || "",
    item.type || "expense",
    item.category || "Other",
    typeof item.amount === "number" ? item.amount.toFixed(2) : "0.00",
    item.paymentMethod || "Other",
    item.notes || "",
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvField).join(","))
    .join("\r\n");
}

module.exports = {
  escapeCsvField,
  formatExpensesCsv,
};
