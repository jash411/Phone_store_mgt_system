import { useState, useEffect } from 'react';
import { useStore, todayStr, stockValuation, COMPANY } from './store';
import logo from './assets/logo.png';
import logoIcon from './assets/logo-icon.png';
import Dashboard from './pages/Dashboard.jsx';
import POS from './pages/POS.jsx';
import Products from './pages/Products.jsx';
import Customers from './pages/Customers.jsx';
import Purchases from './pages/Purchases.jsx';
import Expenses from './pages/Expenses.jsx';
import Reports from './pages/Reports.jsx';
import Settings from './pages/Settings.jsx';
import SalesHistory from './pages/SalesHistory.jsx';

const PATHS = {
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  pos: 'M6 6h15l-1.5 9h-12zM6 6L5 3H2M9 21a1 1 0 100-2 1 1 0 000 2zM18 21a1 1 0 100-2 1 1 0 000 2z',
  products: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  customers: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
  purchases: 'M1 4h13v12H1zM14 8h4l4 4v4h-8zM5.5 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18.5 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  expenses: 'M5 2h14v20l-3.5-2-3.5 2-3.5-2L5 22zM9 8h6M9 12h6',
  reports: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  user: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M17.9 17.9A10.9 10.9 0 0112 20C5 20 1 12 1 12a18.5 18.5 0 015.1-5.9M9.9 4.2A9 9 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.2 3.2M1 1l22 22M14.1 14.1a3 3 0 11-4.2-4.2',
  logout: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9',
  phone: 'M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z',
};
export const Icon = ({ name, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

const ADMIN_TABS = [
  ['dashboard', 'Dashboard', 'dashboard'], ['pos', 'Sales (POS)', 'pos'], ['products', 'Products & Stock', 'products'],
  ['customers', 'Customers & Credit', 'customers'], ['purchases', 'Purchases', 'purchases'], ['expenses', 'Expenses', 'expenses'],
  ['reports', 'Reports', 'reports'], ['settings', 'Users & Settings', 'settings'],
];
const CASHIER_TABS = [['pos', 'Sales (POS)', 'pos'], ['history', 'Sales History', 'expenses'], ['stock', 'Available Stock', 'products']];

function Login({ users, onLogin }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const found = users.find((x) => x.username === u.trim() && x.password === p);
    if (found) onLogin(found.id);
    else setErr('Wrong username or password. Please try again.');
  };
  return (
    <div className="login-page">
      <section className="login-brand">
        <div className="logo-pill"><img src={logo} alt={COMPANY.name} /></div>
        <div>
          <h1>{COMPANY.system}</h1>
          <p>Sales, stock, customers and profit reports for your phone shop, all in one place.</p>
          <ul>
            <li>Fast point of sale with printed receipts</li>
            <li>Automatic stock updates and low-stock alerts</li>
            <li>Daily, weekly and monthly reports</li>
          </ul>
        </div>
        <div className="login-contact"><Icon name="phone" size={16} /> {COMPANY.name} · {COMPANY.phoneNice}</div>
      </section>

      <section className="login-form-side">
        <form className="login-card" onSubmit={submit}>
          <img className="login-icon" src={logoIcon} alt="" />
          <h2>Welcome back</h2>
          <p className="muted">Sign in to {COMPANY.system}</p>

          <label>Username
            <span className="input-wrap">
              <Icon name="user" />
              <input value={u} onChange={(e) => { setU(e.target.value); setErr(''); }} placeholder="Enter your username" autoComplete="username" autoFocus required />
            </span>
          </label>
          <label>Password
            <span className="input-wrap">
              <Icon name="lock" />
              <input type={show ? 'text' : 'password'} value={p} onChange={(e) => { setP(e.target.value); setErr(''); }} placeholder="Enter your password" autoComplete="current-password" required />
              <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} title={show ? 'Hide password' : 'Show password'}>
                <Icon name={show ? 'eyeOff' : 'eye'} />
              </button>
            </span>
          </label>
          {err && <p className="error">{err}</p>}
          <button className="btn primary big">Sign in</button>
          <p className="login-foot">Need help? Call {COMPANY.name}<br /><a href={`tel:${COMPANY.phone}`}>{COMPANY.phoneNice}</a></p>
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [data, setData] = useStore();
  const [userId, setUserId] = useState(() => sessionStorage.getItem('uid'));
  const [tab, setTab] = useState(null);
  const user = data.users.find((u) => u.id === userId);

  // Save a stock snapshot for today every time products change (builds your stock report history)
  useEffect(() => {
    const { total } = stockValuation(data.products);
    const snap = { date: todayStr(), units: total.units, costValue: total.cost, retailValue: total.retail };
    setData((d) => ({ ...d, snapshots: [...d.snapshots.filter((s) => s.date !== snap.date), snap].slice(-730) }));
    // eslint-disable-next-line
  }, [data.products]);

  if (!user) {
    return <Login users={data.users} onLogin={(id) => { sessionStorage.setItem('uid', id); setUserId(id); setTab(null); }} />;
  }

  const isAdmin = user.role === 'admin';
  const tabs = isAdmin ? ADMIN_TABS : CASHIER_TABS;
  const current = tab || tabs[0][0];
  const logout = () => { sessionStorage.removeItem('uid'); setUserId(null); };
  const props = { data, setData, user };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src={logoIcon} alt="" />
          <div><strong>Starcore</strong><span>Phone Management</span></div>
        </div>
        <nav>
          {tabs.map(([k, label, icon]) => (
            <button key={k} className={current === k ? 'nav active' : 'nav'} onClick={() => setTab(k)}>
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <div className="me">
            <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
            <div><strong>{user.name}</strong><span>{isAdmin ? 'Admin / Manager' : 'Cashier'}</span></div>
          </div>
          <button className="nav" onClick={logout}><Icon name="logout" /><span>Log out</span></button>
          <small>{COMPANY.name}<br />{COMPANY.phoneNice}</small>
        </div>
      </aside>
      <div className="content">
        <div className="topbar"><span>{data.settings.shopName}</span><span className="muted">{new Date().toDateString()}</span></div>
        <main>
          {current === 'dashboard' && isAdmin && <Dashboard {...props} />}
          {current === 'pos' && <POS {...props} />}
          {current === 'products' && isAdmin && <Products {...props} />}
          {current === 'history' && <SalesHistory {...props} />}
          {current === 'stock' && <Products {...props} readOnly />}
          {current === 'customers' && isAdmin && <Customers {...props} />}
          {current === 'purchases' && isAdmin && <Purchases {...props} />}
          {current === 'expenses' && isAdmin && <Expenses {...props} />}
          {current === 'reports' && isAdmin && <Reports {...props} />}
          {current === 'settings' && isAdmin && <Settings {...props} />}
        </main>
      </div>
    </div>
  );
}
