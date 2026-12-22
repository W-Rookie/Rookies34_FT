/**
 * inquiries.js - 판매자 상품 문의 (S-12, S-06)
 *
 * 목록: GET  /api/seller/product-inquiries?page=1
 * 답변: POST /api/seller/product-inquiries/{inquiryId}/answer
 *
 * 취약점 진단 실습용
 * - HTML 출력 이스케이프 미적용
 * - URL 인코딩 미적용
 * - 답변 입력 길이 검증 미적용
 *
 * 실제 API 사용 / 더미데이터 미사용
 * 페이지 이동: « ‹ 최대 5개 번호 › »
 */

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

  // =====================================
  // 1. 테이블 셀 생성
  // =====================================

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

  // =====================================
  // 2. 페이지 이동
  // =====================================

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

    // 첫 페이지
    add(
      "«",
      1,
      "nav-btn",
      firstPage,
      false,
      "첫 페이지"
    );

    // 이전 페이지
    add(
      "‹",
      currentPage - 1,
      "nav-btn",
      firstPage,
      false,
      "이전 페이지"
    );

    // 페이지 번호 최대 5개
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

    // 다음 페이지
    add(
      "›",
      currentPage + 1,
      "nav-btn",
      finalPage,
      false,
      "다음 페이지"
    );

    // 마지막 페이지
    add(
      "»",
      totalPages,
      "nav-btn",
      finalPage,
      false,
      "마지막 페이지"
    );
  }

  // =====================================
  // 3. 답변 패널 닫기
  // =====================================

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

  // =====================================
  // 4. 답변 패널 열기
  // =====================================

  function openAnswer(inquiry) {
    selectedInquiry = inquiry;

    $("inquiry_id").value = String(
      inquiry.inquiry_id
    );

    $("answerPanelTitle").textContent =
      "문의 답변 (ID: " + inquiry.inquiry_id + ")";

    // 문의 내용 표시
    const question = inquiry.title
      ? "[" + inquiry.title + "] " + (inquiry.content || "")
      : (inquiry.content || "상품 문의 내용을 확인해 주세요.");

    $("selectedQuestion").textContent = question;

    $("answerMsg").innerHTML = "";

    // 답변 완료 여부
    const answered =
      inquiry.is_answered === true;

    // 실제 API 응답의 answer 필드
    const savedAnswer =
      inquiry.answer || "";

    // 답변 완료: 기존 답변 표시
    // 미답변: 빈 입력칸
    $("answer").value =
      answered ? savedAnswer : "";

    // 글자 수 표시
    $("answerLen").innerHTML =
      String($("answer").value.length);

    // 기존 답변 표시
    // XSS 조치: HTML로 해석하지 않고 텍스트로 출력
    $("existingAnswer").hidden = !answered;

    $("existingAnswer").textContent = answered
      ? (savedAnswer || "기존 답변 내용이 없습니다.")
      : "";

    // 답변 완료 시 출력 영역 사용
    // 미답변 상태에서만 입력창 표시
    $("answer").hidden = answered;

    // 답변 완료 여부에 따른 업무 처리
    $("answer").disabled = answered;
    $("answerBtn").disabled = answered;

    // 답변 패널 열기
    $("answerPanel").hidden = false;

    $("answerPanel").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  // =====================================
  // 5. 문의 목록 화면 출력
  // =====================================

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

      // 문의 ID
      tr.appendChild(
        td(q.inquiry_id)
      );

      // 상품명
      tr.appendChild(
        td(q.product_name || q.product_id)
      );

      // 문의 제목
      tr.appendChild(
        td(
          (q.is_secret ? "[비밀] " : "") +
          (q.title || "상품 문의")
        )
      );

      // 문의 내용
      const questionCell = td(
        q.content || "-"
      );

      questionCell.classList.add(
        "question-cell"
      );

      tr.appendChild(questionCell);

      // 문의 작성일
      tr.appendChild(
        td(q.created_at)
      );

      // 답변 상태
      tr.appendChild(
        td(
          q.is_answered === true
            ? "답변 완료"
            : "미답변"
        )
      );

      // =====================================
      // 답변하기 / 답변 보기
      // =====================================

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

  // =====================================
  // 6. 실제 문의 목록 API 조회
  // =====================================

  async function fetchAllInquiries(sequence) {
    const all = [];

    // 서버 페이지별 조회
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

      // 마지막 페이지 확인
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

  // =====================================
  // 7. 문의 목록 조회 및 필터
  // =====================================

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

  // =====================================
  // 8. 샘플 버튼 숨김
  // =====================================

  const resetMockBtn = $("inquiryResetMock");

  if (resetMockBtn) {
    resetMockBtn.hidden = true;
  }

  // =====================================
  // 9. 답변 여부 검색
  // =====================================

  $("inquiryFilterForm").addEventListener(
    "submit",
    function (e) {
      e.preventDefault();

      loadInquiries(1);
    }
  );

  // =====================================
  // 10. 답변 글자 수 표시
  // =====================================

  $("answer").addEventListener(
    "input",
    function () {
      $("answerLen").innerHTML =
        String(this.value.length);
    }
  );

  // 닫기 버튼
  $("closeAnswer").addEventListener(
    "click",
    closeAnswer
  );

  // =====================================
  // 11. 실제 문의 답변 등록 API
  // =====================================

  $("answerForm").addEventListener(
    "submit",
    async function (e) {
      e.preventDefault();

      // 답변 대상 확인 및 완료 여부 처리
      if (
        !selectedInquiry ||
        selectedInquiry.is_answered === true
      ) {
        return;
      }

      const id = selectedInquiry.inquiry_id;

      // 별도 프론트 입력값 검증 없이 전달
      const answer = $("answer").value;

      $("answerBtn").disabled = true;
      $("answerMsg").innerHTML = "";

      try {
        // 실제 답변 등록 API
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

        // 등록 후 목록 새로고침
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

  // =====================================
  // 12. 최초 목록 조회
  // =====================================

  loadInquiries(1);

})();