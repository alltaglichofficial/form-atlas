import { useMemo, useState } from 'react';

export const meta = { ko: '정렬 표', en: 'Sortable Table', group: '데이터', desc: '제목을 누르면 오름차순·내림차순으로 정렬되고, 줄을 골라 합계를 바로 볼 수 있는 표.' };

const css = `
.dt{width:400px;overflow:hidden;border-radius:18px;background:#fff;color:#1b1e27;font:14px system-ui,sans-serif;box-shadow:0 14px 40px -18px #0005,0 0 0 1px #0000000d}
.dt table{width:100%;border-collapse:collapse}
.dt th{padding:0;background:#f6f7fa;text-align:left}
.dt th button{width:100%;padding:12px;border:0;background:none;color:#535a6d;font:700 12.5px system-ui,sans-serif;text-align:inherit;cursor:pointer;white-space:nowrap}
.dt th button:hover{color:#1b1e27}
.dt th i{display:inline-block;width:12px;margin-left:3px;font-style:normal;opacity:.25;transition:transform .2s}
.dt th[aria-sort] i{opacity:1;color:#2449e8}
.dt th[aria-sort=descending] i{transform:rotate(180deg)}
.dt td{padding:11px 12px;border-top:1px solid #eef0f4;white-space:nowrap}
.dt .n{text-align:right;font-variant-numeric:tabular-nums}
.dt tbody tr{cursor:pointer}
.dt tbody tr:hover{background:#f9faff}
.dt tbody tr.on{background:#eef1ff}
.dt input{accent-color:#2449e8;width:16px;height:16px;vertical-align:middle}
.dt-foot{display:flex;justify-content:space-between;padding:12px 14px;background:#f6f7fa;border-top:1px solid #eef0f4}
.dt .up{color:#0f7a4f}.dt .down{color:#c0352b}
`;
const data = [
  { name: '리넨 셔츠', sold: 128, sales: 5120000, diff: 12 }, { name: '캔버스 백', sold: 342, sales: 8208000, diff: 31 },
  { name: '울 비니', sold: 57, sales: 1425000, diff: -18 }, { name: '세라믹 컵', sold: 210, sales: 3780000, diff: 4 },
];
const cols = [['name', '상품'], ['sold', '판매'], ['sales', '매출'], ['diff', '증감']];

export default function DataTable({ rows = data }) {
  const [sort, setSort] = useState(['sales', -1]);
  const [picked, setPicked] = useState(['캔버스 백']);
  const list = useMemo(() => [...rows].sort((a, b) => sort[1] * (typeof a[sort[0]] === 'string' ? a[sort[0]].localeCompare(b[sort[0]], 'ko') : a[sort[0]] - b[sort[0]])), [rows, sort]);
  const toggle = n => setPicked(p => p.includes(n) ? p.filter(x => x !== n) : [...p, n]);
  const sum = rows.filter(r => !picked.length || picked.includes(r.name)).reduce((a, r) => a + r.sales, 0);
  return (
    <div className="dt">
      <style>{css}</style>
      <table>
        <thead><tr><th aria-label="선택" />{cols.map(([k, label]) => (
          <th key={k} className={k === 'name' ? '' : 'n'} aria-sort={sort[0] === k ? (sort[1] > 0 ? 'ascending' : 'descending') : undefined}>
            <button onClick={() => setSort([k, sort[0] === k ? -sort[1] : 1])}>{label}<i>▲</i></button>
          </th>))}</tr></thead>
        <tbody>{list.map(r => (
          <tr key={r.name} className={picked.includes(r.name) ? 'on' : ''} onClick={() => toggle(r.name)}>
            <td><input type="checkbox" checked={picked.includes(r.name)} readOnly aria-label={r.name + ' 선택'} /></td>
            <td><b>{r.name}</b></td><td className="n">{r.sold}</td><td className="n">{(r.sales / 1e4).toLocaleString()}만</td>
            <td className={'n ' + (r.diff < 0 ? 'down' : 'up')}>{r.diff > 0 ? '+' : ''}{r.diff}%</td>
          </tr>))}</tbody>
      </table>
      <div className="dt-foot" aria-live="polite"><span>{picked.length ? picked.length + '개 선택' : '전체'}</span><b>합계 {(sum / 1e4).toLocaleString()}만 원</b></div>
    </div>
  );
}
