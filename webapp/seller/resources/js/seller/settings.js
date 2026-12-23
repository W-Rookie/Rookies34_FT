(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const form = $("settingsForm");
  const saveBtn = $("saveBtn");
  const settingsMsg = $("settingsMsg");
  const profileMsg = $("profileMsg");
  const certBtn = $("certDownloadBtn");
  const certMsg = $("certMsg");

  let certificatePath = "";

  form.noValidate = true;

  // =====================================
  // 1. 공통 표시 함수
  // =====================================

  function show(id, value) {
    $(id).textContent =
      value === null || value === undefined || value === ""
        ? "-"
        : String(value);
  }

  function setBank(value) {
    const select = $("bank");
    const bank = String(value || "");

    const exists = Array.from(select.options).some(
      (option) => option.value === bank
    );

    if (bank && !exists) {
      const option = document.createElement("option");
      option.value = bank;
      option.textContent = bank;
      select.appendChild(option);
    }

    select.value = bank;
  }

  function statusLabel(status) {
    const labels = {
      PENDING: "승인 대기",
      APPROVED: "승인 완료",
      REJECTED: "반려"
    };
    return labels[status] || status || "-";
  }

  function storedFileName(path) {
    const filename = String(path || "").split(/[\\/]/).pop();
    return filename || "등록된 사업자등록증";
  }

  // =====================================
  // 2. 비밀번호 재확인 + 판매자 정보 조회
  // =====================================

  async function loadProfile(password) {
    profileMsg.innerHTML = "판매자 정보를 불러오는 중입니다.";
    certMsg.innerHTML = "";

    certificatePath = "";
    certBtn.disabled = true;
    saveBtn.disabled = true;

    try {
      const data = await api.post(
        "/seller/profile",
        { password: password },
        { skipAuthRedirect: true }
      );

      if (!data || data.code !== "ok") {
        throw new Error("판매자 정보 조회 응답 오류");
      }

      show("profileLoginId", api.getLoginId());
      show("profileBusinessName", data.business_name);
      show("profileManagerName", data.manager_name);
      show("profileEmail", data.email);
      show("profilePhone", data.phone);
      show("profileBusinessRegNo", data.business_reg_no);
      show("profileStatus", statusLabel(data.status));

      show("profileBank", data.bank);

      show("profileAccountNo", data.account_no);

      show("profileAccountHolder", data.account_holder);

      $("business_name").value = data.business_name || "";
      $("phone").value = data.phone || "";

      setBank(data.bank);

      $("account_no").value = data.account_no || "";
      $("account_holder").value = data.account_holder || "";

      certificatePath =
        typeof data.cert_file_url === "string"
          ? data.cert_file_url.trim()
          : "";

      show(
        "certFileName",
        certificatePath
          ? storedFileName(certificatePath)
          : "등록된 파일 없음"
      );

      certBtn.disabled = !certificatePath;

      certMsg.innerHTML = certificatePath
        ? ""
        : "등록된 사업자등록증 경로가 없습니다.";

      profileMsg.innerHTML = "";
      saveBtn.disabled = false;
      return true;

    } catch (err) {
      console.error("판매자 정보 조회 실패:", err);

      profileMsg.innerHTML =
        "판매자 정보를 불러오지 못했습니다. " +
        "로그인 상태와 서버 응답을 확인해 주세요.";

      certMsg.innerHTML =
        "판매자 정보를 불러와야 다운로드할 수 있습니다.";

      const status = err && err.status;
      if (!status || status >= 500 || status === 404 || status === 405) {
        throw err;
      }
      return false;
    }
  }

  // =====================================
  // 3. 사업자등록증 다운로드
  // =====================================

  certBtn.addEventListener("click", async function () {
    if (!certificatePath) {
      certMsg.innerHTML = "다운로드할 사업자등록증이 없습니다.";
      return;
    }

    const token = api.getToken();

    if (!token) {
      certMsg.innerHTML =
        "로그인 정보가 없습니다. 다시 로그인해 주세요.";
      return;
    }

    certBtn.disabled = true;
    certMsg.innerHTML = "사업자등록증을 내려받는 중입니다.";

    try {
      const url =
        "/api/seller/cert-file?path=" +
        encodeURIComponent(certificatePath);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + token
        }
      });

      if (response.status === 401) {
        api.clearSession();
        alert("로그인이 필요합니다.");
        location.replace(api.LOGIN_URL);
        return;
      }

      if (!response.ok) {
        throw new Error(
          "파일 다운로드 HTTP " + response.status
        );
      }

      const contentType = (
        response.headers.get("Content-Type") || ""
      ).toLowerCase();

      if (contentType.includes("application/json")) {
        throw new Error(
          "서버에서 파일 대신 JSON 응답을 반환했습니다."
        );
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error(
          "다운로드한 파일이 비어 있습니다."
        );
      }

      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = objectUrl;

      link.download = storedFileName(certificatePath)
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_");

      document.body.appendChild(link);

      link.click();
      link.remove();

      setTimeout(function () {
        URL.revokeObjectURL(objectUrl);
      }, 1000);

      certMsg.innerHTML =
        "다운로드 요청이 완료되었습니다.";

    } catch (err) {
      console.error(
        "사업자등록증 다운로드 실패:",
        err
      );

      certMsg.innerHTML =
        "다운로드에 실패했습니다. " +
        "서버의 파일 경로와 다운로드 API를 확인해 주세요.";

    } finally {
      certBtn.disabled = !certificatePath;
    }
  });

  // =====================================
  // 4. 판매자 정보 수정: 필수 업무 검증
  // =====================================

  function validateRequired() {
    const v = (id) => $(id).value.trim();

    if (!v("business_name")) {
      return "상호명을 입력해 주세요.";
    }

    if (!v("phone")) {
      return "연락처를 입력해 주세요.";
    }

    if (!v("bank")) {
      return "은행을 선택해 주세요.";
    }

    if (!v("account_no")) {
      return "계좌번호를 입력해 주세요.";
    }

    if (!v("account_holder")) {
      return "예금주를 입력해 주세요.";
    }

    return null;
  }

  // =====================================
  // 5. 판매자 정보 수정
  // =====================================

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    settingsMsg.innerHTML = "";

    if (saveBtn.disabled) {
      return;
    }

    const error = validateRequired();

    if (error) {
      settingsMsg.innerHTML = error;
      return;
    }

    const password = $("current_password").value;
    if (!password) {
      settingsMsg.innerHTML = "현재 비밀번호를 입력해 주세요.";
      return;
    }

    if (
      !confirm(
        "판매자 정보와 정산 계좌를 저장하시겠습니까?"
      )
    ) {
      return;
    }

    saveBtn.disabled = true;
    $("current_password").value = "";

    try {
      const result = await api.put(
        "/seller/profile",
        {
          business_name:
            $("business_name").value.trim(),

          phone:
            $("phone").value.trim(),

          bank:
            $("bank").value,

          account_no:
            $("account_no").value.trim(),

          account_holder:
            $("account_holder").value.trim(),

          password: password
        },
        { skipAuthRedirect: true }
      );

      if (!result || result.code !== "ok") {
        throw new Error(
          "판매자 정보 수정 응답 오류"
        );
      }

      settingsMsg.innerHTML = "저장되었습니다.";

      await loadProfile(password).catch(() => false);

    } catch (err) {
      if (err && err.message === "UNAUTHORIZED") {
        return;
      }

      console.error(
        "판매자 정보 저장 실패:",
        err
      );

      settingsMsg.innerHTML =
        "저장에 실패했습니다. 현재 비밀번호와 입력값을 확인해 주세요.";

    } finally {
      if (!profileMsg.textContent) {
        saveBtn.disabled = false;
      }
    }
  });

  // =====================================
  // 6. 비밀번호 재확인 화면 표시 (성공 시 판매자 정보 표시)
  // =====================================

  Reauth.create({
    area: "seller",
    box: $("reauthBox"),
    content: $("reauthContent"),
    description: "판매자 정보와 정산 계좌를 보호하기 위해 현재 비밀번호를 다시 확인합니다.",
    getLoginToken: api.getToken,
    onUnauthorized: function () {
      api.clearSession();
      alert("로그인이 필요합니다.");
      location.replace(api.LOGIN_URL);
    },
    verify: loadProfile,
    onCancel: function () {
      location.href = "orders.jsp";
    }
  }).show();

})();
