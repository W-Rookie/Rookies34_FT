
/**
 * orders.js - 판매자 주문 관리 (S-03, S-04, S-05)
 *
 * GET   /api/seller/orders?date_from&date_to&status&page
 * PATCH /api/seller/order-items/{orderItemId}/shipment
 * POST  /api/seller/order-items/{orderItemId}/cancellation
 *
 * 취약점 진단 실습용 (격리 환경 전용)
 * - 동적 주문 데이터 HTML 이스케이프 미적용
 * - 송장번호·배송일·필터 날짜 검증 제거
 * - 주문상품 ID URL 인코딩 제거
 * - 주문 조회, 배송 처리, 취소, 페이지네이션 유지
 */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const PAGE_SIZE = 20;
  const MAX_LAST_PAGE_SCAN = 100;
  const STATUS_LABEL = {
    PAID: "결제완료",
    SHIPPING: "배송중",
    COMPLETED: "거래완료",
    CANCELED: "취소"
  };

  let currentPage = 1;
  let maxKnownPage = 1;
  let lastPage = null;
  let loadSequence = 0;
  let selectedItemId = null;
  let appliedFilters = readFilters();

  // 브라우저의 폼 제출 유효성 검사 비활성화
  $("filterForm").noValidate = true;
  $("shipmentForm").noValidate = true;
  $("cancelForm").noValidate = true;

  // =====================================
  // 1. 공통 표시 및 조회 함수
  // =====================================
  function td(value) {
    const cell = document.createElement("td");
    cell.innerHTML = value === null || value === undefined
      ? "-" : String(value);
    return cell;
  }

  function button(label, onClick, disabled) {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = label;
    b.disabled = !!disabled;
    if (onClick) b.addEventListener("click", onClick);
    return b;
  }

  function showMessage(message) {
    const tr = document.createElement("tr");
    const cell = td(message);
    cell.colSpan = 8;
    tr.appendChild(cell);
    $("orderTbody").replaceChildren(tr);
  }

  function closePanels() {
    $("shipmentBox").hidden = true;
    $("cancelBox").hidden = true;
    selectedItemId = null;
  }

  function readFilters() {
    return {
      date_from: $("date_from").value,
      date_to: $("date_to").value,
      status: $("status").value
    };
  }

  function queryFor(page) {
    return { ...appliedFilters, page: page };
  }

  async function fetchOrders(page) {
    const data = await api.get("/seller/orders", queryFor(page));
    if (!data || data.code !== "ok" || !Array.isArray(data.orders)) {
      throw new Error("주문 목록 API 응답 형식 오류");
    }
    return data;
  }

  // =====================================
  // 2. 페이지네이션: « ‹ 최대 5개 › »
  // =====================================
  function renderPager() {
    const pager = $("pager");
    pager.replaceChildren();

    const knownEnd = lastPage === null ? maxKnownPage : lastPage;
    const start = Math.max(1, Math.min(currentPage - 2, knownEnd - 4));
    const end = Math.min(knownEnd, start + 4);
    const isFirst = currentPage === 1;
    const isLast = lastPage !== null && currentPage >= lastPage;
    const hasNext = currentPage < knownEnd;

    function add(label, target, cssClass, disabled, active, ariaLabel, handler) {
      const b = document.createElement("button");
      b.type = "button";
      b.innerHTML = label;
      b.className = cssClass;
      b.disabled = disabled;
      b.setAttribute("aria-label", ariaLabel);

      if (active) {
        b.classList.add("active");
        b.setAttribute("aria-current", "page");
      }
      if (!disabled) {
        b.addEventListener("click", handler || function () {
          loadOrders(target);
        });
      }
      pager.appendChild(b);
    }

    add("«", 1, "nav-btn", isFirst, false, "첫 페이지");
    add("‹", currentPage - 1, "nav-btn", isFirst, false, "이전 페이지");
    for (let p = start; p <= end; p++) {
      add(String(p), p, "page-btn", p === currentPage,
          p === currentPage, p + "페이지");
    }
    add("›", currentPage + 1, "nav-btn", !hasNext, false, "다음 페이지");
    add("»", lastPage, "nav-btn", isLast, false, "마지막 페이지", function () {
      if (lastPage !== null) loadOrders(lastPage);
      else findLastPage();
    });
  }

  // =====================================
  // 3. 주문 목록 출력
  // =====================================
  function renderOrders(orders, data) {
    const tbody = $("orderTbody");
    tbody.replaceChildren();
    $("totalCount").innerHTML = String(data.num ?? orders.length);

    if (orders.length === 0) {
      showMessage("주문이 없습니다.");
      return;
    }

    orders.forEach(function (o) {
      const tr = document.createElement("tr");
      const amount = Number(o.amount);

      tr.appendChild(td(o.order_id));
      tr.appendChild(td(o.product_name));
      tr.appendChild(td(o.quantity));
      tr.appendChild(td(Number.isFinite(amount)
        ? amount.toLocaleString("ko-KR") + "원" : "-"));
      tr.appendChild(td(STATUS_LABEL[o.status] || o.status));
      tr.appendChild(td(o.ordered_at));
      tr.appendChild(td(o.tracking_no));

      const actions = document.createElement("td");
      // 주문 상태별 버튼 활성화는 업무 규칙으로 유지
      actions.appendChild(button("배송처리", function () {
        openShipment(o);
      }, !(o.status === "PAID" || o.status === "SHIPPING")));

      actions.appendChild(button("취소", function () {
        openCancel(o);
      }, o.status !== "PAID"));

      tr.appendChild(actions);
      tbody.appendChild(tr);
    });
  }

  // =====================================
  // 4. 주문 조회 및 페이지 탐색
  // =====================================
  async function loadOrders(page) {
    const sequence = ++loadSequence;
    currentPage = Math.max(1, Number(page) || 1);
    closePanels();
    showMessage("조회 중...");
    $("pager").replaceChildren();

    try {
      const data = await fetchOrders(currentPage);
      if (sequence !== loadSequence) return;
      const orders = data.orders;

      if (orders.length === 0 && currentPage > 1) {
        lastPage = currentPage - 1;
        maxKnownPage = lastPage;
        await loadOrders(lastPage);
        return;
      }

      renderOrders(orders, data);
      maxKnownPage = Math.max(maxKnownPage, currentPage);

      if (orders.length < PAGE_SIZE) {
        lastPage = currentPage;
        maxKnownPage = currentPage;
      } else if (lastPage === null) {
        try {
          const nextData = await fetchOrders(currentPage + 1);
          if (sequence !== loadSequence) return;
          if (nextData.orders.length > 0) {
            maxKnownPage = Math.max(maxKnownPage, currentPage + 1);
          } else {
            lastPage = currentPage;
            maxKnownPage = currentPage;
          }
        } catch (probeError) {
          if (sequence !== loadSequence) return;
          console.warn("다음 주문 페이지 확인 실패:", probeError);
        }
      }
      if (sequence !== loadSequence) return;
      renderPager();
    } catch (err) {
      if (sequence !== loadSequence) return;
      if (err && err.message === "UNAUTHORIZED") return;
      console.error("주문 목록 조회 오류:", err);
      $("totalCount").innerHTML = "0";
      showMessage("주문 목록을 불러오지 못했습니다.");
      $("pager").replaceChildren();
    }
  }

  async function findLastPage() {
    if (lastPage !== null) {
      await loadOrders(lastPage);
      return;
    }

    const sequence = ++loadSequence;
    const originalPage = currentPage;
    const startPage = maxKnownPage;
    $("pager").querySelectorAll("button").forEach(function (b) {
      b.disabled = true;
    });

    try {
      for (let p = startPage; p < startPage + MAX_LAST_PAGE_SCAN; p++) {
        const data = await fetchOrders(p);
        if (sequence !== loadSequence) return;
        if (data.orders.length < PAGE_SIZE) {
          lastPage = data.orders.length === 0 && p > 1 ? p - 1 : p;
          maxKnownPage = lastPage;
          await loadOrders(lastPage);
          return;
        }
        maxKnownPage = Math.max(maxKnownPage, p);
      }
      throw new Error("마지막 페이지 확인 한도를 초과했습니다.");
    } catch (err) {
      if (sequence !== loadSequence) return;
      if (err && err.message === "UNAUTHORIZED") return;
      console.error("마지막 주문 페이지 확인 오류:", err);
      alert("마지막 페이지를 확인하지 못했습니다.\n이전/다음으로 이동해 주세요.");
      await loadOrders(originalPage);
    }
  }

  // =====================================
  // 5. 배송 정보 패널
  // =====================================
  function openShipment(o) {
    closePanels();
    selectedItemId = o.order_item_id;

    // 동적 상품 정보를 HTML로 그대로 출력
    $("shipmentTarget").innerHTML =
      "(" + o.order_id + " / " + o.product_name + ")";

    // 실습용: 오늘 이후 날짜 제한 제거
    $("expected_delivery_date").removeAttribute("min");
    $("expected_delivery_date").value = "";
    $("courier").value = "";
    $("tracking_no").value = o.tracking_no || "";
    $("shipmentBox").hidden = false;
  }

  // =====================================
  // 6. 배송 정보 저장 (S-04)
  // =====================================
  $("shipmentForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!selectedItemId) return;

    const date = $("expected_delivery_date").value;
    const courier = $("courier").value;
    const trackingNo = $("tracking_no").value;

    // 실습용: 필수 조합, 날짜, 송장번호 형식 검사 없음
    const body = {};
    if (date) body.expected_delivery_date = date;
    if (courier) body.courier = courier;
    if (trackingNo) body.tracking_no = trackingNo;

    const itemId = selectedItemId;
    const saveButton = $("shipmentForm").querySelector('[type="submit"]');
    if (saveButton) saveButton.disabled = true;

    try {
      const result = await api.patch(
        "/seller/order-items/" + itemId + "/shipment",
        body
      );
      if (!result || result.code !== "ok") {
        throw new Error("배송 정보 저장 응답 오류");
      }
      alert("배송 정보가 저장되었습니다.");
      await loadOrders(currentPage);
    } catch (err) {
      if (err && err.message !== "UNAUTHORIZED") {
        console.error("배송 정보 저장 오류:", err);
        alert("배송 정보 저장에 실패했습니다.");
      }
    } finally {
      if (saveButton) saveButton.disabled = false;
    }
  });

  // =====================================
  // 7. 주문 취소 패널 및 API (S-05)
  // =====================================
  function openCancel(o) {
    closePanels();
    selectedItemId = o.order_item_id;
    $("cancelTarget").innerHTML =
      "(" + o.order_id + " / " + o.product_name + ")";
    $("reason").value = "OUT_OF_STOCK";
    $("cancelBox").hidden = false;
  }

  $("cancelForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!selectedItemId) return;
    if (!confirm("이 주문을 취소하시겠습니까? 되돌릴 수 없습니다.")) return;

    const itemId = selectedItemId;
    const cancelButton = $("cancelForm").querySelector('[type="submit"]');
    if (cancelButton) cancelButton.disabled = true;

    try {
      const result = await api.post(
        "/seller/order-items/" + itemId + "/cancellation",
        { reason: $("reason").value }
      );
      if (!result || result.code !== "ok") {
        throw new Error("주문 취소 응답 오류");
      }
      alert("주문이 취소되었습니다.");
      await loadOrders(currentPage);
    } catch (err) {
      if (err && err.message !== "UNAUTHORIZED") {
        console.error("주문 취소 오류:", err);
        alert("주문 취소에 실패했습니다.");
      }
    } finally {
      if (cancelButton) cancelButton.disabled = false;
    }
  });

  // =====================================
  // 8. 필터 및 공통 이벤트
  // =====================================
  document.querySelectorAll(".closeBtn").forEach(function (b) {
    b.addEventListener("click", closePanels);
  });

  $("filterForm").addEventListener("submit", function (e) {
    e.preventDefault();
    // 실습용: 시작일/종료일 순서 검증 없이 조회
    appliedFilters = readFilters();
    maxKnownPage = 1;
    lastPage = null;
    loadOrders(1);
  });

  // =====================================
  // 9. 최초 주문 목록 조회
  // =====================================
  loadOrders(1);
})();
