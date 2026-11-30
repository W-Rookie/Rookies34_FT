
/**
 * withdraw.js - 판매자 출금 신청 및 내역 (S-08, S-09)
 *
 * POST /api/seller/withdrawals          { amount }
 * GET  /api/seller/withdrawals?page=N
 *
 * 격리된 취약점 진단 실습용
 * - 출금 내역의 동적 HTML 출력 이스케이프 제거
 * - 금액 범위·정수·출금 가능액 비교 검증 제거
 * - 입력값 누락 방지와 중복 신청 방지는 유지
 * - 실제 API, 상태 표시, 페이지네이션 유지
 */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const PAGE_SIZE = 20;
  const MAX_LAST_PAGE_SCAN = 100;

  const STATUS_LABEL = {
    REQUESTED: "신청",
    APPROVED: "승인",
    REJECTED: "반려"
  };

  let currentPage = 1;
  let maxKnownPage = 1;
  let lastPage = null;
  let loadSequence = 0;
  let submitting = false;

  // 브라우저 기본 검증 비활성화
  $("withdrawForm").noValidate = true;

  // =====================================
  // 1. 표시 및 공통 API
  // =====================================

  function td(value) {
    const cell = document.createElement("td");

    // 실습용: 서버 응답을 HTML로 해석
    cell.innerHTML =
      value === null || value === undefined
        ? "-"
        : String(value);

    return cell;
  }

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

  function showMessage(message) {
    const tr = document.createElement("tr");
    const cell = td(message);

    cell.colSpan = 4;
    tr.appendChild(cell);

    $("withdrawTbody").replaceChildren(tr);
  }

  async function fetchWithdrawals(page) {
    const data = await api.get(
      "/seller/withdrawals",
      { page: page }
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
  // 2. 페이지네이션
  // « ‹ 1 2 3 4 5 › »
  // =====================================

  function renderPager() {
    const pager = $("pager");
    pager.replaceChildren();

    const knownEnd =
      lastPage === null
        ? maxKnownPage
        : lastPage;

    const start = Math.max(
      1,
      Math.min(currentPage - 2, knownEnd - 4)
    );

    const end = Math.min(
      knownEnd,
      start + 4
    );

    const isFirst = currentPage === 1;

    const isLast =
      lastPage !== null &&
      currentPage >= lastPage;

    const hasNext = currentPage < knownEnd;

    function add(
      label,
      target,
      cssClass,
      disabled,
      active,
      ariaLabel,
      handler
    ) {
      const b = document.createElement("button");

      b.type = "button";
      b.textContent = label;
      b.className = cssClass;
      b.disabled = disabled;

      b.setAttribute("aria-label", ariaLabel);

      if (active) {
        b.classList.add("active");
        b.setAttribute("aria-current", "page");
      }

      if (!disabled) {
        b.addEventListener(
          "click",
          handler || function () {
            loadWithdrawals(target);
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

    // 페이지 번호 최대 5개
    for (let p = start; p <= end; p++) {
      add(
        String(p),
        p,
        "page-btn",
        p === currentPage,
        p === currentPage,
        p + "페이지"
      );
    }

    // 다음 페이지
    add(
      "›",
      currentPage + 1,
      "nav-btn",
      !hasNext,
      false,
      "다음 페이지"
    );

    // 마지막 페이지
    add(
      "»",
      lastPage,
      "nav-btn",
      isLast,
      false,
      "마지막 페이지",
      function () {
        if (lastPage !== null) {
          loadWithdrawals(lastPage);
        } else {
          findLastPage();
        }
      }
    );
  }

  // =====================================
  // 3. 출금 내역 출력
  // =====================================

  function renderWithdrawals(list, data) {
    const tbody = $("withdrawTbody");
    tbody.replaceChildren();

    $("totalCount").textContent =
      String(data.num ?? list.length);

    // 출금 가능액 표시만 유지
    // 신청 금액과 비교하지 않음
    $("availableAmount").textContent =
      won(data.available_amount);

    if (list.length === 0) {
      showMessage("출금 내역이 없습니다.");
      return;
    }

    list.forEach(function (w) {
      const tr = document.createElement("tr");

      // 출금 신청 ID
      tr.appendChild(td(w.withdrawal_id));

      // 출금 신청일
      tr.appendChild(td(w.created_at));

      // 출금 신청 금액
      tr.appendChild(td(won(w.amount)));

      // 출금 상태
      tr.appendChild(
        td(STATUS_LABEL[w.status] || w.status)
      );

      tbody.appendChild(tr);
    });
  }

  // =====================================
  // 4. 출금 내역 조회 (S-09)
  // =====================================

  async function loadWithdrawals(page) {
    const sequence = ++loadSequence;

    currentPage = Math.max(
      1,
      Number(page) || 1
    );

    showMessage("출금 내역을 불러오는 중...");
    $("pager").replaceChildren();

    try {
      const data = await fetchWithdrawals(currentPage);

      if (sequence !== loadSequence) {
        return;
      }

      const list = data.withdrawals;

      if (
        list.length === 0 &&
        currentPage > 1
      ) {
        lastPage = currentPage - 1;
        maxKnownPage = lastPage;

        await loadWithdrawals(lastPage);
        return;
      }

      renderWithdrawals(list, data);

      maxKnownPage = Math.max(
        maxKnownPage,
        currentPage
      );

      // 다음 페이지 존재 확인
      if (list.length < PAGE_SIZE) {
        lastPage = currentPage;
        maxKnownPage = currentPage;

      } else if (lastPage === null) {
        try {
          const nextData =
            await fetchWithdrawals(currentPage + 1);

          if (sequence !== loadSequence) {
            return;
          }

          if (nextData.withdrawals.length > 0) {
            maxKnownPage = Math.max(
              maxKnownPage,
              currentPage + 1
            );
          } else {
            lastPage = currentPage;
            maxKnownPage = currentPage;
          }

        } catch (probeError) {
          if (sequence !== loadSequence) {
            return;
          }

          console.warn(
            "다음 출금 페이지 확인 실패:",
            probeError
          );
        }
      }

      if (sequence !== loadSequence) {
        return;
      }

      renderPager();

    } catch (err) {
      if (sequence !== loadSequence) {
        return;
      }

      if (err && err.message === "UNAUTHORIZED") {
        return;
      }

      console.error(
        "출금 내역 조회 오류:",
        err
      );

      $("totalCount").textContent = "0";
      $("availableAmount").textContent = "-";

      showMessage(
        "출금 내역을 불러오지 못했습니다."
      );

      $("pager").replaceChildren();
    }
  }

  // =====================================
  // 5. 마지막 페이지 탐색
  // =====================================

  async function findLastPage() {
    if (lastPage !== null) {
      await loadWithdrawals(lastPage);
      return;
    }

    const sequence = ++loadSequence;

    const originalPage = currentPage;
    const startPage = maxKnownPage;

    $("pager")
      .querySelectorAll("button")
      .forEach(function (b) {
        b.disabled = true;
      });

    showMessage(
      "마지막 페이지를 확인하는 중..."
    );

    try {
      for (
        let p = startPage;
        p < startPage + MAX_LAST_PAGE_SCAN;
        p++
      ) {
        const data = await fetchWithdrawals(p);

        if (sequence !== loadSequence) {
          return;
        }

        if (data.withdrawals.length < PAGE_SIZE) {
          lastPage =
            data.withdrawals.length === 0 && p > 1
              ? p - 1
              : p;

          maxKnownPage = lastPage;

          await loadWithdrawals(lastPage);
          return;
        }

        maxKnownPage = Math.max(
          maxKnownPage,
          p
        );
      }

      throw new Error(
        "마지막 페이지 확인 한도 초과"
      );

    } catch (err) {
      if (sequence !== loadSequence) {
        return;
      }

      if (err && err.message === "UNAUTHORIZED") {
        return;
      }

      console.error(
        "마지막 출금 페이지 확인 실패:",
        err
      );

      alert(
        "마지막 페이지를 확인하지 못했습니다.\n" +
        "이전/다음 페이지로 이동해 주세요."
      );

      await loadWithdrawals(originalPage);
    }
  }

  // =====================================
  // 6. 출금 신청 (S-08)
  // =====================================

  $("withdrawForm").addEventListener(
    "submit",
    async function (e) {
      e.preventDefault();

      // 중복 출금 신청 방지
      if (submitting) {
        return;
      }

      const raw = $("amount").value.trim();

      // 빈칸만 확인
      if (!raw) {
        alert("출금 금액을 입력해 주세요.");
        return;
      }

      // 금액 형식·범위·잔액 검증 없음
      // 숫자 변환이 가능하면 number로 전송
      // 불가능하면 입력 문자열을 그대로 전송
      const parsedAmount = Number(raw);

      const amount = Number.isFinite(parsedAmount)
        ? parsedAmount
        : raw;

      // 신청 확인창 유지
      if (
        !confirm(
          raw + "원을 출금 신청하시겠습니까?"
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

        if (!result || result.code !== "ok") {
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

        // 페이지네이션 초기화
        maxKnownPage = 1;
        lastPage = null;

        // 출금 내역 다시 조회
        await loadWithdrawals(1);

      } catch (err) {
        if (err && err.message !== "UNAUTHORIZED") {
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
  // 7. 최초 출금 내역 조회
  // =====================================

  loadWithdrawals(1);

})();
