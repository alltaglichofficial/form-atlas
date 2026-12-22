import { useState } from 'react';

export const meta = { ko: '파일 트리', en: 'Tree View', group: '내비게이션', desc: '폴더를 누르면 안쪽이 부드럽게 펼쳐지는 목록. 깊이에 상관없이 데이터만 넣으면 돼요.' };

const css = `
.tv{width:270px;padding:10px;box-sizing:border-box;border-radius:18px;background:#fff;color:#1b1e27;font:14px system-ui,sans-serif;box-shadow:0 14px 40px -18px #0005,0 0 0 1px #0000000d}
.tv ul{list-style:none;margin:0;padding:0}
.tv ul ul{margin-left:17px;padding-left:9px;border-left:1.5px solid #e6e9f0}
.tv-row{display:flex;align-items:center;gap:8px;width:100%;padding:7px 9px;border:0;border-radius:9px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.tv-row:hover{background:#f3f5fa}
.tv-row.on{background:#e8edff;color:#1c37b4;font-weight:600}
.tv-row i{width:0;height:0;border:5px solid transparent;border-left:6px solid #7a8091;border-right:0;transition:rotate .25s;flex:none}
.tv-row i.open{rotate:90deg}
.tv-row i.leaf{visibility:hidden}
.tv-row svg{width:18px;height:18px;flex:none}
.tv-row small{margin-left:auto;color:#7a8091}
.tv-kids{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .3s,visibility .3s}
.tv-kids.open{grid-template-rows:1fr;visibility:visible}
.tv-kids>div{overflow:hidden;min-height:0}
@media (prefers-reduced-motion:reduce){.tv-kids,.tv-row i{transition:none}}
`;
const tree = [
  { name: '브랜드', kids: [{ name: '로고', kids: [{ name: 'logo-black.svg' }, { name: 'logo-white.svg' }] }, { name: '색상표.pdf' }] },
  { name: '촬영본', kids: [{ name: '0914_고성.jpg' }, { name: '0921_을지로.jpg' }] }, { name: '메모.txt' },
];

function Node({ node, path, depth, picked, onPick }) {
  const [open, setOpen] = useState(depth < 1 && path === '브랜드');
  const folder = !!node.kids;
  return (
    <li role="treeitem" aria-expanded={folder ? open : undefined} aria-selected={picked === path}>
      <button className={'tv-row' + (picked === path ? ' on' : '')} onClick={() => { onPick(path); if (folder) setOpen(!open); }}>
        <i className={folder ? (open ? 'open' : '') : 'leaf'} />
        <svg viewBox="0 0 24 24" aria-hidden="true">{folder ? <path fill="#f5b740" d="M3 6a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /> : <path fill="#a9b4cc" d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />}</svg>
        {node.name}{folder && <small>{node.kids.length}</small>}
      </button>
      {folder && <div className={'tv-kids' + (open ? ' open' : '')}><div><ul role="group">
        {node.kids.map(k => <Node key={k.name} node={k} path={path + '/' + k.name} depth={depth + 1} picked={picked} onPick={onPick} />)}
      </ul></div></div>}
    </li>
  );
}

export default function TreeView({ data = tree, onSelect }) {
  const [picked, setPicked] = useState('브랜드/색상표.pdf');
  const pick = p => { setPicked(p); onSelect?.(p); };
  return (
    <div className="tv">
      <style>{css}</style>
      <ul role="tree" aria-label="파일">{data.map(n => <Node key={n.name} node={n} path={n.name} depth={0} picked={picked} onPick={pick} />)}</ul>
    </div>
  );
}
