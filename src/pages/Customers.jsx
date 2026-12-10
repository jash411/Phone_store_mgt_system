import { useState } from 'react';
import { Modal } from '../components';
import { money, num, round2, saleBalance, todayStr, PAY_METHODS } from '../store';

export default function Customers({ data, setData }) {
  const [q, setQ] = useState('');
  const [debtOnly, setDebtOnly] = useState(false);
  const [pay, setPay] = useState(null);

  const rows = data.customers
    .map((c) => {
      const sales = data.sales.filter((s) => s.customerId === c.id);
      return { ...c, sales, bought: sales.reduce((a, s) => a + s.total, 0), owes: round2(sales.reduce((a, s) => a + saleBalance(s), 0)) };
    })
    .filter((c) => (c.name + c.phone).toLowerCase().includes(q.toLowerCase()) && (!debtOnly || c.owes > 0));

  const record = (e) => {
    e.preventDefault();
    let amt = round2(num(pay.amount));
    if (amt <= 0) return alert('Enter an amount.');
    if (amt > pay.c.owes) return alert(`The customer only owes ${money(pay.c.owes)}.`);
    const open = pay.c.sales.filter((s) => saleBalance(s) > 0).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const updates = {};
    for (const s of open) {
      if (amt <= 0) break;
      const part = Math.min(amt, saleBalance(s));
      updates[s.id] = { date: todayStr(), method: pay.method, amount: round2(part) };
      amt = round2(amt - part);
    }
    setData((d) => ({ ...d, sales: d.sales.map((s) => (updates[s.id] ? { ...s, payments: [...s.payments, updates[s.id]] } : s)) }));
    setPay(null);
  };

  return (
    <div>
      <h2>Customers & Credit</h2>
      <div className="row">
        <input placeholder="Search name or phone..." value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="check"><input type="checkbox" checked={debtOnly} onChange={(e) => setDebtOnly(e.target.checked)} /> Show only customers who owe</label>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Phone</th><th>Total bought</th><th>Owes</th><th></th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td>{c.name || '-'}</td><td>{c.phone}</td><td>{money(c.bought)}</td>
                <td className={c.owes > 0 ? 'low' : ''}>{money(c.owes)}</td>
                <td className="actions">{c.owes > 0 && <button className="btn small primary" onClick={() => setPay({ c, amount: '', method: 'Cash' })}>Record payment</button>}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="5" className="muted">No customers yet. They are saved automatically at checkout.</td></tr>}
          </tbody>
        </table>
      </div>

      {pay && (
        <Modal title={`Payment from ${pay.c.name || pay.c.phone}`} onClose={() => setPay(null)}>
          <form onSubmit={record} className="form">
            <p>Remaining balance: <strong>{money(pay.c.owes)}</strong></p>
            <div className="muted">
              {pay.c.sales.filter((s) => saleBalance(s) > 0).map((s) => <div key={s.id}>{s.no} ({s.date}): owes {money(saleBalance(s))}</div>)}
            </div>
            <label>Amount received<input type="number" min="0" step="any" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} required /></label>
            <label>Method
              <select value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>
                {PAY_METHODS.filter((m) => m !== 'Credit').map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <button className="btn primary">Save payment</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
