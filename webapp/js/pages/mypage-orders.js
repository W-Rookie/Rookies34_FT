requireLogin();
let page = 1;

async function load() {
  const f = document.getElementById('filter-form');
  const res = await api.getOrders({ period: f.period.value, keyword: f.keyword.value.trim(), page });
  if (res.code !== 'ok') return;

  document.getElementById('order-list').innerHTML = res.orders.length ? res.orders.map((o) => `
    <li class="order-card">
      <p class="order-date">${escapeHtml(String(o.ordered_at ?? '').slice(0, 10))} · 주문번호 ${escapeHtml(o.order_id)}</p>
      <p class="order-name">${escapeHtml(o.product_name)}${o.item_count > 1 ? ` 외 ${o.item_count - 1}건` : ''}</p>
      <p>${won(o.total_amount)} · <b>${escapeHtml(LABEL.orderStatus[normStatus(o.status)] || o.status)}</b></p>
      <a class="btn btn-small" href="order-detail.jsp?order_id=${encodeURIComponent(o.order_id)}">주문 상세</a>
    </li>`).join('') : '<li class="empty">주문 내역이 없습니다.</li>';

  renderPagination(document.getElementById('pagination'), page, res.num, (p) => { page = p; load(); });
}

document.getElementById('filter-form').onsubmit = (e) => { e.preventDefault(); page = 1; load(); };
load();
