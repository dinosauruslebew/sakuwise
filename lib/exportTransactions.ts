import type { Transaction } from "@/context/FinanceContext";

export interface ExportOptions {
  transactions: Transaction[];
  periodLabel: string;
  filterNote?: string;
  fileDate: string; // YYYY-MM-DD
}

const NAVY = "FF2B547E";
const SOFT_BLUE = "FFD9E1F2";
const GRID_LINE = "FFD9D9D9";
const TEXT_DARK = "FF1F2937";
const ACCOUNTING_FMT = '#,##0.00;(#,##0.00);"-"';

// Build the date in UTC so Excel shows the same calendar day in every timezone
function isoToUtcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function inferAccount(t: Transaction): string {
  const note = t.note?.trim();
  if (note) return note;
  return t.type === "income" ? "Savings" : "Checking";
}

const cellBorder = {
  top: { style: "thin" as const, color: { argb: GRID_LINE } },
  left: { style: "thin" as const, color: { argb: GRID_LINE } },
  bottom: { style: "thin" as const, color: { argb: GRID_LINE } },
  right: { style: "thin" as const, color: { argb: GRID_LINE } },
};

export async function exportTransactionsXlsx(opts: ExportOptions): Promise<void> {
  const { transactions, fileDate } = opts;
  if (transactions.length === 0) return;

  // Loaded only when the user exports, so the library does not slow down the dashboard
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "SakuWise";
  wb.created = new Date();

  // Sort chronologically so Overall Balance accumulates cleanly from oldest to newest
  const ordered = [...transactions].sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt
  );

  // ---------- Sheet 1: Income and Expenses ----------
  const ws = wb.addWorksheet("Income and Expenses", {
    views: [{ state: "frozen", ySplit: 3 }],
  });

  ws.columns = [
    { key: "account", width: 16 },
    { key: "date", width: 12 },
    { key: "description", width: 32 },
    { key: "category", width: 20 },
    { key: "income", width: 16 },
    { key: "expense", width: 16 },
    { key: "balance", width: 18 },
  ];

  // Row 1: Main Title
  ws.mergeCells("A1:G1");
  const titleCell = ws.getCell("A1");
  titleCell.value = "Income and Expenses";
  titleCell.font = { name: "Calibri", size: 16, bold: true, color: { argb: NAVY } };
  titleCell.alignment = { vertical: "middle", horizontal: "left" };
  ws.getRow(1).height = 28;

  // Row 2: Spacer
  ws.getRow(2).height = 10;

  // Row 3: Navy Blue Table Header
  const headerRow = ws.getRow(3);
  headerRow.values = [
    "Account",
    "Date",
    "Description",
    "Category",
    "Income\nMoney IN",
    "Expense\nMoney OUT",
    "Overall\nBalance",
  ];
  headerRow.height = 32;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = {
      top: { style: "thin", color: { argb: NAVY } },
      bottom: { style: "thin", color: { argb: NAVY } },
      left: { style: "thin", color: { argb: "FF4A6FA5" } },
      right: { style: "thin", color: { argb: "FF4A6FA5" } },
    };
  });

  // Data Rows (starting at Row 4)
  const firstRow = 4;
  let runningBalance = 0;
  let totalIncome = 0;
  let totalExpense = 0;

  ordered.forEach((t, i) => {
    const r = firstRow + i;
    const isIncome = t.type === "income";
    const incomeVal = isIncome ? t.amount : null;
    const expenseVal = !isIncome ? t.amount : null;

    if (isIncome) {
      totalIncome += t.amount;
      runningBalance += t.amount;
    } else {
      totalExpense += t.amount;
      runningBalance -= t.amount;
    }

    const row = ws.getRow(r);
    row.height = 20;
    row.getCell(1).value = inferAccount(t);
    row.getCell(2).value = isoToUtcDate(t.date);
    row.getCell(3).value = t.name;
    row.getCell(4).value = t.category;
    row.getCell(5).value = incomeVal;
    row.getCell(6).value = expenseVal;
    row.getCell(7).value = {
      formula: i === 0 ? `E${r}-F${r}` : `G${r - 1}+E${r}-F${r}`,
      result: runningBalance,
    };

    row.getCell(1).alignment = { vertical: "middle", horizontal: "left" };
    row.getCell(2).numFmt = "dd/mm/yy";
    row.getCell(2).alignment = { vertical: "middle", horizontal: "center" };
    row.getCell(3).alignment = { vertical: "middle", horizontal: "left" };
    row.getCell(4).alignment = { vertical: "middle", horizontal: "left" };

    for (const colIdx of [5, 6, 7]) {
      const c = row.getCell(colIdx);
      c.numFmt = ACCOUNTING_FMT;
      c.alignment = { vertical: "middle", horizontal: "right" };
    }

    for (let c = 1; c <= 7; c += 1) {
      const cell = row.getCell(c);
      cell.font = { name: "Calibri", size: 11, color: { argb: TEXT_DARK } };
      cell.border = cellBorder;
    }
  });

  const lastRow = firstRow + ordered.length - 1;

  // Bottom Summary Row (Total)
  const totalRow = ws.getRow(lastRow + 1);
  totalRow.height = 24;
  totalRow.getCell(1).value = "Total";
  totalRow.getCell(5).value = {
    formula: `SUM(E${firstRow}:E${lastRow})`,
    result: totalIncome,
  };
  totalRow.getCell(6).value = {
    formula: `SUM(F${firstRow}:F${lastRow})`,
    result: totalExpense,
  };
  totalRow.getCell(7).value = {
    formula: `G${lastRow}`,
    result: runningBalance,
  };

  for (let c = 1; c <= 7; c += 1) {
    const cell = totalRow.getCell(c);
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FF000000" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: SOFT_BLUE } };
    cell.border = {
      top: { style: "thin", color: { argb: NAVY } },
      bottom: { style: "double", color: { argb: NAVY } },
      left: { style: "thin", color: { argb: GRID_LINE } },
      right: { style: "thin", color: { argb: GRID_LINE } },
    };
    if (c >= 5) {
      cell.numFmt = ACCOUNTING_FMT;
      cell.alignment = { vertical: "middle", horizontal: "right" };
    } else {
      cell.alignment = { vertical: "middle", horizontal: "left" };
    }
  }

  ws.autoFilter = { from: "A3", to: `G${lastRow}` };
  ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 };

  // ---------- Sheet 2: By Category (Expenses) ----------
  const expenseOnly = ordered.filter((t) => t.type !== "income");
  if (expenseOnly.length > 0) {
    const byCategory = new Map<string, { count: number; sum: number }>();
    for (const t of expenseOnly) {
      const cur = byCategory.get(t.category) ?? { count: 0, sum: 0 };
      byCategory.set(t.category, { count: cur.count + 1, sum: cur.sum + t.amount });
    }
    const cats = [...byCategory.entries()].sort((a, b) => b[1].sum - a[1].sum);

    const ws2 = wb.addWorksheet("By Category", { views: [{ state: "frozen", ySplit: 3 }] });
    ws2.columns = [{ width: 24 }, { width: 18 }, { width: 20 }, { width: 12 }];

    ws2.mergeCells("A1:D1");
    const t2 = ws2.getCell("A1");
    t2.value = "Expense Summary by Category";
    t2.font = { name: "Calibri", size: 16, bold: true, color: { argb: NAVY } };
    ws2.getRow(1).height = 28;

    const h2 = ws2.getRow(3);
    h2.values = ["Category", "Transaction count", "Total", "Share"];
    h2.height = 24;
    h2.eachCell((cell, col) => {
      cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "right" };
      cell.border = cellBorder;
    });

    const catFirst = 4;
    const catLast = catFirst + cats.length - 1;
    const rangeCat = `'Income and Expenses'!$D$${firstRow}:$D$${lastRow}`;
    const rangeAmt = `'Income and Expenses'!$F$${firstRow}:$F$${lastRow}`;
    const totalRef = `$C$${catLast + 1}`;

    cats.forEach(([catName, v], i) => {
      const r = catFirst + i;
      const row = ws2.getRow(r);
      row.getCell(1).value = catName;
      row.getCell(2).value = { formula: `COUNTIF(${rangeCat},A${r})`, result: v.count };
      row.getCell(3).value = { formula: `SUMIF(${rangeCat},A${r},${rangeAmt})`, result: v.sum };
      row.getCell(4).value = {
        formula: `C${r}/${totalRef}`,
        result: totalExpense > 0 ? v.sum / totalExpense : 0,
      };
      row.getCell(3).numFmt = ACCOUNTING_FMT;
      row.getCell(4).numFmt = "0.0%";
      row.eachCell({ includeEmpty: true }, (cell, col) => {
        cell.font = { name: "Calibri", size: 11, color: { argb: TEXT_DARK } };
        cell.border = cellBorder;
        cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "right" };
      });
    });

    const t2Row = ws2.getRow(catLast + 1);
    t2Row.getCell(1).value = "Total";
    t2Row.getCell(2).value = {
      formula: `SUM(B${catFirst}:B${catLast})`,
      result: expenseOnly.length,
    };
    t2Row.getCell(3).value = {
      formula: `SUM(C${catFirst}:C${catLast})`,
      result: totalExpense,
    };
    t2Row.getCell(4).value = {
      formula: `SUM(D${catFirst}:D${catLast})`,
      result: totalExpense > 0 ? 1 : 0,
    };
    t2Row.getCell(3).numFmt = ACCOUNTING_FMT;
    t2Row.getCell(4).numFmt = "0.0%";
    t2Row.height = 24;
    for (let c = 1; c <= 4; c += 1) {
      const cell = t2Row.getCell(c);
      cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FF000000" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: SOFT_BLUE } };
      cell.border = {
        top: { style: "thin", color: { argb: NAVY } },
        bottom: { style: "double", color: { argb: NAVY } },
        left: { style: "thin", color: { argb: GRID_LINE } },
        right: { style: "thin", color: { argb: GRID_LINE } },
      };
      cell.alignment = { vertical: "middle", horizontal: c === 1 ? "left" : "right" };
    }
  }

  // ---------- Download ----------
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sakuwise-income-expenses-${fileDate}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
