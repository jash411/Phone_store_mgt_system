import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY, saleBalance, salePaid, saleQty, todayStr, timeStr } from './store';

const BLUE = [15, 70, 121];
const m = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });

function start(shop, title, sub) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFillColor(...BLUE);
  doc.rect(0, 0, 210, 24, 'F');
  doc.setTextColor(255);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
  doc.text(COMPANY.system, 14, 11);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  doc.text(`${COMPANY.name}  |  ${COMPANY.phoneNice}`, 14, 18);
  doc.setTextColor(20);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
  doc.text(title, 14, 35);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(90);
  doc.text(`${shop}  -  ${sub}   (amounts in ETB)`, 14, 41);
  doc.setTextColor(20);
  return { doc, y: 48 };
}

function section(ctx, title, head, body, opts = {}) {
  const { doc } = ctx;
  if (ctx.y > 255) { doc.addPage(); ctx.y = 18; }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
  doc.text(title, 14, ctx.y);
  autoTable(doc, {
    startY: ctx.y + 3,
    head: head ? [head] : undefined,
    body,
    theme: 'striped',
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: BLUE },
    margin: { left: 14, right: 14 },
    ...opts,
  });
  ctx.y = doc.lastAutoTable.finalY + 10;
}

function finish(ctx, filename) {
  const { doc } = ctx;
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120);
    doc.text(`Generated ${todayStr()} ${timeStr()}  |  Page ${i} of ${n}`, 14, 290);
  }
  doc.save(filename);
}

export function salesReportPDF({ shop, period, range, st, days }) {
  const when = range[0] === range[1] ? range[0] : `${range[0]} to ${range[1]}`;
  const ctx = start(shop, `${period[0].toUpperCase() + period.slice(1)} Sales Report`, when);

  section(ctx, 'Summary', null, [
    ['Total revenue', m(st.revenue)], ['Number of sales', st.count], ['Items sold', st.items],
    ['Gross profit (selling - purchase price)', m(st.gross)], ['Expenses', m(st.expTotal)],
    ['Net profit', m(st.net)], ['Unpaid credit from these sales', m(st.unpaid)],
  ], { theme: 'grid', columnStyles: { 0: { fontStyle: 'bold', cellWidth: 100 } } });

  section(ctx, 'Top-selling products', ['Product', 'Qty sold', 'Revenue'], st.top.map((t) => [t.name, t.qty, m(t.revenue)]));

  if (period !== 'daily') {
    section(ctx, 'Day by day', ['Date', 'Sales', 'Items', 'Revenue', 'Gross profit', 'Expenses', 'Net'],
      [...days.map((d) => [d.date, d.count, d.items, m(d.revenue), m(d.gross), m(d.expTotal), m(d.net)]),
       ['TOTAL', st.count, st.items, m(st.revenue), m(st.gross), m(st.expTotal), m(st.net)]]);
  }

  section(ctx, 'Sales', ['Invoice', 'Date', 'Customer', 'Items', 'Total', 'Paid', 'Balance'],
    st.sales.map((s) => [s.no, `${s.date} ${s.time}`, s.customerName || '-', saleQty(s), m(s.total), m(salePaid(s)), m(saleBalance(s))]));

  if (st.expenses.length) {
    section(ctx, 'Expenses', ['Date', 'Type', 'Note', 'Amount'], st.expenses.map((x) => [x.date, x.category, x.note, m(x.amount)]));
  }
  finish(ctx, `sales-report-${period}-${range[0]}.pdf`);
}

export function stockReportPDF({ shop, products, val, snapshots, low }) {
  const ctx = start(shop, 'Stock Report', todayStr());

  section(ctx, 'Stock valuation by category', ['Category', 'Units', 'Value at cost', 'Value at selling price'],
    [...val.rows.map((r) => [r.category, r.units, m(r.cost), m(r.retail)]),
     ['TOTAL', val.total.units, m(val.total.cost), m(val.total.retail)]]);

  const sorted = [...products].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  section(ctx, 'All products', ['Name', 'Category', 'Brand', 'Qty', 'Buy', 'Sell', 'Value (cost)', 'Status'],
    sorted.map((p) => [p.name, p.category, p.brand, p.qty, m(p.buyPrice), m(p.sellPrice), m(p.qty * p.buyPrice), p.qty === 0 ? 'OUT' : p.qty < low ? 'LOW' : 'OK']));

  if (snapshots.length) {
    section(ctx, 'Stock history (last 30 days saved)', ['Date', 'Units', 'Value at cost', 'Value at selling price'],
      [...snapshots].reverse().slice(0, 30).map((s) => [s.date, s.units, m(s.costValue), m(s.retailValue)]));
  }
  finish(ctx, `stock-report-${todayStr()}.pdf`);
}
