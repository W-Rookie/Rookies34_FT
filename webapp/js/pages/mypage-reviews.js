requireLogin();
let tab = 'writable';
let page = 1;

const listEl = document.getElementById('review-list');
const form = document.getElementById('review-form');

async function loadWritable() {
  const res = await api.getWritableReviews(page);
  if (res.code !== 'ok') return;
  listEl.innerHTML = res.items.length ? res.items.map((i) => `
    <li class="order-card">
      <p class="order-date">${escapeHtml(String(i.ordered_at ?? '').slice(0, 10))} · 주문번호 ${escapeHtml(i.order_id)}</p>
      <p class="order-name">${escapeHtml(i.name)}</p>
      <button type="button" class="btn btn-small" data-item="${escapeHtml(i.order_item_id)}" data-name="${escapeHtml(i.name)}">후기 쓰기</button>
    </li>`).join('') : '<li class="empty">작성 가능한 후기가 없습니다.</li>';
  renderPagination(document.getElementById('pagination'), page, res.num, (p) => { page = p; load(); }, SMALL_PAGE_SIZE);
}

async function loadWritten() {
  const res = await api.getMyReviews(page);
  if (res.code !== 'ok') return;
  listEl.innerHTML = res.reviews.length ? res.reviews.map((r) => `
    <li class="review">
      <p class="review-head"><span class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
        <a href="product.jsp?id=${encodeURIComponent(r.product_id)}">${escapeHtml(r.product_name)}</a> · ${escapeHtml(r.created_at)}</p>
      <p>${escapeHtml(r.content)}</p>
      <div class="review-imgs">${(r.images || []).map((src) => imgTag(src, '후기 사진')).join('')}</div>
    </li>`).join('') : '<li class="empty">작성한 후기가 없습니다.</li>';
  renderPagination(document.getElementById('pagination'), page, res.num, (p) => { page = p; load(); }, SMALL_PAGE_SIZE);
}

function load() {
  form.hidden = true;
  return tab === 'writable' ? loadWritable() : loadWritten();
}


function openWrite(orderItemId, productName) {
  form.reset();
  form.elements.order_item_id.value = orderItemId;
  document.getElementById('review-target').textContent = productName;
  form.hidden = false;
  form.scrollIntoView({ behavior: 'smooth' });
}

listEl.onclick = (e) => {
  const d = e.target.dataset;
  if (d.item) openWrite(d.item, d.name);
};

document.getElementById('cancel-btn').onclick = () => { form.hidden = true; };

form.onsubmit = async (e) => {
  e.preventDefault();
  const rating = form.querySelector('input[name="rating"]:checked');
  const content = form.elements.content.value.trim();
  if (!rating) return alert('별점을 선택해 주세요.');
  if (content.length < 10) return alert('후기는 10자 이상 작성해 주세요.');
  if (form.elements.images.files.length > 5) return alert('사진은 최대 5장까지 올릴 수 있습니다.');

  const fd = new FormData(form);
  if (!form.elements.images.files.length) fd.delete('images');
  const res = await api.createReview(fd);
  if (!assertOk(res, '후기를 저장하지 못했습니다. 이미 후기를 작성한 상품일 수 있습니다.')) return;
  alert('후기가 등록되었습니다. 등록한 후기는 수정·삭제할 수 없습니다.');
  history.replaceState(null, '', 'mypage-reviews.jsp'); 
  load();
};

renderTabs(document.getElementById('review-tabs'), { writable: '작성 가능한 후기', written: '작성한 후기' }, tab, (v) => { tab = v; page = 1; load(); });

load().then(() => {
  
  if (qs('order_item_id')) openWrite(qs('order_item_id'), qs('product') || '');
});
