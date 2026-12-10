import { useState } from 'react';
import { Modal } from '../components';
import { CATEGORIES, isPhone, money, newId, num, todayStr } from '../store';

const blank = { name: '', category: 'Phone', brand: '', buyPrice: '', sellPrice: '', qty: '' };

export default function Products({ data, setData, user, readOnly }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [form, setForm] = useState(null);
  const [adj, setAdj] = useState(null);
  const low = data.settings.lowStock;

  const list = data.products.filter((p) => {
    const m = (p.name + ' ' + p.brand).toLowerCase().includes(q.toLowerCase());
    const c = cat === 'All' || (cat === '__phones' ? isPhone(p.category) : cat === '__acc' ? !isPhone(p.category) : p.category === cat);
    return m && c;
  });

  const log = (p, change, reason) => ({ id: newId(), date: todayStr(), productId: p.id, productName: p.name, change, reason, user: user.name });

  const save = (e) => {
    e.preventDefault();
    const p = { ...form, name: form.name.trim(), brand: form.brand.trim(), buyPrice: num(form.buyPrice), sellPrice: num(form.sellPrice), qty: Math.max(0, Math.floor(num(form.qty))) };
    if (!p.name) return alert('Enter the product name.');
    if (form.id) {
      setData((d) => ({ ...d, products: d.products.map((x) => (x.id === p.id ? p : x)) }));
    } else {
      p.id = newId();
      setData((d) => ({ ...d, products: [...d.products, p], stockLog: p.qty ? [...d.stockLog, log(p, p.qty, 'Opening stock')] : d.stockLog }));
    }
    setForm(null);
  };

  const remove = (p) => {
    if (confirm(`Delete "${p.name}"? Past sales stay in your reports.`)) setData((d) => ({ ...d, products: d.products.filter((x) => x.id !== p.id) }));
  };

  const applyAdj = (e) => {
    e.preventDefault();
    const n = Math.floor(num(adj.qty));
    if (n <= 0) return alert('Enter a quantity above 0.');
    const change = adj.type === 'add' ? n : -n;
    const p = adj.product;
    if (p.qty + change < 0) return alert('Cannot remove more than the stock you have.');
    setData((d) => ({
      ...d,
      products: d.products.map((x) => (x.id === p.id ? { ...x, qty: x.qty + change } : x)),
      stockLog: [...d.stockLog, log(p, change, adj.note || (change > 0 ? 'New stock arrival' : 'Damaged / lost'))],
    }));
    setAdj(null);
  };

  return (
    <div>
      <div className="row between">
        <h2>{readOnly ? 'Available Stock' : 'Products & Stock'}</h2>
        {!readOnly && <button className="btn primary" onClick={() => setForm({ ...blank })}>+ Add product</button>}
      </div>
      <div className="row">
        <input placeholder="Search name or brand..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="All">All</option>
          <option value="__phones">Phones only</option>
          <option value="__acc">Accessories only</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Category</th><th>Brand</th>
              {!readOnly && <th>Buy price</th>}
              <th>Sell price</th><th>Qty</th>
              {!readOnly && <th></th>}
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.category}</td><td>{p.brand}</td>
                {!readOnly && <td>{p.buyPrice}</td>}
                <td>{p.sellPrice}</td>
                <td className={p.qty < low ? 'low' : ''}>{p.qty} {p.qty === 0 ? '(out)' : p.qty < low ? '(low)' : ''}</td>
                {!readOnly && (
                  <td className="actions">
                    <button className="btn small" onClick={() => setAdj({ product: p, type: 'add', qty: '', note: '' })}>Adjust stock</button>
                    <button className="btn small" onClick={() => setForm({ ...p })}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(p)}>Delete</button>
                  </td>
                )}
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="7" className="muted">No products found.</td></tr>}
          </tbody>
        </table>
      </div>

      {form && (
        <Modal title={form.id ? 'Edit product' : 'Add product'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="form">
            <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label>Category
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Brand<input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></label>
            <label>Purchase price<input type="number" min="0" step="any" value={form.buyPrice} onChange={(e) => setForm({ ...form, buyPrice: e.target.value })} required /></label>
            <label>Selling price<input type="number" min="0" step="any" value={form.sellPrice} onChange={(e) => setForm({ ...form, sellPrice: e.target.value })} required /></label>
            <label>Quantity<input type="number" min="0" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} required /></label>
            <button className="btn primary">Save</button>
          </form>
        </Modal>
      )}

      {adj && (
        <Modal title={`Adjust stock: ${adj.product.name}`} onClose={() => setAdj(null)}>
          <form onSubmit={applyAdj} className="form">
            <p>Current stock: <strong>{adj.product.qty}</strong></p>
            <label>Action
              <select value={adj.type} onChange={(e) => setAdj({ ...adj, type: e.target.value })}>
                <option value="add">Add new stock arrival (+)</option>
                <option value="remove">Remove damaged / lost (-)</option>
              </select>
            </label>
            <label>Quantity<input type="number" min="1" value={adj.qty} onChange={(e) => setAdj({ ...adj, qty: e.target.value })} required /></label>
            <label>Note (optional)<input value={adj.note} onChange={(e) => setAdj({ ...adj, note: e.target.value })} /></label>
            <button className="btn primary">Apply</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
