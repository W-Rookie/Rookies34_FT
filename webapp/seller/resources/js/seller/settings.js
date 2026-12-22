
/**
 * settings.js - 판매자 마이페이지 및 정보 수정 (S-10)
 *
 * POST /api/seller/profile         비밀번호 재확인 + 판매자 정보 조회 { password }
 * PUT  /api/seller/profile         판매자 정보 수정 (JSON, password 포함)
 * GET /api/seller/cert-file?path=  사업자등록증 다운로드
 *
 * 취약점 진단 실습용 (격리 환경 전용)
 *
 * [유지하는 필수 기능]
 * - 판매자 정보 조회 및 수정 폼 자동 입력
 * - 상호명, 연락처, 은행, 계좌번호, 예금주의 필수 입력 확인
 * - 사업자등록증 다운로드 및 인증 처리
 * - 저장 확인, 중복 제출 방지, API 응답 및 오류 확인
 *
 * [실습용 변경]
 * - 계좌번호 조회 화면 마스킹 제거
 * - 입력 길이 및 숫자 형식 검사 제거
 *
 * 참고: 다운로드 경로 URL 인코딩과 파일명 문자의 치환은
 * 정상적인 파일 다운로드를 위한 기능이므로 유지합니다.
 */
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

  // 브라우저의 추가 입력 형식 검사는 비활성화
  // 필수 항목은 validateRequired()에서 검사
  form.noValidate = true;

  // =====================================
  // 1. 공통 표시 함수
  // =====================================

  function show(id, value) {
    // XSS 조치: HTML로 해석하지 않고 텍스트로 출력
    $(id).textContent =
      value === null || value === undefined || value === ""
        ? "-"
        : String(value);
  }

  // 저장된 은행명이 select에 없는 경우에도 기존 정보 유지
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
  // POST /api/seller/profile { password }
  // 서버가 확인해 준 경우에만 true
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

      // 판매자 기본 정보 표시
      show("profileLoginId", api.getLoginId());
      show("profileBusinessName", data.business_name);
      show("profileManagerName", data.manager_name);
      show("profileEmail", data.email);
      show("profilePhone", data.phone);
      show("profileBusinessRegNo", data.business_reg_no);
      show("profileStatus", statusLabel(data.status));

      // 정산 계좌 정보 표시
      show("profileBank", data.bank);

      // 실습용: 마스킹 없이 계좌번호 표시
      show("profileAccountNo", data.account_no);

      show("profileAccountHolder", data.account_holder);

      // 기존 정보 수정 폼 자동 입력
      $("business_name").value = data.business_name || "";
      $("phone").value = data.phone || "";

      setBank(data.bank);

      $("account_no").value = data.account_no || "";
      $("account_holder").value = data.account_holder || "";

      // 사업자등록증 경로
      // 백엔드 cert_file_url 필드 사용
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

      // 조회 실패 시 빈 정보가 저장되지 않도록
      // 저장 버튼 비활성화 유지

      // 통신·서버 오류는 비밀번호 불일치와 구분
      const status = err && err.status;
      if (!status || status >= 500 || status === 404 || status === 405) {
        throw err;
      }
      return false;
    }
  }

  // =====================================
  // 3. 사업자등록증 다운로드
  // GET /api/seller/cert-file?path=...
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
      // 특수문자가 포함된 경로를 정상 전달하기 위한 URL 인코딩
      const url =
        "/api/seller/cert-file?path=" +
        encodeURIComponent(certificatePath);

      // 파일 다운로드는 fetch 사용
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + token
        }
      });

      // 인증 오류 처리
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

      // 오류 JSON을 파일로 저장하지 않도록 확인
      const contentType = (
        response.headers.get("Content-Type") || ""
      ).toLowerCase();

      if (contentType.includes("application/json")) {
        throw new Error(
          "서버에서 파일 대신 JSON 응답을 반환했습니다."
        );
      }

      // 실제 파일 다운로드
      const blob = await response.blob();

      if (!blob.size) {
        throw new Error(
          "다운로드한 파일이 비어 있습니다."
        );
      }

      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = objectUrl;

      // 파일명 호환성 처리
      link.download = storedFileName(certificatePath)
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_");

      document.body.appendChild(link);

      link.click();
      link.remove();

      // 다운로드 후 Blob URL 메모리 해제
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

    // 상호명 필수
    if (!v("business_name")) {
      return "상호명을 입력해 주세요.";
    }

    // 연락처 필수
    if (!v("phone")) {
      return "연락처를 입력해 주세요.";
    }

    // 은행 필수
    if (!v("bank")) {
      return "은행을 선택해 주세요.";
    }

    // 계좌번호 필수
    if (!v("account_no")) {
      return "계좌번호를 입력해 주세요.";
    }

    // 예금주 필수
    if (!v("account_holder")) {
      return "예금주를 입력해 주세요.";
    }

    // 길이, 숫자 형식, 특수문자 검사 없음
    return null;
  }

  // =====================================
  // 5. 판매자 정보 수정
  // PUT /api/seller/profile
  // =====================================

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    settingsMsg.innerHTML = "";

    // 조회 성공 전 저장 및 중복 제출 방지
    if (saveBtn.disabled) {
      return;
    }

    // 필수 입력 검증
    const error = validateRequired();

    if (error) {
      settingsMsg.innerHTML = error;
      return;
    }

    // 현재 비밀번호 (서버에서 검증)
    const password = $("current_password").value;
    if (!password) {
      settingsMsg.innerHTML = "현재 비밀번호를 입력해 주세요.";
      return;
    }

    // 저장 확인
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
      // 실제 판매자 정보 수정 API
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

      // API 응답 확인
      if (!result || result.code !== "ok") {
        throw new Error(
          "판매자 정보 수정 응답 오류"
        );
      }

      settingsMsg.innerHTML = "저장되었습니다.";

      // 저장 후 최신 판매자 정보 다시 조회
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
      // 판매자 정보 조회에 성공한 경우에만
      // 저장 버튼 다시 활성화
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
