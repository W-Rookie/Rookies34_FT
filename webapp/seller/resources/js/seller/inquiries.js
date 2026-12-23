(function () {
  "use strict";

  const $ = function (id) {
    return document.getElementById(id);
  };

  const PAGE_SIZE = 10;
  const MAX_FETCH_PAGES = 100;

  let currentPage = 1;
  let filteredInquiries = [];
  let selectedInquiry = null;
  let loadSequence = 0;

  function td(value) {
    const cell = document.createElement("td");

    cell.textContent =
      value === null || value === undefined
        ? "-"
        : String(value);

    return cell;
  }

  function showRow(message) {
    const tbody = $("inquiryTbody");
    tbody.replaceChildren();

    const tr = document.createElement("tr");
    const cell = td(message);

    cell.colSpan = 7;

    tr.appendChild(cell);
    tbody.appendChild(tr);
  }

  function renderPager() {
    const pager = $("inquiryPager");
    pager.replaceChildren();

    const totalPages = Math.ceil(
      filteredInquiries.length / PAGE_SIZE
    );

    if (totalPages <= 1) return;

    const start = Math.max(
      1,
      Math.min(currentPage - 2, totalPages - 4)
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
      ariaLabel
    ) {
      const button = document.createElement("button");

      button.type = "button";
      button.innerHTML = label;
      button.className = type;
      button.disabled = disabled;

      button.setAttribute("aria-label", ariaLabel);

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

    const firstPage = currentPage === 1;
    const finalPage = currentPage === totalPages;

    add(
      "«",
      1,
      "nav-btn",
      firstPage,
      false,
      "첫 페이지"
    );

    add(
      "‹",
      currentPage - 1,
      "nav-btn",
      firstPage,
      false,
      "이전 페이지"
    );

    for (let page = start; page <= end; page++) {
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
      finalPage,
      false,
      "다음 페이지"
    );

    add(
      "»",
      totalPages,
      "nav-btn",
      finalPage,
      false,
      "마지막 페이지"
    );
  }

  function closeAnswer() {
    $("answerPanel").hidden = true;
    $("answerForm").reset();

    $("answerLen").innerHTML = "0";
    $("answerMsg").innerHTML = "";

    $("answer").disabled = false;
    $("answer").hidden = false;

    $("existingAnswer").hidden = true;
    $("existingAnswer").textContent = "";

    $("answerBtn").disabled = false;

    selectedInquiry = null;
  }

  function openAnswer(inquiry) {
    selectedInquiry = inquiry;

    $("inquiry_id").value = String(
      inquiry.inquiry_id
    );

    $("answerPanelTitle").textContent =
      "문의 답변 (ID: " + inquiry.inquiry_id + ")";

    const question = inquiry.title
      ? "[" + inquiry.title + "] " + (inquiry.content || "")
      : (inquiry.content || "상품 문의 내용을 확인해 주세요.");

    $("selectedQuestion").textContent = question;

    $("answerMsg").innerHTML = "";

    const answered =
      inquiry.is_answered === true;

    const savedAnswer =
      inquiry.answer || "";

    $("answer").value =
      answered ? savedAnswer : "";

    $("answerLen").innerHTML =
      String($("answer").value.length);

    $("existingAnswer").hidden = !answered;

    $("existingAnswer").textContent = answered
      ? (savedAnswer || "기존 답변 내용이 없습니다.")
      : "";

    $("answer").hidden = answered;

    $("answer").disabled = answered;
    $("answerBtn").disabled = answered;

    $("answerPanel").hidden = false;

    $("answerPanel").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function renderPage(page) {
    closeAnswer();

    const pages = Math.max(
      1,
      Math.ceil(filteredInquiries.length / PAGE_SIZE)
    );

    currentPage = Math.max(
      1,
      Math.min(page || 1, pages)
    );

    $("inquiryTotalCount").innerHTML =
      String(filteredInquiries.length);

    const tbody = $("inquiryTbody");
    tbody.replaceChildren();

    const start = (currentPage - 1) * PAGE_SIZE;

    const inquiries = filteredInquiries.slice(
      start,
      start + PAGE_SIZE
    );

    if (!inquiries.length) {
      showRow("조회된 문의가 없습니다.");
      renderPager();
      return;
    }

    inquiries.forEach(function (q) {
      const tr = document.createElement("tr");

      tr.appendChild(
        td(q.inquiry_id)
      );

      tr.appendChild(
        td(q.product_name || q.product_id)
      );

      tr.appendChild(
        td(
          (q.is_secret ? "[비밀] " : "") +
          (q.title || "상품 문의")
        )
      );

      const questionCell = td(
        q.content || "-"
      );

      questionCell.classList.add(
        "question-cell"
      );

      tr.appendChild(questionCell);

      tr.appendChild(
        td(q.created_at)
      );

      tr.appendChild(
        td(
          q.is_answered === true
            ? "답변 완료"
            : "미답변"
        )
      );

      const actions = document.createElement("td");
      const button = document.createElement("button");

      button.type = "button";

      button.innerHTML =
        q.is_answered === true
          ? "답변 보기"
          : "답변하기";

      button.addEventListener(
        "click",
        function () {
          openAnswer(q);
        }
      );

      actions.appendChild(button);
      tr.appendChild(actions);
      tbody.appendChild(tr);
    });

    renderPager();
  }

  async function fetchAllInquiries(sequence) {
    const all = [];

    for (
      let page = 1;
      page <= MAX_FETCH_PAGES;
      page++
    ) {
      const result = await api.get(
        "/seller/product-inquiries",
        {
          page: page
        }
      );

      if (sequence !== loadSequence) {
        return null;
      }

      if (
        !result ||
        result.code !== "ok" ||
        !Array.isArray(result.inquiries)
      ) {
        throw new Error(
          "상품 문의 API 응답 형식이 올바르지 않습니다."
        );
      }

      all.push(...result.inquiries);

      if (
        result.inquiries.length < PAGE_SIZE
      ) {
        return all;
      }
    }

    throw new Error(
      "문의 목록을 모두 불러오지 못했습니다."
    );
  }

  async function loadInquiries(page) {
    const sequence = ++loadSequence;

    closeAnswer();

    showRow(
      "문의 목록을 불러오는 중..."
    );

    $("inquiryPager").replaceChildren();

    try {
      const all =
        await fetchAllInquiries(sequence);

      if (
        sequence !== loadSequence ||
        all === null
      ) {
        return;
      }

      const filter =
        $("answeredFilter").value;

      filteredInquiries = all.filter(
        function (q) {
          if (filter === "true") {
            return q.is_answered === true;
          }

          if (filter === "false") {
            return q.is_answered === false;
          }

          return true;
        }
      );

      renderPage(page);

    } catch (err) {
      if (
        sequence !== loadSequence ||
        err.message === "UNAUTHORIZED"
      ) {
        return;
      }

      console.error(
        "상품 문의 목록 조회 오류:",
        err
      );

      filteredInquiries = [];

      $("inquiryTotalCount").innerHTML = "0";

      showRow(
        "문의 목록을 불러오지 못했습니다. " +
        (err.message || "")
      );

      $("inquiryPager").replaceChildren();
    }
  }

  const resetMockBtn = $("inquiryResetMock");

  if (resetMockBtn) {
    resetMockBtn.hidden = true;
  }

  $("inquiryFilterForm").addEventListener(
    "submit",
    function (e) {
      e.preventDefault();

      loadInquiries(1);
    }
  );

  $("answer").addEventListener(
    "input",
    function () {
      $("answerLen").innerHTML =
        String(this.value.length);
    }
  );

  $("closeAnswer").addEventListener(
    "click",
    closeAnswer
  );

  $("answerForm").addEventListener(
    "submit",
    async function (e) {
      e.preventDefault();

      if (
        !selectedInquiry ||
        selectedInquiry.is_answered === true
      ) {
        return;
      }

      const id = selectedInquiry.inquiry_id;

      const answer = $("answer").value;

      $("answerBtn").disabled = true;
      $("answerMsg").innerHTML = "";

      try {
        const result = await api.post(
          "/seller/product-inquiries/" +
            id +
            "/answer",
          {
            answer: answer
          }
        );

        if (
          !result ||
          result.code !== "ok"
        ) {
          throw new Error(
            "답변 등록 API 응답 오류"
          );
        }

        alert(
          "답변이 등록되었습니다."
        );

        await loadInquiries(currentPage);

      } catch (err) {
        if (
          err.message !== "UNAUTHORIZED"
        ) {
          console.error(
            "상품 문의 답변 등록 오류:",
            err
          );

          $("answerMsg").textContent =
            err.message ||
            "답변 등록에 실패했습니다.";
        }

        if (selectedInquiry) {
          $("answerBtn").disabled = false;
        }
      }
    }
  );

  loadInquiries(1);

})();