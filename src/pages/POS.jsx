import { useState } from 'react';
import { ReceiptModal } from '../components';
import { isPhone, money, newId, num, round2, todayStr, timeStr, PAY_METHODS } from '../store';

export default function POS({ data, setData, user }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('All');
  const [cart, setCart] = useState([]); // [{id, qty}]
  const [discType, setDiscType] = useState('flat');
  const [discVal, setDiscVal] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState('Cash');
  const [paidInput, setPaidInput] = useState('');
  const [receipt, setReceipt] = useState(null);

  const products = data.products.filter((p) => {
    const m = (p.name + ' ' + p.brand).toLowerCase().includes(q.toLowerCase());
    const g = group === 'All' || (group === 'Phones' ? isPhone(p.category) : !isPhone(p.category));
    return m && g;
  });

  const lines = cart.map((c) => ({ ...c, p: data.products.find((x) => x.id === c.id) })).filter((l) => l.p);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.p.sellPrice, 0);
  const rawDisc = discType === 'percent' ? (subtotal * num(discVal)) / 100 : num(discVal);
  const discount = round2(Math.min(Math.max(rawDisc, 0), subtotal));
  const total = round2(subtotal - discount);
  const defaultPaid = method === 'Credit' ? 0 : total;
  const paid = round2(Math.min(Math.max(paidInput === '' ? defaultPaid : num(paidInput), 0), total));
  const balance = round2(total - paid);

  const add = (p) => {
    if (p.qty <= 0) return alert('This item is out of stock.');
    setCart((c) => {
      const ex = c.find((x) => x.id === p.id);
      if (!ex) return [...c, { id: p.id, qty: 1 }];
      if (ex.qty >= p.qty) { alert(`Only ${p.qty} in stock.`); return c; }
      return c.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x));
    });
  };
  const setQty = (l, v) => {
    const n = Math.floor(num(v));
    if (n <= 0) return setCart((c) => c.filter((x) => x.id !== l.id));
    setCart((c) => c.map((x) => (x.id === l.id ? { ...x, qty: Math.min(n, l.p.qty) } : x)));
  };

  const complete = () => {
    if (!lines.length) return alert('The cart is empty.');
    if (balance > 0 && (!name.trim() || !phone.trim())) return alert('For credit or partial payment, enter the customer name and phone.');
    const now = new Date();
    let customers = data.customers;
    let customerId = null;
    if (name.trim() || phone.trim()) {
      const ex = phone.trim() && customers.find((c) => c.phone === phone.trim());
      if (ex) customerId = ex.id;
      else { customerId = newId(); customers = [...customers, { id: customerId, name: name.trim(), phone: phone.trim() }]; }
    }
    const sale = {
      id: newId(),
      no: 'INV-' + String(1001 + data.sales.length),
      date: todayStr(now), time: timeStr(now), cashier: user.name,
      customerId, customerName: name.trim(), customerPhone: phone.trim(),
      items: lines.map((l) => ({ productId: l.p.id, name: l.p.name, qty: l.qty, price: l.p.sellPrice, cost: l.p.buyPrice })),
      subtotal, discount, total,
      payments: paid > 0 ? [{ date: todayStr(now), method: method === 'Credit' ? 'Credit deposit' : method, amount: paid }] : [],
    };
    setData((d) => ({
      ...d,
      customers,
      sales: [...d.sales, sale],
      products: d.products.map((p) => { const l = lines.find((x) => x.id === p.id); return l ? { ...p, qty: p.qty - l.qty } : p; }),
      stockLog: [...d.stockLog, ...lines.map((l) => ({ id: newId(), date: todayStr(now), productId: l.p.id, productName: l.p.name, change: -l.qty, reason: 'Sale ' + sale.no, user: user.name }))],
    }));
    setReceipt(sale);
    setCart([]); setDiscVal(''); setName(''); setPhone(''); setPaidInput(''); setMethod('Cash');
  };

  return (
    <div className="pos">
      <section>
        <h2>Sales (POS)</h2>
        <div className="row">
          <input placeholder="Search product..." value={q} onChange={(e) => setQ(e.target.value)} />
          {['All', 'Phones', 'Accessories'].map((g) => (
            <button key={g} className={'btn small' + (group === g ? ' primary' : '')} onClick={() => setGroup(g)}>{g}</button>
          ))}
        </div>
        <div className="products">
          {products.map((p) => (
            <button key={p.id} className="pcard" disabled={p.qty <= 0} onClick={() => add(p)}>
              <strong>{p.name}</strong>
              <span className="muted">{p.category}{p.brand ? ' · ' + p.brand : ''}</span>
              <span>{money(p.sellPrice)}</span>
              <span className={p.qty < data.settings.lowStock ? 'low' : 'muted'}>{p.qty === 0 ? 'Out of stock' : p.qty + ' in stock'}</span>
            </button>
          ))}
          {products.length === 0 && <p className="muted">No products found.</p>}
        </div>
      </section>

      <aside className="card cart">
        <h3>Cart</h3>
        {lines.length === 0 && <p className="muted">Click a product to add it.</p>}
        {lines.map((l) => (
          <div className="cart-line" key={l.id}>
            <div><strong>{l.p.name}</strong><div className="muted">{money(l.p.sellPrice)} each</div></div>
            <input type="number" className="qty" value={l.qty} min="0" onChange={(e) => setQty(l, e.target.value)} />
            <span>{money(l.qty * l.p.sellPrice)}</span>
          </div>
        ))}
        <div className="row">
          <label className="grow">Discount
            <input type="number" min="0" step="any" value={discVal} onChange={(e) => setDiscVal(e.target.value)} placeholder="0" />
          </label>
          <label>Type
            <select value={discType} onChange={(e) => setDiscType(e.target.value)}>
              <option value="flat">Flat (ETB)</option><option value="percent">Percent (%)</option>
            </select>
          </label>
        </div>
        <div className="r-line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="r-line"><span>Discount</span><span>- {money(discount)}</span></div>
        <div className="r-line bold"><span>Total</span><span>{money(total)}</span></div>

        <label>Customer name<input list="cust-names" value={name} onChange={(e) => { setName(e.target.value); const c = data.customers.find((x) => x.name === e.target.value); if (c) setPhone(c.phone); }} /></label>
        <datalist id="cust-names">{data.customers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
        <label>Customer phone<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <div className="row">
          <label className="grow">Payment method
            <select value={method} onChange={(e) => { setMethod(e.target.value); setPaidInput(''); }}>
              {PAY_METHODS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="grow">{method === 'Credit' ? 'Deposit paid now' : 'Amount paid'}
            <input type="number" min="0" step="any" value={paidInput} placeholder={String(defaultPaid)} onChange={(e) => setPaidInput(e.target.value)} />
          </label>
        </div>
        {balance > 0 && <p className="alert small">Balance on credit: <strong>{money(balance)}</strong></p>}
        <button className="btn primary big" onClick={complete}>Complete sale</button>
      </aside>

      {receipt && <ReceiptModal sale={receipt} shop={data.settings.shopName} onClose={() => setReceipt(null)} />}
    </div>
  );
}
