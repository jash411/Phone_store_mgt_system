import { useState } from 'react';
import { ReceiptModal, Stat } from '../components';
import { money, todayStr, saleBalance, salePaid, saleQty } from '../store';

export default function SalesHistory({ data, user }) {
  const [from, setFrom] = useState(todayStr());
  const [to, setTo] = useState(todayStr());
  const [q, setQ] = useState('');
  const [mine, setMine] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const list = data.sales
    .filter((s) => s.date >= from && s.date <= to && (!mine || s.cashier === user.name))
    .filter((s) => (s.no + s.customerName + s.customerPhone + s.items.map((i) => i.name).join(' ')).toLowerCase().includes(q.toLowerCase()))
    .reverse();
  const total = list.reduce((a, s) => a + s.total, 0);

  return (
    <div>
      <h2>Sales History</h2>
      <div className="row">
        <label>From<input type="date" value={from} onChange={(e) => setFrom(e.target.value || todayStr())} /></label>
        <label>To<input type="date" value={to} onChange={(e) => setTo(e.target.value || todayStr())} /></label>
        <input placeholder="Search invoice, customer or product..." value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> My sales only</label>
      </div>
      <div className="grid">
        <Stat label="Number of sales" value={list.length} />
        <Stat label="Total sold" value={money(total)} />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Invoice</th><th>Date</th><th>Cashier</th><th>Customer</th><th>Items</th><th>Qty</th><th>Total</th><th>Paid</th><th>Balance</th><th></th></tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id}>
                <td>{s.no}</td><td>{s.date} {s.time}</td><td>{s.cashier}</td><td>{s.customerName || '-'}</td>
                <td>{s.items.map((i) => `${i.name} x${i.qty}`).join(', ')}</td><td>{saleQty(s)}</td>
                <td>{money(s.total)}</td><td>{money(salePaid(s))}</td>
                <td className={saleBalance(s) > 0 ? 'low' : ''}>{money(saleBalance(s))}</td>
                <td><button className="btn small" onClick={() => setReceipt(s)}>Receipt</button></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="10" className="muted">No sales found for this period.</td></tr>}
          </tbody>
        </table>
      </div>
      {receipt && <ReceiptModal sale={receipt} shop={data.settings.shopName} onClose={() => setReceipt(null)} />}
    </div>
  );
}
