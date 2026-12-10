import { useState } from 'react';
import { ReceiptModal, Stat } from '../components';
import { money, todayStr, getRange, daysIn, periodStats, stockValuation, isPhone, saleBalance, salePaid, saleQty } from '../store';
import { salesReportPDF, stockReportPDF } from '../pdf';

export default function Reports({ data }) {
  const [period, setPeriod] = useState('daily');
  const [anchor, setAnchor] = useState(todayStr());
  const [receipt, setReceipt] = useState(null);

  const range = getRange(period, anchor);
  const st = periodStats(data, range);
  const days = daysIn(range).map((d) => ({ date: d, ...periodStats(data, [d, d]) }));
  const val = stockValuation(data.products);
  const phones = data.products.filter((p) => isPhone(p.category));
  const acc = data.products.filter((p) => !isPhone(p.category));
  const sum = (arr, f) => arr.reduce((a, p) => a + f(p), 0);
  
  const exportSales = () => salesReportPDF({ shop: data.settings.shopName, period, range, st, days });
  const exportStock = () => stockReportPDF({ shop: data.settings.shopName, products: data.products, val, snapshots: data.snapshots, low: data.settings.lowStock });

  return (
    <div>
      <h2>Reports</h2>
      <div className="row">
        {['daily', 'weekly', 'monthly'].map((p) => (
          <button key={p} className={'btn small' + (period === p ? ' primary' : '')} onClick={() => setPeriod(p)}>{p[0].toUpperCase() + p.slice(1)}</button>
        ))}
        <input type="date" value={anchor} onChange={(e) => setAnchor(e.target.value || todayStr())} />
        <span className="muted">{range[0]}{range[0] !== range[1] && ' to ' + range[1]}</span>
      </div>

      <div className="grid">
        <Stat label="Total revenue" value={money(st.revenue)} />
        <Stat label="Items sold" value={st.items} />
        <Stat label="Gross profit (sell - buy price)" value={money(st.gross)} />
        <Stat label="Expenses" value={money(st.expTotal)} />
        <Stat label="Net profit" value={money(st.net)} tone={st.net < 0 ? 'bad' : 'good'} />
        <Stat label="Unpaid (credit)" value={money(st.unpaid)} />
      </div>
      <div className="row">
        <button className="btn primary" onClick={exportSales}>Download {period} sales report (PDF)</button>
      </div>

      <h3>Top-selling products</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Product</th><th>Qty sold</th><th>Revenue</th></tr></thead>
          <tbody>
            {st.top.map((t) => <tr key={t.name}><td>{t.name}</td><td>{t.qty}</td><td>{money(t.revenue)}</td></tr>)}
            {st.top.length === 0 && <tr><td colSpan="3" className="muted">No sales in this period.</td></tr>}
          </tbody>
        </table>
      </div>

      {period !== 'daily' && (
        <>
          <h3>Day by day</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Sales</th><th>Items</th><th>Revenue</th><th>Gross profit</th><th>Expenses</th><th>Net</th></tr></thead>
              <tbody>
                {days.map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.count}</td><td>{d.items}</td><td>{money(d.revenue)}</td><td>{money(d.gross)}</td><td>{money(d.expTotal)}</td><td>{money(d.net)}</td></tr>)}
              </tbody>
            </table>
          </div>
        </>
      )}

      <h3>Sales in this period</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Balance</th><th></th></tr></thead>
          <tbody>
            {[...st.sales].reverse().map((s) => (
              <tr key={s.id}>
                <td>{s.no}</td><td>{s.date} {s.time}</td><td>{s.customerName || '-'}</td><td>{saleQty(s)}</td><td>{money(s.total)}</td>
                <td className={saleBalance(s) > 0 ? 'low' : ''}>{money(saleBalance(s))}</td>
                <td><button className="btn small" onClick={() => setReceipt(s)}>Receipt</button></td>
              </tr>
            ))}
            {st.sales.length === 0 && <tr><td colSpan="7" className="muted">No sales.</td></tr>}
          </tbody>
        </table>
      </div>

      <h3>Stock valuation (current)</h3>
      <div className="grid">
        <Stat label={`Phones (${sum(phones, (p) => p.qty)} units)`} value={money(sum(phones, (p) => p.qty * p.buyPrice))} />
        <Stat label={`Accessories (${sum(acc, (p) => p.qty)} units)`} value={money(sum(acc, (p) => p.qty * p.buyPrice))} />
        <Stat label="Total at cost" value={money(val.total.cost)} />
        <Stat label="Total at selling price" value={money(val.total.retail)} />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Category</th><th>Units</th><th>Value at cost</th><th>Value at selling price</th></tr></thead>
          <tbody>
            {val.rows.map((r) => <tr key={r.category}><td>{r.category}</td><td>{r.units}</td><td>{money(r.cost)}</td><td>{money(r.retail)}</td></tr>)}
          </tbody>
        </table>
      </div>
      <button className="btn primary" onClick={exportStock}>Download stock report (PDF)</button>

      <h3>Stock history (saved automatically each day)</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Units in shop</th><th>Value at cost</th><th>Value at selling price</th></tr></thead>
          <tbody>
            {[...data.snapshots].reverse().slice(0, 60).map((s) => <tr key={s.date}><td>{s.date}</td><td>{s.units}</td><td>{money(s.costValue)}</td><td>{money(s.retailValue)}</td></tr>)}
          </tbody>
        </table>
      </div>

      {receipt && <ReceiptModal sale={receipt} shop={data.settings.shopName} onClose={() => setReceipt(null)} />}
    </div>
  );
}
