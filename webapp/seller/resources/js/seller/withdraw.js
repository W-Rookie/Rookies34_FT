/**
 * withdraw.js - 판매자 정산 예정액 및 정산 내역 조회
 *
 * S-07 GET /api/seller/revenues?page=N
 *
 * 실제 API 연동 / 더미데이터 미사용
 *
 * - 판매자 직접 출금 신청 기능 제거
 * - 정산 예정액 조회
 * - 관리자 정산 처리 상태 조회
 * - 전체 정산 내역 최신순 정렬
 * - 페이지당 10건 출력
 * - 페이지 버튼: « ‹ 1 2 3 4 5 › »
 */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const PAGE_SIZE = 10;
  const MAX_FETCH_PAGES = 100;

  // 백엔드 API 연동 경로
  const API_PATH = "/seller/revenues";

  const STATUS_LABEL = {
    PENDING: "정산 대기",
    COMPLETED: "정산 완료",
    CANCELED: "정산 취소"
  };

  let currentPage = 1;
  let allSettlements = [];
  let loadSequence = 0;

  // =====================================
  // 1. 공통 출력 함수
  // =====================================

  function td(value) {
    const cell = document.createElement("td");

    cell.textContent =
      value === null ||
      value === undefined ||
      value === ""
        ? "-"
        : String(value);

    return cell;
  }

  // 금액 표시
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

  // 주문일 확인
  function getCreatedAt(s) {
    return (
      s.created_at ||
      s.createdAt ||
      ""
    );
  }

  // 날짜 출력 형식
  function formatDate(value) {
    if (!value) {
      return "-";
    }

    return String(value)
      .replace("T", " ")
      .replace(/\.\d+(?=Z|[+-]\d{2}:\d{2}|$)/, "");
  }

  // 날짜 비교용 시간값
  function getDateTime(value) {
    if (!value) {
      return -Infinity;
    }

    const normalized = String(value)
      .trim()
      .replace(" ", "T");

    const time = Date.parse(normalized);

    return Number.isFinite(time)
      ? time
      : -Infinity;
  }

  // 테이블 안내 메시지
  function showMessage(message) {
    const tr = document.createElement("tr");
    const cell = td(message);

    cell.colSpan = 4;

    tr.appendChild(cell);

    $("withdrawTbody").replaceChildren(tr);
  }

  // =====================================
  // 2. 실제 정산 내역 API 조회 (S-07)
  // =====================================

  async function fetchSettlements(page) {
    const data = await api.get(
      API_PATH,
      {
        page: page
      }
    );

    if (
      !data ||
      data.code !== "ok" ||
      !Array.isArray(data.revenues)
    ) {
      throw new Error(
        "정산 내역 API 응답 형식 오류"
      );
    }

    return data;
  }

  // =====================================
  // 3. 전체 정산 내역 조회
  // =====================================

  async function fetchAllSettlements(sequence) {
    const all = [];

    // 중복 데이터 방지
    const seenIds = new Set();

    let expectedSettlement = null;

    for (
      let page = 1;
      page <= MAX_FETCH_PAGES + 1;
      page++
    ) {
      const data =
        await fetchSettlements(page);

      // 이전 조회 요청 무시
      if (sequence !== loadSequence) {
        return null;
      }

      // 서버에서 산정한 정산 예정액 저장
      if (
        page === 1 &&
        data.expected_settlement !== undefined &&
        data.expected_settlement !== null
      ) {
        expectedSettlement =
          data.expected_settlement;
      }

      const list = data.revenues;

      // 더 이상 조회할 데이터가 없는 경우
      if (list.length === 0) {
        return {
          revenues: all,
          expected_settlement: expectedSettlement
        };
      }

      if (page > MAX_FETCH_PAGES) {
        throw new Error(
          "정산 내역 조회 한도 초과"
        );
      }

      let addedCount = 0;

      // 정산 내역 추가
      list.forEach(function (s) {

        if (
          s.settlement_id === null ||
          s.settlement_id === undefined
        ) {
          throw new Error(
            "정산 ID가 누락되었습니다."
          );
        }

        const id = String(s.settlement_id);

        if (!seenIds.has(id)) {
          seenIds.add(id);
          all.push(s);
          addedCount++;
        }
      });

      // 서버가 동일한 페이지를 반복 반환하는 경우
      if (addedCount === 0) {
        throw new Error(
          "정산 API가 동일한 페이지를 반복 반환합니다."
        );
      }
    }

    throw new Error(
      "전체 정산 내역을 불러오지 못했습니다."
    );
  }

  // =====================================
  // 4. 정산 내역 최신순 정렬
  // =====================================

  function sortSettlements(list) {
    return list.slice().sort(
      function (a, b) {

        const dateA = getDateTime(
          getCreatedAt(a)
        );

        const dateB = getDateTime(
          getCreatedAt(b)
        );

        // 주문일 최신순
        if (dateA !== dateB) {
          return dateB > dateA ? 1 : -1;
        }

        // 주문일이 동일한 경우
        // 정산 ID 내림차순
        return (
          Number(b.settlement_id) -
          Number(a.settlement_id)
        );
      }
    );
  }

  // =====================================
  // 5. 페이지네이션
  // « ‹ 1 2 3 4 5 › »
  // =====================================

  function renderPager() {
    const pager = $("pager");

    pager.replaceChildren();

    const totalPages = Math.max(
      1,
      Math.ceil(
        allSettlements.length / PAGE_SIZE
      )
    );

    // 데이터가 없는 경우 페이지 버튼 생략
    if (allSettlements.length === 0) {
      return;
    }

    // 최대 5개의 페이지 번호 표시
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

    const isFirst = currentPage === 1;

    const isLast =
      currentPage === totalPages;

    function add(
      label,
      target,
      cssClass,
      disabled,
      active,
      ariaLabel
    ) {
      const b = document.createElement(
        "button"
      );

      b.type = "button";
      b.textContent = label;
      b.className = cssClass;
      b.disabled = disabled;

      b.setAttribute(
        "aria-label",
        ariaLabel
      );

      if (active) {
        b.classList.add("active");

        b.setAttribute(
          "aria-current",
          "page"
        );
      }

      if (!disabled) {
        b.addEventListener(
          "click",
          function () {
            renderPage(target);
          }
        );
      }

      pager.appendChild(b);
    }

    // 첫 페이지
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

    // 페이지 번호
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
  // 6. 정산 내역 화면 출력
  // =====================================

  function renderPage(page) {
    const totalPages = Math.max(
      1,
      Math.ceil(
        allSettlements.length / PAGE_SIZE
      )
    );

    currentPage = Math.max(
      1,
      Math.min(
        Number(page) || 1,
        totalPages
      )
    );

    const tbody = $("withdrawTbody");

    tbody.replaceChildren();

    // 전체 정산 내역 건수
    $("totalCount").textContent =
      String(allSettlements.length);

    // 페이지별 시작 위치
    const start =
      (currentPage - 1) * PAGE_SIZE;

    // 페이지당 10건 출력
    const list = allSettlements.slice(
      start,
      start + PAGE_SIZE
    );

    // 정산 내역이 없는 경우
    if (list.length === 0) {
      showMessage(
        "정산 내역이 없습니다."
      );

      renderPager();
      return;
    }

    list.forEach(function (s) {
      const tr = document.createElement(
        "tr"
      );

      // 정산 ID
      tr.appendChild(
        td(s.settlement_id)
      );

      // 주문일
      tr.appendChild(
        td(
          formatDate(
            getCreatedAt(s)
          )
        )
      );

      // 정산 금액
      tr.appendChild(
        td(
          won(s.settlement_amount)
        )
      );

      // 정산 처리 상태
      tr.appendChild(
        td(
          Object.prototype.hasOwnProperty.call(
            STATUS_LABEL,
            s.status
          )
            ? STATUS_LABEL[s.status]
            : s.status
        )
      );

      tbody.appendChild(tr);
    });

    renderPager();
  }

  // =====================================
  // 7. 정산 내역 및 예정액 조회
  // =====================================

  async function loadSettlements(page) {
    const sequence = ++loadSequence;

    showMessage(
      "정산 내역을 불러오는 중..."
    );

    $("pager").replaceChildren();

    try {
      const data =
        await fetchAllSettlements(sequence);

      if (
        sequence !== loadSequence ||
        data === null
      ) {
        return;
      }

      // 전체 정산 내역 최신순 정렬
      allSettlements = sortSettlements(
        data.revenues
      );

      // 전체 정산 내역 건수 표시
      $("totalCount").textContent =
        String(allSettlements.length);

      // 정산 예정액 표시
      $("availableAmount").textContent =
        won(data.expected_settlement);

      // 정산 내역 화면 출력
      renderPage(page);

    } catch (err) {
      if (
        sequence !== loadSequence
      ) {
        return;
      }

      if (
        err &&
        err.message === "UNAUTHORIZED"
      ) {
        return;
      }

      console.error(
        "정산 내역 조회 오류:",
        err
      );

      allSettlements = [];

      $("totalCount").textContent = "0";

      $("availableAmount").textContent =
        "-";

      showMessage(
        "정산 내역을 불러오지 못했습니다."
      );

      $("pager").replaceChildren();
    }
  }

  // =====================================
  // 8. 기존 출금 신청 기능 비활성화
  // =====================================

  // JSP 변경 전에도 기존 출금 요청 방지
  // JSP 수정 완료 후에는 제거해도 됨

  const withdrawForm = $("withdrawForm");

  if (withdrawForm) {
    withdrawForm.addEventListener(
      "submit",
      function (e) {
        e.preventDefault();
      }
    );
  }

  const amountInput = $("amount");

  if (amountInput) {
    amountInput.disabled = true;
  }

  const withdrawBtn = $("withdrawBtn");

  if (withdrawBtn) {
    withdrawBtn.disabled = true;
  }

  // =====================================
  // 9. 최초 정산 내역 조회
  // =====================================

  loadSettlements(1);

})();