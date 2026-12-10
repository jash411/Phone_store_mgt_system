import { useState } from 'react';
import { money, newId, num, todayStr, getRange, inRange } from '../store';

const TYPES = ['Rent', 'Electricity', 'Transport', 'Salary', 'Internet / Airtime', 'Other'];

export default function Expenses({ data, setData }) {
  const empty = { date: todayStr(), category: 'Rent', note: '', amount: '' };
  const [f, setF] = useState(empty);
  const month = getRange('monthly', todayStr());
  const monthTotal = data.expenses.filter((x) => inRange(x.date, month)).reduce((a, x) => a + x.amount, 0);

  const save = (e) => {
    e.preventDefault();
    setData((d) => ({ ...d, expenses: [...d.expenses, { id: newId(), ...f, amount: num(f.amount) }] }));
    setF(empty);
  };
  const del = (x) => confirm('Delete this expense?') && setData((d) => ({ ...d, expenses: d.expenses.filter((e) => e.id !== x.id) }));

  return (
    <div>
      <h2>Shop Expenses</h2>
      <p className="muted">This month's expenses: <strong>{money(monthTotal)}</strong></p>
      <form className="card form grid2" onSubmit={save}>
        <label>Date<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></label>
        <label>Type
          <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <label>Note<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <label>Amount<input type="number" min="0" step="any" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required /></label>
        <button className="btn primary">Add expense</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Type</th><th>Note</th><th>Amount</th><th></th></tr></thead>
          <tbody>
            {[...data.expenses].sort((a, b) => b.date.localeCompare(a.date)).map((x) => (
              <tr key={x.id}><td>{x.date}</td><td>{x.category}</td><td>{x.note}</td><td>{money(x.amount)}</td><td><button className="btn small danger" onClick={() => del(x)}>Delete</button></td></tr>
            ))}
            {data.expenses.length === 0 && <tr><td colSpan="5" className="muted">No expenses yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
