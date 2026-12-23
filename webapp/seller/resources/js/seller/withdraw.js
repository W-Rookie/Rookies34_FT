(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const PAGE_SIZE = 10;
  const MAX_FETCH_PAGES = 100;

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

  function getRequestedAt(w) {
    return (
      w.requested_at ||
      w.created_at ||
      w.requestedAt ||
      w.createdAt ||
      ""
    );
  }

  function formatDate(value) {
    if (!value) {
      return "-";
    }

    return String(value)
      .replace("T", " ")
      .replace(/\.\d+(?=Z|[+-]\d{2}:\d{2}|$)/, "");
  }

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

    const seenIds = new Set();

    let availableAmount = null;

    for (
      let page = 1;
      page <= MAX_FETCH_PAGES + 1;
      page++
    ) {
      const data =
        await fetchWithdrawals(page);

      if (sequence !== loadSequence) {
        return null;
      }

      if (
        availableAmount === null &&
        data.available_amount !== undefined &&
        data.available_amount !== null
      ) {
        availableAmount =
          data.available_amount;
      }

      const list = data.withdrawals;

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

      list.forEach(function (w) {
        const id = String(w.withdrawal_id);

        if (!seenIds.has(id)) {
          seenIds.add(id);
          all.push(w);
          addedCount++;
        }
      });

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

        if (dateA !== dateB) {
          return dateB > dateA ? 1 : -1;
        }

        return (
          Number(b.withdrawal_id) -
          Number(a.withdrawal_id)
        );
      }
    );
  }

  // =====================================
  // 5. 페이지네이션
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

    if (allWithdrawals.length === 0) {
      return;
    }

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

    add(
      "«",
      1,
      "nav-btn",
      isFirst,
      false,
      "첫 페이지"
    );

    add(
      "‹",
      currentPage - 1,
      "nav-btn",
      isFirst,
      false,
      "이전 페이지"
    );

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

    add(
      "›",
      currentPage + 1,
      "nav-btn",
      isLast,
      false,
      "다음 페이지"
    );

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

    $("totalCount").textContent =
      String(allWithdrawals.length);

    const start =
      (currentPage - 1) * PAGE_SIZE;

    const list = allWithdrawals.slice(
      start,
      start + PAGE_SIZE
    );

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

      tr.appendChild(
        td(w.withdrawal_id)
      );

      tr.appendChild(
        td(
          formatDate(
            getRequestedAt(w)
          )
        )
      );

      tr.appendChild(
        td(
          won(w.amount)
        )
      );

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
  // 7. 출금 내역 조회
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

      allWithdrawals = sortWithdrawals(
        data.withdrawals
      );

      $("totalCount").textContent =
        String(allWithdrawals.length);

      $("availableAmount").textContent =
        won(data.available_amount);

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
  // 8. 비밀번호 재확인 화면 표시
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