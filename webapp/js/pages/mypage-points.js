// 마이페이지 > 적립금 — 잔액 + 내역 (컬리캐시 삭제 11/30, type은 POINT 고정)
requireLogin();
const type = 'POINT';
let page = 1;

async function load() {
  const res = await api.getPoints(type, page);
  if (res.code !== 'ok') return;
  document.getElementById('balance-label').textContent = `보유 ${LABEL.pointType[type]}`;
  document.getElementById('balance').textContent = won(res.balance);
  document.getElementById('history-list').innerHTML = res.histories.length ? res.histories.map((h) => `
    <tr>
      <td>${escapeHtml(String(h.created_at ?? '').slice(0, 10))}</td>
      <td>${escapeHtml(h.reason)}</td>
      <td class="${h.amount >= 0 ? 'plus' : 'minus'}">${h.amount >= 0 ? '+' : ''}${won(h.amount)}</td>
    </tr>`).join('') : '<tr><td colspan="3" class="empty">내역이 없습니다.</td></tr>';
  renderPagination(document.getElementById('pagination'), page, res.num, (p) => { page = p; load(); });
}

load();
