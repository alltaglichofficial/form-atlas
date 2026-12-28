// 3D 파일 저장 단추. 3D가 있는 화면은 모두 이 세 가지를 같은 순서·같은 이름으로 내놓음
const el = (p, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; p && p.append(e); return e; };
export const FILES3D = { glb: ['GLB', '색과 질감까지. 블렌더, 웹, 파워포인트에서 열려요'], stl: ['STL', '3D 프린트용. 모든 슬라이서에서 열려요'], mf: ['3MF', '3D 프린트용. 크기와 단위가 함께 저장돼요'] };
/* make: { glb, stl, mf } 각각 async tell => 저장. notes: 화면마다 덧붙일 설명. small: 한 줄짜리 작은 단추 */
export function fileButtons(host, make, { notes = {}, say, small = false, ready = () => true } = {}) {
  const box = el(host, 'div', small ? 'xRow x3dFiles small' : 'x3dFiles'), all = []; let busy = false;
  for (const [k, [name, text]] of Object.entries(FILES3D)) {
    const b = el(box, 'button', small ? 'xSave' : 'x3dOut'), t = small ? b : el(b, 'strong', '', name + ' 저장'), label = small ? name : name + ' 저장'; if (small) b.textContent = label; else el(b, 'span', '', notes[k] || text); b.dataset.file = k; all.push(b);
    b.onclick = async () => { if (busy || !ready()) return; busy = true; for (const x of all) x.disabled = true; t.textContent = '만드는 중…'; await new Promise(r => setTimeout(r, 40)); try { await make[k](p => { t.textContent = `만드는 중 ${Math.round(p * 100)}%`; }); say(`${name} 파일을 저장했어요`); } catch (e) { console.warn(e); say(k === 'glb' ? '저장하지 못했어요. 다시 눌러 주세요' : '만들지 못했어요. 세밀함을 낮춰 다시 해 보세요'); } busy = false; for (const x of all) x.disabled = false; t.textContent = label; };
  }
  return box;
}
