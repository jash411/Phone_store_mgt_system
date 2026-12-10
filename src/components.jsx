import { renderToStaticMarkup } from 'react-dom/server';
import { money, downloadFile, salePaid, saleBalance, COMPANY } from './store';

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className={'modal' + (wide ? ' wide' : '')} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="btn ghost" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Stat({ label, value, tone }) {
  return (
    <div className={'stat ' + (tone || '')}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

export function Receipt({ sale, shop }) {
  const paid = salePaid(sale);
  const bal = saleBalance(sale);
  return (
    <div className="receipt">
      <h2>{shop}</h2>
      <p className="center">Invoice {sale.no}</p>
      <p className="center">{sale.date} {sale.time}</p>
      <p>Cashier: {sale.cashier}</p>
      {sale.customerName || sale.customerPhone ? <p>Customer: {sale.customerName} {sale.customerPhone}</p> : null}
      <table>
        <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
        <tbody>
          {sale.items.map((i, k) => (
            <tr key={k}><td>{i.name}</td><td>{i.qty}</td><td>{i.price}</td><td>{i.qty * i.price}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="r-line"><span>Subtotal</span><span>{money(sale.subtotal)}</span></div>
      {sale.discount > 0 && <div className="r-line"><span>Discount</span><span>- {money(sale.discount)}</span></div>}
      <div className="r-line bold"><span>Total</span><span>{money(sale.total)}</span></div>
      {sale.payments.map((p, k) => (
        <div className="r-line" key={k}><span>Paid ({p.method}) {p.date}</span><span>{money(p.amount)}</span></div>
      ))}
      <div className="r-line"><span>Total paid</span><span>{money(paid)}</span></div>
      {bal > 0 && <div className="r-line bold"><span>Balance due</span><span>{money(bal)}</span></div>}
      <p className="center">Thank you for your purchase!</p>
      <p className="center small-print">System by {COMPANY.name} · {COMPANY.phoneNice}</p>
    </div>
  );
}

const RECEIPT_CSS = `body{font-family:Arial,sans-serif;max-width:380px;margin:20px auto;font-size:14px}
h2,.center{text-align:center}table{width:100%;border-collapse:collapse;margin:10px 0}
th,td{text-align:left;padding:4px 2px;border-bottom:1px solid #ddd}
.r-line{display:flex;justify-content:space-between;padding:2px 0}.bold{font-weight:bold;font-size:16px}.small-print{font-size:11px;color:#667}`;

export function ReceiptModal({ sale, shop, onClose }) {
  const download = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${sale.no}</title><style>${RECEIPT_CSS}</style></head><body>${renderToStaticMarkup(<Receipt sale={sale} shop={shop} />)}</body></html>`;
    downloadFile(`invoice-${sale.no}.html`, html, 'text/html');
  };
  return (
    <Modal title="Receipt" onClose={onClose}>
      <div className="receipt-print"><Receipt sale={sale} shop={shop} /></div>
      <div className="row end">
        <button className="btn" onClick={() => window.print()}>Print</button>
        <button className="btn" onClick={download}>Download</button>
      </div>
    </Modal>
  );
}
