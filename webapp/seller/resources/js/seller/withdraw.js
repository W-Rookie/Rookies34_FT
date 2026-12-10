/**
 * withdraw.js - 판매자 출금 신청 및 내역 (S-08, S-09)
 *
 * POST /api/seller/withdrawals { amount }
 * GET  /api/seller/withdrawals?page=N
 *
 * 실제 API 연동 / 더미데이터 미사용
 *
 * - 전체 출금 내역 조회
 * - 페이지당 10건 출력
 * - 신청일 최신순 정렬
 * - requested_at / created_at 지원
 * - 페이지 버튼: « ‹ 1 2 3 4 5 › »
 */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const PAGE_SIZE = 10;
  const MAX_FETCH_PAGES = 100;

  const STATUS_LABEL = {
    REQUESTED: "신청",
    APPROVED: "승인",
    REJECTED: "반려"
  };

  let currentPage = 1;
  let allWithdrawals = [];
  let loadSequence = 0;
  let submitting = false;

  $("withdrawForm").noValidate = true;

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
  // 2. 실제 출금 내역 API 조회
  // =====================================

  async function fetchWithdrawals(page) {
    const data = await api.get(
      "/seller/withdrawals",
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

      // 출금 가능액 저장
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

        // 신청일이 동일하거나
        // 두 데이터 모두 신청일이 없는 경우
        // 출금 신청 ID 내림차순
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

      // 출금 신청 ID
      tr.appendChild(
        td(w.withdrawal_id)
      );

      // 출금 신청일
      tr.appendChild(
        td(
          formatDate(
            getRequestedAt(w)
          )
        )
      );

      // 출금 신청 금액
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

      // 출금 가능액 표시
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
  // 8. 출금 신청 (S-08)
  // =====================================

  $("withdrawForm").addEventListener(
    "submit",
    async function (e) {
      e.preventDefault();

      // 중복 출금 신청 방지
      if (submitting) {
        return;
      }

      const raw =
        $("amount").value.trim();

      // 입력값 누락 확인
      if (!raw) {
        alert(
          "출금 금액을 입력해 주세요."
        );
        return;
      }

      const parsedAmount = Number(raw);

      const amount =
        Number.isFinite(parsedAmount)
          ? parsedAmount
          : raw;

      // 신청 확인창
      if (
        !confirm(
          raw +
          "원을 출금 신청하시겠습니까?"
        )
      ) {
        return;
      }

      submitting = true;

      $("withdrawBtn").disabled = true;

      try {
        // 실제 출금 신청 API
        const result = await api.post(
          "/seller/withdrawals",
          {
            amount: amount
          }
        );

        if (
          !result ||
          result.code !== "ok"
        ) {
          throw new Error(
            "출금 신청 API 응답 오류"
          );
        }

        alert(
          "출금 신청이 완료되었습니다.\n" +
          "관리자 승인 후 처리됩니다."
        );

        // 입력값 초기화
        $("amount").value = "";

        // 페이지 초기화
        currentPage = 1;

        // 최신 출금 내역 다시 조회
        await loadWithdrawals(1);

      } catch (err) {
        if (
          err &&
          err.message !== "UNAUTHORIZED"
        ) {
          console.error(
            "출금 신청 실패:",
            err
          );

          alert(
            "출금 신청에 실패했습니다.\n" +
            "출금 가능액 초과, 계좌 미등록 또는 " +
            "서버 오류일 수 있습니다."
          );
        }

      } finally {
        submitting = false;

        $("withdrawBtn").disabled = false;
      }
    }
  );

  // =====================================
  // 9. 최초 출금 내역 조회
  // =====================================

  loadWithdrawals(1);

})();