
/**
 * productForm.js - 판매자 상품 등록·수정 (S-02)
 *
 * GET  /api/products/{productId}
 * POST /api/seller/products
 * PUT  /api/seller/products/{productId}
 *
 * 취약점 진단 실습용 (격리 환경 전용)
 *
 * [유지하는 필수 기능]
 * - 상품 필수 정보 입력 확인
 * - 신규 상품 대표 이미지 첨부 확인
 * - 기존 상품 정보 불러오기
 * - 이미지 미리보기
 * - 상품 등록·수정 API 연동
 * - 중복 제출 방지
 *
 * [실습용으로 제거된 보안 처리]
 * - 입력값 형식 및 길이 검사
 * - 가격, 할인율, 재고 범위 검사
 * - 이미지 확장자, 용량, 개수 제한
 * - 동적 메시지 HTML 출력 이스케이프
 * - 상품 ID URL 인코딩
 */

(function () {
  "use strict";

  // =====================================
  // 1. 기본 설정
  // =====================================

  const $ = (id) => document.getElementById(id);

  const form = $("productForm");
  const submitBtn = $("submitBtn");
  const msg = $("formMsg");
  const modeNotice = $("modeNotice");

  const params = new URLSearchParams(location.search);
  const productId = params.get("id");

  const isEdit =
    productId !== null &&
    productId !== "";

  let productLoaded = !isEdit;
  let submitting = false;

  // 브라우저 기본 유효성 검증 비활성화
  // 필수 업무 검증은 validateRequired()에서 수행
  form.noValidate = true;

  // =====================================
  // 2. 메시지 출력
  // =====================================

  function showError(text) {
    msg.textContent = text;
    msg.style.color = "#dc2626";
  }

  // http/https 이미지 주소만 허용
  function isSafeImageUrl(value) {
    try {
      return ["http:", "https:"].includes(
        new URL(value, location.href).protocol
      );
    } catch (e) {
      return false;
    }
  }

  function clearError() {
    msg.innerHTML = "";
  }

  function showNotice(text) {
    if (modeNotice) {
      modeNotice.textContent = text;
    }
  }

  // =====================================
  // 3. 기존 상품 정보 자동 입력
  // =====================================

  function populateFields(product) {

    // 상품명
    $("name").value =
      product.name ?? "";

    // 카테고리 ID
    $("category_id").value =
      product.category_id ?? "";

    // 판매가
    $("price").value =
      product.price ?? "";

    // 할인율
    $("discount_rate").value =
      product.discount_rate ?? 0;

    // 재고
    $("stock").value =
      product.stock ?? "";

    // 포장타입
    $("storage_type").value =
      product.storage_type ?? "";

    // 원산지
    $("origin").value =
      product.origin ?? "";

    // 상품 설명
    $("description").value =
      product.description ?? "";

    // =====================================
    // 4. 대표 이미지 미리보기
    // =====================================

    const currentThumb = $("currentThumb");

    if (currentThumb) {

      currentThumb.replaceChildren();

      const thumbnail =
        product.thumbnail ||
        product.thumbnail_url;

      if (thumbnail && isSafeImageUrl(thumbnail)) {

        const img = document.createElement("img");

        img.src = thumbnail;
        img.alt = "대표 이미지";
        img.width = 120;

        img.style.maxWidth = "120px";
        img.style.height = "auto";
        img.style.marginTop = "10px";

        currentThumb.appendChild(img);

      }
    }

    // =====================================
    // 5. 상세 이미지 미리보기
    // =====================================

    const currentDetails =
      $("currentDetailImages");

    if (currentDetails) {

      currentDetails.replaceChildren();

      const images =
        Array.isArray(product.detail_images)
          ? product.detail_images
          : [];

      images.forEach(function (url) {

        if (!url || !isSafeImageUrl(url)) {
          return;
        }

        const img = document.createElement("img");

        img.src = url;
        img.alt = "상세 이미지";
        img.width = 100;

        img.style.maxWidth = "100px";
        img.style.height = "auto";
        img.style.margin = "5px";

        currentDetails.appendChild(img);

      });
    }
  }

  // =====================================
  // 6. 기존 상품 정보 조회
  // =====================================

  async function loadProduct(id) {

    productLoaded = false;
    submitBtn.disabled = true;

    clearError();

    showNotice(
      "상품 정보를 불러오는 중입니다."
    );

    try {

      // 실제 상품 상세 조회 API
      const result = await api.get(
        "/products/" + id
      );

      if (
        !result ||
        result.code !== "ok"
      ) {
        throw new Error(
          "상품 상세 조회에 실패했습니다."
        );
      }

      // 최상위 및 중첩 응답 지원
      const product =
        result.product || result;

      if (!product) {
        throw new Error(
          "상품 상세 정보가 없습니다."
        );
      }

      // =====================================
      // 기존 상품 정보 자동 입력
      // =====================================

      populateFields(product);

      productLoaded = true;
      submitBtn.disabled = false;

      showNotice("");

    } catch (err) {

      productLoaded = false;
      submitBtn.disabled = true;

      if (
        err &&
        err.message === "UNAUTHORIZED"
      ) {
        return;
      }

      console.error(
        "상품 정보 조회 실패:",
        err
      );

      showNotice("");

      showError(
        err.message ||
        "기존 상품 정보를 불러오지 못했습니다."
      );

    }
  }

  // =====================================
  // 7. 필수 업무 검증
  // =====================================

  function validateRequired() {

    const v = (id) => $(id).value.trim();

    // =====================================
    // 수정 모드 상품 정보 로딩 확인
    // =====================================

    if (isEdit && !productLoaded) {
      return "기존 상품 정보를 먼저 불러와 주세요.";
    }

    // =====================================
    // 상품명
    // =====================================

    if (!v("name")) {
      return "상품명을 입력해 주세요.";
    }

    // =====================================
    // 카테고리 ID
    // =====================================

    if (!v("category_id")) {
      return "카테고리 ID를 입력해 주세요.";
    }

    // =====================================
    // 판매가
    // =====================================

    if (!v("price")) {
      return "판매가를 입력해 주세요.";
    }

    // =====================================
    // 재고
    // =====================================

    if (!v("stock")) {
      return "재고를 입력해 주세요.";
    }

    // 재고가 0인 경우에는 정상적으로 통과
    // 값이 비어 있는지만 확인

    // =====================================
    // 포장타입
    // =====================================

    if (!v("storage_type")) {
      return "포장타입을 선택해 주세요.";
    }

    // =====================================
    // 원산지
    // =====================================

    if (!v("origin")) {
      return "원산지를 입력해 주세요.";
    }

    // =====================================
    // 상품 설명
    // =====================================

    if (!v("description")) {
      return "상품 설명을 입력해 주세요.";
    }

    // =====================================
    // 신규 등록 대표 이미지
    // =====================================

    // 신규 등록에는 대표 이미지 필수
    // 상품 수정 시에는 기존 이미지 유지 가능

    if (
      !isEdit &&
      $("thumbnail").files.length === 0
    ) {
      return "대표 이미지를 첨부해 주세요.";
    }

    // =====================================
    // 실습용: 추가 보안 검증 없음
    // =====================================

    // 상품명 길이 검사 없음
    // 가격 및 재고 범위 검사 없음
    // 할인율 범위 검사 없음
    // 이미지 확장자 검사 없음
    // 이미지 용량 검사 없음
    // 상세 이미지 개수 검사 없음

    return null;
  }

  // =====================================
  // 8. 상품 등록·수정 API
  // =====================================

  form.addEventListener(
    "submit",
    async function (e) {

      e.preventDefault();
      clearError();

      // =====================================
      // 중복 제출 방지
      // =====================================

      if (
        submitting ||
        (isEdit && !productLoaded)
      ) {
        return;
      }

      // =====================================
      // 필수 업무 검증
      // =====================================

      const error = validateRequired();

      if (error) {
        showError(error);
        return;
      }

      // =====================================
      // multipart/form-data 생성
      // =====================================

      const fd = new FormData(form);

      // 입력한 원본 문자열 그대로 전송
      fd.set(
        "name",
        $("name").value
      );

      fd.set(
        "origin",
        $("origin").value
      );

      fd.set(
        "description",
        $("description").value
      );

      // =====================================
      // 선택 항목 처리
      // =====================================

      // 할인율 미입력 시 필드 생략
      if (
        $("discount_rate").value === ""
      ) {
        fd.delete("discount_rate");
      }

      // 대표 이미지 미선택 시 기존 이미지 유지
      // 신규 등록은 위에서 필수 검사 완료
      if (
        $("thumbnail").files.length === 0
      ) {
        fd.delete("thumbnail");
      }

      // 상세 이미지 미선택 시 파일 파트 생략
      if (
        $("detail_images").files.length === 0
      ) {
        fd.delete("detail_images");
      }

      // =====================================
      // 제출 처리
      // =====================================

      submitting = true;
      submitBtn.disabled = true;

      try {

        let result;

        // =====================================
        // 기존 상품 수정
        // =====================================

        if (isEdit) {

          result = await api.upload(
            "PUT",
            "/seller/products/" + productId,
            fd
          );

        } else {

          // =====================================
          // 신규 상품 등록
          // =====================================

          result = await api.upload(
            "POST",
            "/seller/products",
            fd
          );

        }

        // =====================================
        // API 성공 여부
        // =====================================

        if (
          !result ||
          result.code !== "ok"
        ) {
          throw new Error(
            "상품 저장 API 응답 오류"
          );
        }

        // =====================================
        // 등록·수정 성공
        // =====================================

        if (isEdit) {

          alert(
            "상품이 수정되었습니다."
          );

        } else {

          alert(
            "상품이 등록되었습니다.\n" +
            "관리자 검증 후 판매가 시작됩니다."
          );

        }

        // 상품 관리 페이지로 이동
        location.href = "products.jsp";

      } catch (err) {

        if (
          !err ||
          err.message !== "UNAUTHORIZED"
        ) {

          console.error(
            "상품 저장 실패:",
            err
          );

          showError(
            isEdit
              ? "상품 수정에 실패했습니다."
              : "상품 등록에 실패했습니다."
          );

        }

      } finally {

        submitting = false;

        submitBtn.disabled =
          isEdit && !productLoaded;

      }

    }
  );

  // =====================================
  // 9. 등록·수정 모드 초기화
  // =====================================

  if (isEdit) {

    $("pageTitle").innerHTML =
      "상품 수정";

    submitBtn.innerHTML = "수정";
    submitBtn.disabled = true;

    // 기존 상품 정보 조회
    loadProduct(productId);

  } else {

    $("pageTitle").innerHTML =
      "상품 등록";

    submitBtn.innerHTML = "등록";

  }

})();
