/**
 * signup.js - 판매자 입점 신청
 *
 * U-03 GET  /api/auth/check-id?login_id=...
 * U-05 POST /api/sellers
 *
 * U-05 전송 방식: multipart/form-data
 * 사업자등록증: Base64 변환 없이 원본 파일 전송
 *
 * 취약점 진단 실습용
 * - 프론트엔드 입력값 검증 제거
 * - 아이디 형식 검사 제거
 * - 비밀번호 정책 검사 제거
 * - 개인정보 형식 검사 제거
 * - 파일 확장자 및 용량 제한 제거
 * - 약관 동의 여부에 따른 제출 차단 제거
 * - HTML 출력 이스케이프 미적용
 */

(function () {

  const $ = (id) => document.getElementById(id);

  const form = $("signupForm");
  const submitBtn = $("submitBtn");
  const msg = $("signupMsg");

  const idInput = $("login_id");
  const checkIdBtn = $("checkIdBtn");
  const checkIdMsg = $("checkIdMsg");

  // 브라우저 기본 폼 유효성 검사 비활성화
  form.noValidate = true;

  // =====================================
  // 1. 아이디 중복 확인 메시지
  // =====================================

  function setCheckMessage(text, type = "") {

    checkIdMsg.innerHTML = text;

    checkIdMsg.className = type
      ? "msg " + type
      : "msg";

    checkIdMsg.style.display = text ? "block" : "none";
    checkIdMsg.style.marginTop = "6px";
    checkIdMsg.style.lineHeight = "1.5";
    checkIdMsg.style.fontSize = "13px";
    checkIdMsg.style.whiteSpace = "normal";
    checkIdMsg.style.overflowWrap = "break-word";

    if (type === "success") {
      checkIdMsg.style.setProperty(
        "color",
        "#15803d",
        "important"
      );
    }

    else if (type === "error") {
      checkIdMsg.style.setProperty(
        "color",
        "#dc2626",
        "important"
      );
    }

    else {
      checkIdMsg.style.removeProperty("color");
    }
  }

  // 최초 메시지 초기화
  setCheckMessage("");

  // =====================================
  // 2. 아이디 중복 확인
  // =====================================

  checkIdBtn.addEventListener("click", async function () {

    const loginId = idInput.value;

    setCheckMessage("");

    // 아이디 길이 및 형식 검사 없이 API 요청
    checkIdBtn.disabled = true;

    try {

      const data = await api.get(
        "/auth/check-id",
        { login_id: loginId },
        { skipAuthRedirect: true }
      );

      // 사용 가능한 아이디
      if (data && data.code === "ok") {

        setCheckMessage(
          "사용 가능한 아이디입니다.",
          "success"
        );

      } else if (data && data.code === "no") {

        setCheckMessage(
          "이미 사용 중인 아이디입니다.",
          "error"
        );

      } else {

        setCheckMessage(
          "중복 확인 결과를 확인할 수 없습니다.",
          "error"
        );

      }

    } catch (err) {

      if (err.data && err.data.code === "no") {

        setCheckMessage(
          "이미 사용 중인 아이디입니다.",
          "error"
        );

      } else {

        setCheckMessage(
          "중복 확인 요청에 실패했습니다.",
          "error"
        );

        console.error(
          "아이디 중복 확인 오류:",
          err
        );

      }

    } finally {

      checkIdBtn.disabled = false;

    }

  });

  // =====================================
  // 3. 아이디 변경 시 메시지 초기화
  // =====================================

  idInput.addEventListener("input", function () {

    setCheckMessage("");

  });

  // =====================================
  // 4. 입점 신청 API 호출
  // =====================================

  form.addEventListener("submit", async function (e) {

    e.preventDefault();

    msg.innerHTML = "";

    // 프론트엔드 입력값 검증 없이 바로 전송
    submitBtn.disabled = true;

    try {

      // =====================================
      // 5. multipart/form-data 생성
      // =====================================

      const fd = new FormData(form);

      // 아이디 원본 값
      fd.set(
        "login_id",
        $("login_id").value
      );

      // =====================================
      // 6. 사업자등록증 원본 파일 전송
      // =====================================

      const file = $("business_cert_file").files[0];

      // 파일이 있으면 확장자와 용량 검사 없이 전송
      if (file) {

        fd.set(
          "business_cert_file",
          file,
          file.name
        );

      } else {

        fd.delete("business_cert_file");

      }

      // 기존 Base64 방식의 파일명 필드 제거
      fd.delete("business_cert_file_name");

      // =====================================
      // 7. 정산 계좌 정보
      // =====================================

      fd.set(
        "bank",
        $("bank").value
      );

      fd.set(
        "account_no",
        $("account_no").value
      );

      fd.set(
        "account_holder",
        $("account_holder").value
      );

      // =====================================
      // 8. 약관 동의 여부 전송
      // =====================================

      // 동의 여부에 따라 제출을 차단하지 않음
      // 실제 체크 상태를 서버에 전송
      fd.set(
        "agree_terms",
        String($("agree_terms").checked)
      );

      // =====================================
      // 9. U-05 입점 신청 API
      // =====================================

      const result = await api.upload(
        "POST",
        "/sellers",
        fd,
        { skipAuthRedirect: true }
      );

      // API 응답 확인
      if (!result || result.code !== "ok") {
        throw new Error("입점 신청 응답 오류");
      }

      alert(
        "입점 신청이 완료되었습니다.\n" +
        "관리자 승인 후 로그인할 수 있습니다."
      );

      location.replace(api.LOGIN_URL);

    } catch (err) {

      console.error(
        "입점 신청 오류:",
        err
      );

      msg.innerHTML =
        "입점 신청에 실패했습니다. " +
        "입력값이나 서버 상태를 확인해 주세요.";

      msg.style.color = "#dc2626";

    } finally {

      submitBtn.disabled = false;

    }

  });

})();