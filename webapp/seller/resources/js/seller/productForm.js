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

  form.noValidate = true;

  // =====================================
  // 2. 메시지 출력
  // =====================================

  function showError(text) {
    msg.textContent = text;
    msg.style.color = "#dc2626";
  }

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

    $("name").value =
      product.name ?? "";

    $("category_id").value =
      product.category_id ?? "";

    $("price").value =
      product.price ?? "";

    $("discount_rate").value =
      product.discount_rate ?? 0;

    $("stock").value =
      product.stock ?? "";

    $("storage_type").value =
      product.storage_type ?? "";

    $("origin").value =
      product.origin ?? "";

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

    if (isEdit && !productLoaded) {
      return "기존 상품 정보를 먼저 불러와 주세요.";
    }

    if (!v("name")) {
      return "상품명을 입력해 주세요.";
    }

    if (!v("category_id")) {
      return "카테고리 ID를 입력해 주세요.";
    }

    if (!v("price")) {
      return "판매가를 입력해 주세요.";
    }

    if (!v("stock")) {
      return "재고를 입력해 주세요.";
    }

    if (!v("storage_type")) {
      return "포장타입을 선택해 주세요.";
    }

    if (!v("origin")) {
      return "원산지를 입력해 주세요.";
    }

    if (!v("description")) {
      return "상품 설명을 입력해 주세요.";
    }

    if (
      !isEdit &&
      $("thumbnail").files.length === 0
    ) {
      return "대표 이미지를 첨부해 주세요.";
    }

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

      if (
        submitting ||
        (isEdit && !productLoaded)
      ) {
        return;
      }

      const error = validateRequired();

      if (error) {
        showError(error);
        return;
      }

      const fd = new FormData(form);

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

      if (
        $("discount_rate").value === ""
      ) {
        fd.delete("discount_rate");
      }

      if (
        $("thumbnail").files.length === 0
      ) {
        fd.delete("thumbnail");
      }

      if (
        $("detail_images").files.length === 0
      ) {
        fd.delete("detail_images");
      }

      submitting = true;
      submitBtn.disabled = true;

      try {

        let result;

        if (isEdit) {

          result = await api.upload(
            "PUT",
            "/seller/products/" + productId,
            fd
          );

        } else {

          result = await api.upload(
            "POST",
            "/seller/products",
            fd
          );

        }

        if (
          !result ||
          result.code !== "ok"
        ) {
          throw new Error(
            "상품 저장 API 응답 오류"
          );
        }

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

    loadProduct(productId);

  } else {

    $("pageTitle").innerHTML =
      "상품 등록";

    submitBtn.innerHTML = "등록";

  }

})();
