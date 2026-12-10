import { useState, useEffect } from 'react';

const KEY = 'phoneshop_data_v1';

export const CATEGORIES = ['Phone', 'Charger', 'Case', 'Earphones', 'Cable', 'Screen Protector', 'Power Bank', 'Other'];
export const PAY_METHODS = ['Cash', 'Bank Transfer', 'Mobile Money', 'Credit'];
export const isPhone = (c) => c === 'Phone';

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const z = (n) => String(n).padStart(2, '0');
export const todayStr = (d = new Date()) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
export const timeStr = (d = new Date()) => `${z(d.getHours())}:${z(d.getMinutes())}`;
export const money = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ETB';
export const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const round2 = (n) => Math.round(n * 100) / 100;

const initial = {
  settings: { shopName: 'My Phone Shop', lowStock: 3 },
  users: [
    { id: 'u1', name: 'Shop Manager', username: 'admin', password: 'admin123', role: 'admin' },
    { id: 'u2', name: 'Cashier', username: 'cashier', password: 'cashier123', role: 'cashier' },
  ],
  products: [],
  customers: [],
  sales: [],
  purchases: [],
  expenses: [],
  stockLog: [],
  snapshots: [],
};

export function useStore() {
  const [data, setData] = useState(() => {
    try {
      const s = localStorage.getItem(KEY);
      return s ? { ...initial, ...JSON.parse(s) } : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      alert('Could not save data: browser storage is full.');
    }
  }, [data]);
  return [data, setData];
}

/* ---------- sale helpers ---------- */
export const saleCost = (s) => s.items.reduce((a, i) => a + i.qty * i.cost, 0);
export const salePaid = (s) => s.payments.reduce((a, p) => a + p.amount, 0);
export const saleBalance = (s) => round2(s.total - salePaid(s));
export const saleQty = (s) => s.items.reduce((a, i) => a + i.qty, 0);

/* ---------- date ranges ---------- */
export function getRange(period, anchor) {
  const d = new Date(anchor + 'T00:00:00');
  if (period === 'daily') return [anchor, anchor];
  if (period === 'weekly') {
    const start = new Date(d);
    start.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return [todayStr(start), todayStr(end)];
  }
  return [todayStr(new Date(d.getFullYear(), d.getMonth(), 1)), todayStr(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
}
export const inRange = (date, [s, e]) => date >= s && date <= e;
export function daysIn([s, e]) {
  const out = [];
  for (let d = new Date(s + 'T00:00:00'); todayStr(d) <= e; d.setDate(d.getDate() + 1)) out.push(todayStr(d));
  return out;
}

/* ---------- statistics for a date range ---------- */
export function periodStats(data, range) {
  const sales = data.sales.filter((s) => inRange(s.date, range));
  const expenses = data.expenses.filter((x) => inRange(x.date, range));
  const revenue = sales.reduce((a, s) => a + s.total, 0);
  const cost = sales.reduce((a, s) => a + saleCost(s), 0);
  const expTotal = expenses.reduce((a, x) => a + x.amount, 0);
  const gross = revenue - cost; // revenue already has discounts removed
  const top = {};
  sales.forEach((s) =>
    s.items.forEach((i) => {
      top[i.name] = top[i.name] || { name: i.name, qty: 0, revenue: 0 };
      top[i.name].qty += i.qty;
      top[i.name].revenue += i.qty * i.price;
    })
  );
  return {
    sales,
    expenses,
    count: sales.length,
    revenue,
    items: sales.reduce((a, s) => a + saleQty(s), 0),
    cost,
    gross,
    expTotal,
    net: gross - expTotal,
    unpaid: sales.reduce((a, s) => a + saleBalance(s), 0),
    top: Object.values(top).sort((a, b) => b.qty - a.qty).slice(0, 10),
  };
}

export function stockValuation(products) {
  const byCat = {};
  products.forEach((p) => {
    const c = (byCat[p.category] = byCat[p.category] || { category: p.category, units: 0, cost: 0, retail: 0 });
    c.units += p.qty;
    c.cost += p.qty * p.buyPrice;
    c.retail += p.qty * p.sellPrice;
  });
  const rows = Object.values(byCat);
  const total = rows.reduce((a, r) => ({ units: a.units + r.units, cost: a.cost + r.cost, retail: a.retail + r.retail }), { units: 0, cost: 0, retail: 0 });
  return { rows, total };
}

/* ---------- file helpers ---------- */
export function downloadFile(name, text, mime = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
export function downloadCSV(name, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  downloadFile(name, '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\n'), 'text/csv;charset=utf-8');
}

/* ---------- company / system branding ---------- */
export const COMPANY = {
  name: 'Starcore System Technologies',
  system: 'Starcore Phone Management System',
  phone: '+251915618227',
  phoneNice: '+251 915 618 227',
};

/* ---------- reset helpers ---------- */
export const initialData = initial;
export const wipeAll = () => localStorage.removeItem(KEY); // used by factory reset
