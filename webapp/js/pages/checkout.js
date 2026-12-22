// 주문서 — 장바구니에서 선택한 cart_item_ids를 sessionStorage로 받음
// 결제 흐름 (11/30, 포트원 V2 테스트 결제):
//   1) POST /api/orders          → 서버가 PENDING 주문 생성, order_id · payment_id · total_amount 응답
//   2) PortOne.requestPayment     → 카카오페이 테스트 결제창 (금액은 서버가 준 total_amount)
//   3) POST /api/orders/confirm   → order_id · payment_id · tx_id로 서버가 포트원에 조회해 검증 → PAID
//   모바일은 결제창이 페이지를 이동시키므로(REDIRECTION) 돌아온 뒤 이 화면에서 3)을 이어서 처리
// 결제중 창(11/30 협의, 임시): 주문 생성 후 '결제중입니다' 창을 먼저 띄우고 그 위에 포트원 결제창.
//   결제창을 닫거나 실패하면 결제중 창에서 [재결제](같은 주문·payment_id로 다시) / [결제 취소](창 닫기, 주문은 PENDING 유지)
requireLogin();

// 포트원 연동 정보 (노션 '결제 추가' 페이지). 브라우저에 노출되는 값이라 비밀 아님. API Secret은 WAS에만
const PORTONE = {
  storeId: 'store-6244b3e8-9316-47ed-a988-4925bb241e73',
  channelKey: 'channel-key-f4beffbd-9bba-45e4-8f9d-a25e5051b88f', // 카카오페이 테스트 채널 shop_test (MID TC0ONETIME)
  payMethod: 'EASY_PAY',                          // 카카오페이 채널은 EASY_PAY만 가능. 결제수단별 대응은 협의 중(1번)
};

const ids = JSON.parse(sessionStorage.getItem('checkout_ids') || '[]');
let data = null;

function couponDiscount(coupon, amount) {
  if (!coupon || amount < (coupon.min_order_amount || 0)) return 0;
  return coupon.discount_type === 'AMOUNT'
    ? coupon.discount_value
    : Math.floor(amount * coupon.discount_value / 100);
}

// 화면 표시용 예상 금액 — 규격서: 최종 금액은 POST /api/orders에서 서버가 다시 계산
function updateAmount() {
  const base = data.expected_amount;
  const coupon = data.coupons.find((c) => c.coupon_id === Number(document.getElementById('coupon').value));
  const cDisc = couponDiscount(coupon, base);
  const pointsInput = document.getElementById('use-points');
  const usePoints = Math.min(Math.max(0, Number(pointsInput.value) || 0), data.points, base - cDisc);
  pointsInput.value = usePoints;

  document.getElementById('amt-base').textContent = won(base);
  document.getElementById('amt-coupon').textContent = '-' + won(cDisc);
  document.getElementById('amt-points').textContent = '-' + won(usePoints);
  document.getElementById('amt-total').textContent = won(base - cDisc - usePoints);
}

function fillRecipient(addressId) {
  const a = data.addresses.find((x) => x.address_id === addressId);
  if (!a) return;
  document.getElementById('recipient_name').value = a.recipient_name;
  document.getElementById('recipient_phone').value = a.recipient_phone;
}

