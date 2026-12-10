import { useState } from 'react';
import { Modal } from '../components';
import { downloadFile, newId, num, todayStr, initialData, wipeAll } from '../store';

export default function Settings({ data, setData, user }) {
  const [u, setU] = useState({ name: '', username: '', password: '', role: 'cashier' });
  const [reset, setReset] = useState(null); // 'data' | 'full'
  const [word, setWord] = useState('');
  const [backupFirst, setBackupFirst] = useState(true);

  const addUser = (e) => {
    e.preventDefault();
    if (data.users.some((x) => x.username === u.username.trim())) return alert('That username is already used.');
    setData((d) => ({ ...d, users: [...d.users, { id: newId(), ...u, username: u.username.trim() }] }));
    setU({ name: '', username: '', password: '', role: 'cashier' });
  };
  const delUser = (x) => {
    if (x.id === user.id) return alert('You cannot delete your own account.');
    if (confirm(`Delete user ${x.username}?`)) setData((d) => ({ ...d, users: d.users.filter((y) => y.id !== x.id) }));
  };
  const resetPw = (x) => {
    const p = prompt(`New password for ${x.username}:`);
    if (p) setData((d) => ({ ...d, users: d.users.map((y) => (y.id === x.id ? { ...y, password: p } : y)) }));
  };
  const backup = () => downloadFile(`phoneshop_backup_${todayStr()}.json`, JSON.stringify(data, null, 2), 'application/json');
  const restore = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(r.result);
        if (!obj.products || !obj.sales || !obj.users) throw new Error();
        if (confirm('Replace ALL current data with this backup?')) setData(obj);
      } catch { alert('This is not a valid backup file.'); }
    };
    r.readAsText(file);
    e.target.value = '';
  };

  const doReset = () => {
    if (word.trim().toUpperCase() !== 'RESET') return alert('Type RESET to confirm.');
    if (backupFirst) backup();
    if (reset === 'data') {
      // wipe stock + all transactions, keep users and settings
      setData((d) => ({ ...initialData, users: d.users, settings: d.settings }));
      setReset(null); setWord('');
      alert('Stock and all transactions were cleared.');
    } else {
      wipeAll();
      sessionStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div>
      <h2>Users & Settings</h2>
      <div className="card form grid2">
        <label>Shop name<input value={data.settings.shopName} onChange={(e) => setData((d) => ({ ...d, settings: { ...d.settings, shopName: e.target.value } }))} /></label>
        <label>Low-stock alert when fewer than<input type="number" min="1" value={data.settings.lowStock} onChange={(e) => setData((d) => ({ ...d, settings: { ...d.settings, lowStock: Math.max(1, num(e.target.value)) } }))} /></label>
      </div>

      <h3>Users</h3>
      <form className="card form grid2" onSubmit={addUser}>
        <label>Full name<input value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} required /></label>
        <label>Username<input value={u.username} onChange={(e) => setU({ ...u, username: e.target.value })} required /></label>
        <label>Password<input value={u.password} onChange={(e) => setU({ ...u, password: e.target.value })} required /></label>
        <label>Role
          <select value={u.role} onChange={(e) => setU({ ...u, role: e.target.value })}>
            <option value="cashier">Sales / Cashier</option><option value="admin">Admin / Manager</option>
          </select>
        </label>
        <button className="btn primary">Add user</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Username</th><th>Role</th><th></th></tr></thead>
          <tbody>
            {data.users.map((x) => (
              <tr key={x.id}><td>{x.name}</td><td>{x.username}</td><td>{x.role === 'admin' ? 'Admin / Manager' : 'Cashier'}</td>
                <td className="actions"><button className="btn small" onClick={() => resetPw(x)}>Change password</button><button className="btn small danger" onClick={() => delUser(x)}>Delete</button></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Backup</h3>
      <p className="muted">Data is saved in this browser. Download a backup regularly (for example every evening) and keep it safe.</p>
      <div className="row">
        <button className="btn primary" onClick={backup}>Download full backup (JSON)</button>
        <label className="btn">Restore from backup<input type="file" accept=".json" hidden onChange={restore} /></label>
      </div>

      <h3>Reset (danger zone)</h3>
      <div className="card danger-zone">
        <div className="row between">
          <div><strong>Reset stock and transactions</strong><div className="muted">Deletes all products, stock, sales, customers, credit, purchases, expenses and reports. Users and settings stay.</div></div>
          <button className="btn danger" onClick={() => { setReset('data'); setWord(''); }}>Reset stock & transactions</button>
        </div>
        <div className="row between">
          <div><strong>Factory reset</strong><div className="muted">Erases everything, including users and settings. The app returns to the default admin and cashier accounts.</div></div>
          <button className="btn danger" onClick={() => { setReset('full'); setWord(''); }}>Factory reset</button>
        </div>
      </div>
      {reset && (
        <Modal title={reset === 'full' ? 'Factory reset' : 'Reset stock & transactions'} onClose={() => setReset(null)}>
          <div className="form">
            <p className="error">This cannot be undone. {reset === 'full' ? 'All data and users will be erased.' : 'All stock, sales and transaction records will be erased.'}</p>
            <label className="check"><input type="checkbox" checked={backupFirst} onChange={(e) => setBackupFirst(e.target.checked)} /> Download a backup file first (recommended)</label>
            <label>Type RESET to confirm<input value={word} onChange={(e) => setWord(e.target.value)} placeholder="RESET" /></label>
            <button className="btn danger" onClick={doReset}>Yes, erase now</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
