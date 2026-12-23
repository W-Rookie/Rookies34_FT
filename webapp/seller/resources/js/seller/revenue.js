(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const PAGE_SIZE = 10;
  const MAX_FETCH_PAGES = 100;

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

    cell.textContent =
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
  // 4. 현재 페이지 출력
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

        if (r.status === "CANCELED") {
          tr.className = "canceled";
        }

        tr.appendChild(
          td(r.created_at)
        );

        tr.appendChild(
          td(r.order_item_id)
        );

        tr.appendChild(
          td(won(r.order_amount))
        );

        tr.appendChild(
          td(won(r.commission))
        );

        tr.appendChild(
          td(won(r.settlement_amount))
        );

        tr.appendChild(
          td(
            STATUS_LABEL[r.status] ||
            r.status
          )
        );

        tbody.appendChild(tr);
      });
    }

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

        if (sequence !== requestSequence) {
          return;
        }

        const list = checkResponse(data);
        if (page === 1) {
          firstPageData = data;
        }

        all.push(...list);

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

      all.sort(function (a, b) {

        const aDate = String(
          a.created_at || ""
        ).replace("T", " ");

        const bDate = String(
          b.created_at || ""
        ).replace("T", " ");

        const dateOrder =
          bDate.localeCompare(aDate);

        if (dateOrder !== 0) {
          return dateOrder;
        }

        return (
          Number(b.order_item_id || 0) -
          Number(a.order_item_id || 0)
        );
      });

      revenues = all;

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

      appliedFilters = readFilters();

      currentPage = 1;

      loadRevenues();
    }
  );

  // =====================================
  // 7. 최초 수익금 목록 조회
  // =====================================

  loadRevenues();

})();