async function load() {
  if (!ids.length) {
    alert('주문할 상품이 없습니다.');
    location.href = 'cart.jsp';
    return;
  }
  const res = await api.checkout(ids);
  if (!assertOk(res, '주문서를 불러오지 못했습니다.')) return;
  data = res;

  document.getElementById('order-items').innerHTML = res.items.map((i) => `
    <li>${escapeHtml(i.name)} <span>${Number(i.quantity)}개</span>
      <b>${won(salePrice(i.price, i.discount_rate) * i.quantity)}</b></li>`).join('');

  document.getElementById('address-list').innerHTML = res.addresses.length
    ? res.addresses.map((a) => `
      <label class="address-item">
        <input type="radio" name="address_id" value="${Number(a.address_id)}" ${a.is_default ? 'checked' : ''}>
        ${a.is_default ? '<span class="badge">기본배송지</span>' : ''}
        [${escapeHtml(a.zipcode)}] ${escapeHtml(a.address)} ${escapeHtml(a.address_detail)}
      </label>`).join('')
    : '<p class="empty">등록된 배송지가 없습니다. <a href="mypage-addresses.jsp">배송지 추가</a></p>';

  const def = res.addresses.find((a) => a.is_default) || res.addresses[0];
  if (def) fillRecipient(def.address_id);

  document.getElementById('coupon').innerHTML = '<option value="">쿠폰 선택 안 함</option>' + res.coupons.map((c) => {
    const usable = res.expected_amount >= (c.min_order_amount || 0);
    const value = c.discount_type === 'AMOUNT' ? won(c.discount_value) : `${c.discount_value}%`;
    return `<option value="${Number(c.coupon_id)}" ${usable ? '' : 'disabled'}>${escapeHtml(c.coupon_name)} (${escapeHtml(value)}, ~${escapeHtml(c.valid_to)})${usable ? '' : ' - 최소주문금액 미달'}</option>`;
  }).join('');

  document.getElementById('my-points').textContent = won(res.points);
  updateAmount();
}

document.getElementById('address-list').onchange = (e) => fillRecipient(Number(e.target.value));
document.getElementById('coupon').onchange = updateAmount;
document.getElementById('use-points').onchange = updateAmount;
document.getElementById('use-all-points').onclick = () => {
  document.getElementById('use-points').value = data.points;
  updateAmount();
};

// ---------- 결제중 창 ----------
// pending: 결제 진행 중인 주문 { orderId, paymentId, amount, orderName, txId? }
// 모바일 리다이렉트 후에도 이어가도록 sessionStorage에도 보관
let pending = null;
const PENDING_KEY = 'pending_payment';
const modal = document.getElementById('pay-modal');
const modalMsg = document.getElementById('pay-modal-msg');
const retryBtn = document.getElementById('pay-retry');
const cancelBtn = document.getElementById('pay-cancel');

function savePending(p) {
  pending = p;
  if (p) sessionStorage.setItem(PENDING_KEY, JSON.stringify(p));
  else sessionStorage.removeItem(PENDING_KEY);
}
function openModal(msg) { modalMsg.textContent = msg; modal.hidden = false; }
function closeModal() { modal.hidden = true; }
function setBusy(busy) { retryBtn.disabled = busy; cancelBtn.disabled = busy; }

// 3) 서버 결제 검증 — 실패 사유는 내려오지 않음(code: no만, 11/30 협의)
async function confirmPayment() {
  setBusy(true);
  modalMsg.textContent = '결제를 확인하는 중입니다.';
  const res = await api.confirmOrder({ order_id: pending.orderId, payment_id: pending.paymentId, tx_id: pending.txId });
  if (res.code !== 'ok') {
    modalMsg.textContent = '결제 확인에 실패했습니다. 재결제를 누르면 확인을 다시 시도합니다.';
    setBusy(false);
    return;
  }
  // 장바구니는 confirm 성공 후 서버가 비움 (11/30 협의)
  const orderId = pending.orderId;
  savePending(null);
  sessionStorage.removeItem('checkout_ids');
  location.href = `order-complete.jsp?order_id=${encodeURIComponent(orderId)}`;
}

// 2) 포트원 결제창 — 금액은 화면 계산값이 아니라 서버 응답 total_amount
async function runPayment() {
  setBusy(true);
  modalMsg.textContent = '결제창에서 결제를 완료해 주세요.';
  const back = new URL(location.href);
  back.search = `?order_id=${encodeURIComponent(pending.orderId)}`;
  let pay;
  try {
    pay = await PortOne.requestPayment({
      storeId: PORTONE.storeId,
      channelKey: PORTONE.channelKey,
      paymentId: String(pending.paymentId),
      orderName: pending.orderName,
      totalAmount: Number(pending.amount),
      currency: 'KRW',
      payMethod: PORTONE.payMethod,
      redirectUrl: back.toString(), // 모바일: 결제 후 이 주소로 paymentId·txId·code가 붙어서 돌아옴
    });
  } catch (err) {
    pay = { code: 'SDK_ERROR', message: String(err && err.message || err) };
  }
  // 결제창을 닫거나 실패 → 결제중 창에 남아서 재결제 / 결제 취소 선택
  if (!pay || pay.code !== undefined) {
    modalMsg.textContent = `결제가 완료되지 않았습니다.${pay && pay.message ? ' (' + pay.message + ')' : ''} 재결제하거나 결제를 취소해 주세요.`;
    setBusy(false);
    return;
  }
  savePending({ ...pending, txId: pay.txId });
  await confirmPayment();
}

