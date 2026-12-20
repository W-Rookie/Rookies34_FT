/**
 * revenue.js - 판매자 수익금 내역 조회 (S-07)
 *
 * GET /api/seller/revenues?status&date_from&date_to&page
 *
 * 취약점 진단 실습용 프론트엔드
 * - 정산 예정액 조회
 * - 관리자 정산 처리 상태 표시
 * - 전체 수익금 데이터를 모아 날짜 최신순으로 정렬
 * - 페이지당 10건 출력
 * - HTML 출력 이스케이프 미적용
 * - 프론트엔드 날짜 범위 검증 미적용
 * - 실제 API 사용 / 더미데이터 사용하지 않음
 */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const PAGE_SIZE = 10;
  const MAX_FETCH_PAGES = 100;

  // 실제 API 연동 경로
  const API_PATH = "/seller/revenues";

  const STATUS_LABEL = {
    PENDING: "정산 대기",
    COMPLETED: "정산 완료",
    CANCELED: "정산 취소"
  };

  let currentPage = 1;
  let revenues = [];
  let requestSequence = 0;
  let appliedFilters = readFilters();

  // =====================================
  // 1. 금액 및 테이블 셀
  // =====================================

  function won(value) {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "-";
    }

    const number = Number(value);

    return Number.isFinite(number)
      ? number.toLocaleString("ko-KR") + "원"
      : "-";
  }

  function td(value) {
    const cell = document.createElement("td");

    // 실습용: 기존 HTML 출력 방식 유지
    cell.innerHTML =
      value === null || value === undefined
        ? "-"
        : String(value);

    return cell;
  }

  function showMessage(message) {
    const row = document.createElement("tr");
    const cell = td(message);

    cell.colSpan = 6;
    row.appendChild(cell);

    $("revenueTbody").replaceChildren(row);
  }

  // =====================================
  // 2. 조회 조건 및 API 응답
  // =====================================

  function readFilters() {
    return {
      status: $("status").value,
      date_from: $("date_from").value,
      date_to: $("date_to").value
    };
  }

  function checkResponse(data) {
    if (
      !data ||
      data.code !== "ok" ||
      !Array.isArray(data.revenues)
    ) {
      throw new Error(
        "수익금 내역 API 응답 형식 오류"
      );
    }

    return data.revenues;
  }

  // =====================================
  // 3. 페이지네이션
  // « ‹ 1 2 3 4 5 › »
  // =====================================

  function renderPager() {
    const pager = $("pager");
    pager.replaceChildren();

    const totalPages = Math.ceil(
      revenues.length / PAGE_SIZE
    );

    if (totalPages <= 1) {
      return;
    }

    // 현재 페이지 중심으로 최대 5개 표시
    const start = Math.max(
      1,
      Math.min(
        currentPage - 2,
        totalPages - 4
      )
    );

    const end = Math.min(
      totalPages,
      start + 4
    );

    function add(
      label,
      target,
      type,
      disabled,
      active,
      title
    ) {
      const button =
        document.createElement("button");

      button.type = "button";
      button.textContent = label;
      button.className = type;
      button.disabled = disabled;

      button.setAttribute(
        "aria-label",
        title
      );

      if (active) {
        button.classList.add("active");

        button.setAttribute(
          "aria-current",
          "page"
        );
      }

      if (!disabled) {
        button.addEventListener(
          "click",
          function () {
            renderPage(target);
          }
        );
      }

      pager.appendChild(button);
    }

    const isFirst = currentPage === 1;

    const isLast =
      currentPage === totalPages;

    // 처음 페이지
    add(
      "«",
      1,
      "nav-btn",
      isFirst,
      false,
      "첫 페이지"
    );

    // 이전 페이지
    add(
      "‹",
      currentPage - 1,
      "nav-btn",
      isFirst,
      false,
      "이전 페이지"
    );

    // 페이지 번호 최대 5개
    for (
      let page = start;
      page <= end;
      page++
    ) {
      add(
        String(page),
        page,
        "page-btn",
        page === currentPage,
        page === currentPage,
        page + "페이지"
      );
    }

    // 다음 페이지
    add(
      "›",
      currentPage + 1,
      "nav-btn",
      isLast,
      false,
      "다음 페이지"
    );

    // 마지막 페이지
    add(
      "»",
      totalPages,
      "nav-btn",
      isLast,
      false,
      "마지막 페이지"
    );
  }

  // =====================================
  // 4. 현재 페이지 출력
  // 전체 정렬이 완료된 데이터 사용
  // =====================================

  function renderPage(page) {
    const totalPages = Math.max(
      1,
      Math.ceil(
        revenues.length / PAGE_SIZE
      )
    );

    currentPage = Math.max(
      1,
      Math.min(
        Number(page) || 1,
        totalPages
      )
    );

    const start =
      (currentPage - 1) * PAGE_SIZE;

    const list = revenues.slice(
      start,
      start + PAGE_SIZE
    );

    // 현재 페이지 조회 건수
    $("totalCount").innerHTML =
      String(list.length);

    const tbody = $("revenueTbody");

    tbody.replaceChildren();

    if (list.length === 0) {
      showMessage("내역이 없습니다.");

    } else {

      list.forEach(function (r) {
        const tr =
          document.createElement("tr");

        // 정산 취소 상태 스타일
        if (r.status === "CANCELED") {
          tr.className = "canceled";
        }

        // 주문일
        tr.appendChild(
          td(r.created_at)
        );

        // 주문상품 ID
        tr.appendChild(
          td(r.order_item_id)
        );

        // 주문금액
        tr.appendChild(
          td(won(r.order_amount))
        );

        // 수수료
        tr.appendChild(
          td(won(r.commission))
        );

        // 정산액
        tr.appendChild(
          td(won(r.settlement_amount))
        );

        // 정산 상태
        tr.appendChild(
          td(
            STATUS_LABEL[r.status] ||
            r.status
          )
        );

        tbody.appendChild(tr);
      });
    }

    // 페이지네이션 출력
    renderPager();
  }

  // =====================================
  // 5. 전체 수익금 조회 및 날짜순 정렬
  // =====================================

  async function loadRevenues() {
    const sequence = ++requestSequence;

    const all = [];

    let firstPageData = null;
    let finished = false;

    showMessage(
      "수익금 내역을 불러오는 중..."
    );

    $("pager").replaceChildren();

    $("expectedSettlement").innerHTML =
      "-";

    try {

      // =====================================
      // ① 전체 서버 페이지 조회
      // =====================================

      for (
        let page = 1;
        page <= MAX_FETCH_PAGES;
        page++
      ) {
        const data = await api.get(
          API_PATH,
          {
            ...appliedFilters,
            page: page
          }
        );

        // 이전 검색 결과 무시
        if (sequence !== requestSequence) {
          return;
        }

        const list = checkResponse(data);

        // 정산 예정액 응답 보관
        if (page === 1) {
          firstPageData = data;
        }

        // 전체 배열에 수익금 내역 추가
        all.push(...list);

        // 10건 미만이면 마지막 페이지
        if (list.length < PAGE_SIZE) {
          finished = true;
          break;
        }
      }

      if (!finished) {
        throw new Error(
          "조회 한도(100페이지)를 초과했습니다. " +
          "백엔드 정렬 및 페이지네이션이 필요합니다."
        );
      }

      // =====================================
      // ② 전체 수익금 날짜 최신순 정렬
      // =====================================

      all.sort(function (a, b) {

        const aDate = String(
          a.created_at || ""
        ).replace("T", " ");

        const bDate = String(
          b.created_at || ""
        ).replace("T", " ");

        // 최신순 정렬
        const dateOrder =
          bDate.localeCompare(aDate);

        if (dateOrder !== 0) {
          return dateOrder;
        }

        // 동일 일시일 경우 주문상품 ID 내림차순
        return (
          Number(b.order_item_id || 0) -
          Number(a.order_item_id || 0)
        );
      });

      // =====================================
      // ③ 정렬된 전체 데이터 저장
      // =====================================

      revenues = all;

      // =====================================
      // ④ 정산 예정액 출력
      // =====================================

      // 서버에서 산정한 정산 예정액 표시
      const expected =
        firstPageData?.expected_settlement;

      if (
        expected === null ||
        expected === undefined ||
        expected === ""
      ) {
        $("expectedSettlement").innerHTML =
          "-";

      } else {

        const amount = Number(expected);

        $("expectedSettlement").innerHTML =
          Number.isFinite(amount)
            ? amount.toLocaleString("ko-KR")
            : "-";
      }

      // =====================================
      // ⑤ 정렬된 데이터의 첫 페이지 출력
      // =====================================

      renderPage(1);

    } catch (err) {
      if (
        sequence !== requestSequence ||
        err.message === "UNAUTHORIZED"
      ) {
        return;
      }

      console.error(
        "수익금 내역 조회 오류:",
        err
      );

      revenues = [];

      $("totalCount").innerHTML = "0";

      $("expectedSettlement").innerHTML =
        "-";

      showMessage(
        "수익금 내역을 불러오지 못했습니다."
      );

      $("pager").replaceChildren();
    }
  }

  // =====================================
  // 6. 기간 및 상태 필터
  // =====================================

  $("filterForm").addEventListener(
    "submit",
    function (e) {
      e.preventDefault();

      // 기존 실습용 날짜 범위 처리 방식 유지
      appliedFilters = readFilters();

      currentPage = 1;

      // 검색 조건에 맞는 내역 전체 재조회
      loadRevenues();
    }
  );

  // =====================================
  // 7. 최초 수익금 목록 조회
  // =====================================

  loadRevenues();

})();