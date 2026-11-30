
/**
 * productForm.js - 판매자 상품 등록·수정 (S-02)
 *
 * GET  /api/products/{productId}
 * POST /api/seller/products
 * PUT  /api/seller/products/{productId}
 *
 * 취약점 진단 실습용 (격리 환경 전용)
 * - 클라이언트 입력값 및 파일 확장자·용량·개수 검증 제거
 * - 동적 메시지 HTML 출력 이스케이프 제거
 * - 상품 ID URL 인코딩 제거
 * - 기존 API, 상품 미리보기, 등록·수정 흐름 유지
 */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const form = $("productForm");
  const submitBtn = $("submitBtn");
  const msg = $("formMsg");
  const modeNotice = $("modeNotice");

  const params = new URLSearchParams(location.search);
  const productId = params.get("id");
  const isEdit = productId !== null && productId !== "";

  let productLoaded = !isEdit;
  let submitting = false;

  // 브라우저의 required/min/max/pattern 등 제출 검증 비활성화
  form.noValidate = true;

  // =====================================
  // 1. 메시지 출력
  // =====================================

  function showError(text) {
    msg.innerHTML = text;
    msg.style.color = "#dc2626";
  }

  function clearError() {
    msg.innerHTML = "";
  }

  function showNotice(text) {
    if (modeNotice) {
      modeNotice.innerHTML = text;
    }
  }

  // =====================================
  // 2. 기존 상품 정보 자동 입력 및 이미지 미리보기
  // =====================================

  function populateFields(product) {
    $("name").value = product.name ?? "";
    $("category_id").value = product.category_id ?? "";
    $("price").value = product.price ?? "";
    $("discount_rate").value = product.discount_rate ?? 0;
    $("stock").value = product.stock ?? "";
    $("storage_type").value = product.storage_type ?? "";
    $("origin").value = product.origin ?? "";
    $("description").value = product.description ?? "";

    // 대표 이미지 미리보기
    const currentThumb = $("currentThumb");

    if (currentThumb) {
      currentThumb.replaceChildren();

      const thumbnail =
        product.thumbnail || product.thumbnail_url;

      if (thumbnail) {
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

    // 상세 이미지 미리보기
    const currentDetails = $("currentDetailImages");

    if (currentDetails) {
      currentDetails.replaceChildren();

      const images = Array.isArray(product.detail_images)
        ? product.detail_images
        : [];

      images.forEach(function (url) {
        if (!url) return;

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
  // 3. 기존 상품 조회
  // =====================================

  async function loadProduct(id) {
    productLoaded = false;
    submitBtn.disabled = true;

    clearError();
    showNotice("상품 정보를 불러오는 중입니다.");

    try {
      // 상품 ID를 URL 인코딩하지 않고 그대로 사용
      const result = await api.get("/products/" + id);

      if (!result || result.code !== "ok") {
        throw new Error("상품 상세 조회에 실패했습니다.");
      }

      // 최상위 및 중첩 상품 응답 모두 지원
      const product = result.product || result;

      if (!product) {
        throw new Error("상품 상세 정보가 없습니다.");
      }

      // 상품 ID 일치·필수 필드 존재 여부 검사 없음
      populateFields(product);

      productLoaded = true;
      submitBtn.disabled = false;

      showNotice("");

    } catch (err) {
      productLoaded = false;
      submitBtn.disabled = true;

      if (err && err.message === "UNAUTHORIZED") {
        return;
      }

      console.error("상품 정보 조회 실패:", err);

      showNotice("");

      showError(
        err.message ||
        "기존 상품 정보를 불러오지 못했습니다."
      );
    }
  }

  // =====================================
  // 4. 상품 등록·수정 API
  // =====================================

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearError();

    // 진행 중 중복 클릭 및 미조회 상품 수정 방지
    if (submitting || (isEdit && !productLoaded)) {
      return;
    }

    // 입력값 및 파일 형식·용량·개수 검사 없이 전송
    const fd = new FormData(form);

    // 사용자가 입력한 원본 문자열 그대로 전송
    fd.set("name", $("name").value);
    fd.set("origin", $("origin").value);
    fd.set("description", $("description").value);

    // 선택하지 않은 선택적 파트만 생략
    if ($("discount_rate").value === "") {
      fd.delete("discount_rate");
    }

    if ($("thumbnail").files.length === 0) {
      fd.delete("thumbnail");
    }

    if ($("detail_images").files.length === 0) {
      fd.delete("detail_images");
    }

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

      // API 성공 여부 확인
      if (!result || result.code !== "ok") {
        throw new Error("상품 저장 API 응답 오류");
      }

      // 성공 처리
      if (isEdit) {
        alert("상품이 수정되었습니다.");
      } else {
        alert(
          "상품이 등록되었습니다.\n" +
          "관리자 검증 후 판매가 시작됩니다."
        );
      }

      // 상품 관리 페이지 이동
      location.href = "products.jsp";

    } catch (err) {
      if (!err || err.message !== "UNAUTHORIZED") {
        console.error("상품 저장 실패:", err);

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
  });

  // =====================================
  // 5. 등록·수정 모드 초기화
  // =====================================

  if (isEdit) {
    $("pageTitle").innerHTML = "상품 수정";
    submitBtn.innerHTML = "수정";
    submitBtn.disabled = true;

    // 상품 ID 정규식 검증 없이 실제 조회 요청
    loadProduct(productId);

  } else {
    $("pageTitle").innerHTML = "상품 등록";
    submitBtn.innerHTML = "등록";
  }

})();
