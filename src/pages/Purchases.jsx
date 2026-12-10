import { useState } from 'react';
import { money, newId, num, todayStr } from '../store';

export default function Purchases({ data, setData, user }) {
  const empty = { date: todayStr(), supplier: '', productId: '', qty: '', unitCost: '', paid: '' };
  const [f, setF] = useState(empty);
  const product = data.products.find((p) => p.id === f.productId);
  const total = num(f.qty) * num(f.unitCost);

  const save = (e) => {
    e.preventDefault();
    const qty = Math.floor(num(f.qty));
    if (!product || qty <= 0) return alert('Choose a product and a quantity.');
    const rec = {
      id: newId(), date: f.date, supplier: f.supplier.trim(), productId: product.id, productName: product.name,
      qty, unitCost: num(f.unitCost), total: qty * num(f.unitCost), paid: f.paid === '' ? qty * num(f.unitCost) : num(f.paid),
    };
    setData((d) => ({
      ...d,
      purchases: [...d.purchases, rec],
      // stock goes up and the purchase price is updated in one step
      products: d.products.map((p) => (p.id === product.id ? { ...p, qty: p.qty + qty, buyPrice: rec.unitCost } : p)),
      stockLog: [...d.stockLog, { id: newId(), date: f.date, productId: product.id, productName: product.name, change: qty, reason: 'Purchase from ' + (rec.supplier || 'supplier'), user: user.name }],
    }));
    setF(empty);
  };

  return (
    <div>
      <h2>Purchases (stock from suppliers)</h2>
      <form className="card form grid2" onSubmit={save}>
        <label>Date<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></label>
        <label>Supplier<input value={f.supplier} onChange={(e) => setF({ ...f, supplier: e.target.value })} required /></label>
        <label>Product
          <select value={f.productId} onChange={(e) => { const p = data.products.find((x) => x.id === e.target.value); setF({ ...f, productId: e.target.value, unitCost: p ? p.buyPrice : '' }); }} required>
            <option value="">Choose...</option>
            {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} (stock {p.qty})</option>)}
          </select>
        </label>
        <label>Quantity bought<input type="number" min="1" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} required /></label>
        <label>Cost per unit<input type="number" min="0" step="any" value={f.unitCost} onChange={(e) => setF({ ...f, unitCost: e.target.value })} required /></label>
        <label>Amount paid (blank = full {money(total)})<input type="number" min="0" step="any" value={f.paid} onChange={(e) => setF({ ...f, paid: e.target.value })} /></label>
        <button className="btn primary">Save purchase & add to stock</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Supplier</th><th>Product</th><th>Qty</th><th>Unit cost</th><th>Total</th><th>Paid</th><th>Owed to supplier</th></tr></thead>
          <tbody>
            {[...data.purchases].reverse().map((p) => (
              <tr key={p.id}><td>{p.date}</td><td>{p.supplier}</td><td>{p.productName}</td><td>{p.qty}</td><td>{p.unitCost}</td><td>{money(p.total)}</td><td>{money(p.paid)}</td><td>{money(p.total - p.paid)}</td></tr>
            ))}
            {data.purchases.length === 0 && <tr><td colSpan="8" className="muted">No purchases recorded.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