// 재결제: 결제는 됐는데 확인만 실패했으면 확인만 다시, 아니면 같은 주문으로 결제창 다시
retryBtn.onclick = () => (pending && pending.txId ? confirmPayment() : runPayment());

// 결제 취소: 창만 닫음. 서버 주문은 PENDING(결제 대기)으로 남음 — 취소 API 없음 (11/30 임시 결정)
cancelBtn.onclick = () => {
  savePending(null);
  closeModal();
  alert('결제를 취소했습니다. 이 주문은 주문 내역에 결제 대기로 남습니다.');
};

// 주문명: '첫 상품명 외 N건'
function orderNameOf(items) {
  if (!items || !items.length) return '신선마켓 주문';
  return items.length === 1 ? items[0].name : `${items[0].name} 외 ${items.length - 1}건`;
}

document.getElementById('checkout-form').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target;
  const addressId = f.querySelector('input[name="address_id"]:checked');
  if (!addressId) return alert('배송지를 선택해 주세요.');
  if (!f.agree_payment.checked) return alert('결제 진행에 동의해 주세요.');
  if (typeof PortOne === 'undefined') return alert('결제 모듈을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
  if (!/^store-[0-9a-f-]{36}$/.test(PORTONE.storeId)) return alert('결제 설정(Store ID)이 아직 등록되지 않았습니다.');

  const btn = f.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    // 1) 주문 생성 (요청값은 이전 그대로) → PENDING 주문
    const res = await api.createOrder({
      cart_item_ids: ids,
      address_id: Number(addressId.value),
      recipient_name: f.recipient_name.value.trim(),
      recipient_phone: f.recipient_phone.value.replace(/\D/g, ''),
      delivery_request: f.delivery_request.value.trim(),
      coupon_id: f.coupon.value ? Number(f.coupon.value) : undefined,
      use_points: Number(f.use_points.value) || 0,
      payment_method: f.payment_method.value,
      agree_payment: true,
    });
    if (!assertOk(res, '주문을 생성하지 못했습니다.')) return;

    savePending({ orderId: res.order_id, paymentId: res.payment_id, amount: res.total_amount, orderName: orderNameOf(data && data.items) });
    openModal('결제중입니다.');
    await runPayment();
  } finally {
    btn.disabled = false;
  }
};

// 모바일 리다이렉트로 돌아온 경우: ?order_id=..&paymentId=..&txId=..(&code=..&message=..)
async function resumeAfterRedirect() {
  // 주소창 값을 먼저 읽어둠 (아래에서 주소를 정리하므로)
  const orderId = qs('order_id'), retPaymentId = qs('paymentId'), txId = qs('txId'), code = qs('code'), message = qs('message');
  if (!orderId || (!txId && !code)) return false;
  history.replaceState(null, '', location.pathname); // 새로고침해도 같은 처리가 반복되지 않게
  const saved = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
  const id = /^\d+$/.test(orderId) ? Number(orderId) : orderId;
  pending = saved && String(saved.orderId) === String(orderId) ? saved : { orderId: id, paymentId: retPaymentId };
  if (code) {
    // 실패·취소로 돌아옴 → 결제중 창에서 재결제 / 결제 취소
    openModal(`결제가 완료되지 않았습니다.${message ? ' (' + message + ')' : ''} 재결제하거나 결제를 취소해 주세요.`);
    setBusy(false);
    if (!pending.amount) retryBtn.disabled = true; // 금액 정보가 없으면 재결제 불가 (다른 탭에서 돌아온 경우)
    return false; // 주문서 화면은 그대로 불러옴
  }
  savePending({ ...pending, paymentId: retPaymentId || pending.paymentId, txId });
  openModal('결제중입니다.');
  await confirmPayment();
  return true;
}

resumeAfterRedirect().then((handled) => { if (!handled) load(); });
