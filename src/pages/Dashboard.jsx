import { Stat } from '../components';
import { money, todayStr, getRange, periodStats, saleBalance, stockValuation } from '../store';

export default function Dashboard({ data }) {
  const t = todayStr();
  const today = periodStats(data, [t, t]);
  const month = periodStats(data, getRange('monthly', t));
  const low = data.products.filter((p) => p.qty < data.settings.lowStock);
  const debt = data.sales.reduce((a, s) => a + saleBalance(s), 0);
  const val = stockValuation(data.products).total;

  return (
    <div>
      <h2>Dashboard</h2>
      {low.length > 0 && (
        <div className="alert">
          <strong>Low stock warning:</strong> {low.length} item(s) have fewer than {data.settings.lowStock} left.
          <ul>
            {low.map((p) => (
              <li key={p.id}>{p.name} ({p.category}) — {p.qty === 0 ? 'OUT OF STOCK' : `${p.qty} left`}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid">
        <Stat label="Today's sales" value={money(today.revenue)} />
        <Stat label="Items sold today" value={today.items} />
        <Stat label="Today's profit (before expenses)" value={money(today.gross)} />
        <Stat label="This month's net profit" value={money(month.net)} tone={month.net < 0 ? 'bad' : 'good'} />
        <Stat label="Customer debts (unpaid)" value={money(debt)} tone={debt > 0 ? 'bad' : ''} />
        <Stat label="Stock value (at cost)" value={money(val.cost)} />
      </div>
    </div>
  );
}
