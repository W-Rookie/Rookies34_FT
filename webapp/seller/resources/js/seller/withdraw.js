/**
 * withdraw.js - 판매자 출금 내역 조회 (S-09)
 *
 * GET /api/seller/withdrawals?page=N
 *
 * 실제 API 연동 / 더미데이터 미사용
 *
 * - 판매자 직접 출금 신청 기능 제거
 * - 기존 출금 가능액 조회 유지
 * - 전체 출금 내역 조회
 * - 신청일 최신순 정렬
 * - 페이지당 10건 출력
 * - requested_at / created_at 지원
 * - 페이지 버튼: « ‹ 1 2 3 4 5 › »
 */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const PAGE_SIZE = 10;
  const MAX_FETCH_PAGES = 100;

  // 기존 S-09 API 연동 경로
  const API_PATH = "/seller/withdrawals";

  const STATUS_LABEL = {
    REQUESTED: "신청",
    APPROVED: "승인",
    REJECTED: "반려"
  };

  let currentPage = 1;
  let allWithdrawals = [];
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

  // 신청일 필드 확인
  function getRequestedAt(w) {
    return (
      w.requested_at ||
      w.created_at ||
      w.requestedAt ||
      w.createdAt ||
      ""
    );
  }

  // 신청일 출력 형식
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
  // 2. 실제 출금 내역 API 조회 (S-09)
  // =====================================

  async function fetchWithdrawals(page) {
    const data = await api.get(
      API_PATH,
      {
        page: page
      }
    );

    if (
      !data ||
      data.code !== "ok" ||
      !Array.isArray(data.withdrawals)
    ) {
      throw new Error(
        "출금 내역 API 응답 형식 오류"
      );
    }

    return data;
  }

  // =====================================
  // 3. 전체 출금 내역 조회
  // =====================================

  async function fetchAllWithdrawals(sequence) {
    const all = [];

    // 중복 데이터 방지
    const seenIds = new Set();

    let availableAmount = null;

    for (
      let page = 1;
      page <= MAX_FETCH_PAGES + 1;
      page++
    ) {
      const data =
        await fetchWithdrawals(page);

      // 이전 조회 요청 무시
      if (sequence !== loadSequence) {
        return null;
      }

      // 기존 출금 가능액 응답 저장
      if (
        availableAmount === null &&
        data.available_amount !== undefined &&
        data.available_amount !== null
      ) {
        availableAmount =
          data.available_amount;
      }

      const list = data.withdrawals;

      // 더 이상 조회할 데이터가 없는 경우
      if (list.length === 0) {
        return {
          withdrawals: all,
          available_amount: availableAmount
        };
      }

      if (page > MAX_FETCH_PAGES) {
        throw new Error(
          "출금 내역 조회 한도 초과"
        );
      }

      let addedCount = 0;

      // 출금 내역 추가
      list.forEach(function (w) {
        const id = String(w.withdrawal_id);

        if (!seenIds.has(id)) {
          seenIds.add(id);
          all.push(w);
          addedCount++;
        }
      });

      // 서버가 동일한 페이지를 반복 반환하는 경우
      if (addedCount === 0) {
        throw new Error(
          "출금 API가 동일한 페이지를 반복 반환합니다."
        );
      }
    }

    throw new Error(
      "전체 출금 내역을 불러오지 못했습니다."
    );
  }

  // =====================================
  // 4. 출금 내역 최신순 정렬
  // =====================================

  function sortWithdrawals(list) {
    return list.slice().sort(
      function (a, b) {

        const dateA = getDateTime(
          getRequestedAt(a)
        );

        const dateB = getDateTime(
          getRequestedAt(b)
        );

        // 신청일 최신순
        if (dateA !== dateB) {
          return dateB > dateA ? 1 : -1;
        }

        // 신청일이 동일한 경우
        // 출금 ID 내림차순
        return (
          Number(b.withdrawal_id) -
          Number(a.withdrawal_id)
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
        allWithdrawals.length / PAGE_SIZE
      )
    );

    // 데이터가 없는 경우 페이지 버튼 생략
    if (allWithdrawals.length === 0) {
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
  // 6. 출금 내역 화면 출력
  // =====================================

  function renderPage(page) {
    const totalPages = Math.max(
      1,
      Math.ceil(
        allWithdrawals.length / PAGE_SIZE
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

    // 전체 출금 내역 건수
    $("totalCount").textContent =
      String(allWithdrawals.length);

    // 페이지별 시작 위치
    const start =
      (currentPage - 1) * PAGE_SIZE;

    // 페이지당 10건 출력
    const list = allWithdrawals.slice(
      start,
      start + PAGE_SIZE
    );

    // 출금 내역이 없는 경우
    if (list.length === 0) {
      showMessage(
        "출금 내역이 없습니다."
      );

      renderPager();
      return;
    }

    list.forEach(function (w) {
      const tr = document.createElement(
        "tr"
      );

      // 출금 ID
      tr.appendChild(
        td(w.withdrawal_id)
      );

      // 신청일
      tr.appendChild(
        td(
          formatDate(
            getRequestedAt(w)
          )
        )
      );

      // 출금 금액
      tr.appendChild(
        td(
          won(w.amount)
        )
      );

      // 출금 처리 상태
      tr.appendChild(
        td(
          STATUS_LABEL[w.status] ||
          w.status
        )
      );

      tbody.appendChild(tr);
    });

    renderPager();
  }

  // =====================================
  // 7. 출금 내역 조회 (S-09)
  // =====================================

  async function loadWithdrawals(page) {
    const sequence = ++loadSequence;

    showMessage(
      "출금 내역을 불러오는 중..."
    );

    $("pager").replaceChildren();

    try {
      const data =
        await fetchAllWithdrawals(sequence);

      if (
        sequence !== loadSequence ||
        data === null
      ) {
        return;
      }

      // 전체 내역 신청일 최신순 정렬
      allWithdrawals = sortWithdrawals(
        data.withdrawals
      );

      // 전체 출금 내역 건수 표시
      $("totalCount").textContent =
        String(allWithdrawals.length);

      // 기존 출금 가능액 표시
      $("availableAmount").textContent =
        won(data.available_amount);

      // 출금 내역 화면 출력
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
        "출금 내역 조회 오류:",
        err
      );

      allWithdrawals = [];

      $("totalCount").textContent = "0";

      $("availableAmount").textContent =
        "-";

      showMessage(
        "출금 내역을 불러오지 못했습니다."
      );

      $("pager").replaceChildren();
    }
  }

  // =====================================
  // 8. 비밀번호 재확인 화면 표시 (성공 시 출금 내역 조회)
  //
  // 기존 S-08 출금 신청 로직 제거
  // S-09 출금 내역 조회만 수행
  // =====================================

  Reauth.create({
    area: "seller",
    box: $("reauthBox"),
    content: $("reauthContent"),
    description: "출금 정보를 보호하기 위해 현재 비밀번호를 다시 확인합니다.",
    getLoginToken: api.getToken,
    onUnauthorized: function () {
      api.clearSession();
      alert("로그인이 필요합니다.");
      location.replace(api.LOGIN_URL);
    },
    verify: async function (password) {
      // 출금 API에는 비밀번호 검증이 없어 판매자 정보 API로 비밀번호만 확인
      // (응답의 판매자 정보는 사용하지 않음)
      try {
        const data = await api.post(
          "/seller/profile",
          { password: password },
          { skipAuthRedirect: true }
        );
        return !!data && data.code === "ok";
      } catch (err) {
        const status = err && err.status;
        if (!status || status >= 500 || status === 404 || status === 405) {
          throw err;
        }
        return false;
      }
    },
    onSuccess: function () {
      loadWithdrawals(1);
    },
    onCancel: function () {
      location.href = "orders.jsp";
    }
  }).show();

})();