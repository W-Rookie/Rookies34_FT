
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
 *
 * [유지하는 필수 기능]
 * - 아이디 중복확인 필수
 * - 비밀번호 확인 일치
 * - 필수 정보 입력 여부
 * - 사업자등록증 파일 첨부
 * - 판매자 이용약관 동의
 *
 * [실습용으로 제거한 보안 검증]
 * - 아이디 길이 및 형식 검사
 * - 비밀번호 길이 및 복잡도 검사
 * - 개인정보 형식 및 길이 검사
 * - 사업자등록번호 형식 검사
 * - 파일 확장자 및 용량 제한
 * - HTML 출력 이스케이프
 */

(function () {

  const $ = (id) => document.getElementById(id);

  const form = $("signupForm");
  const submitBtn = $("submitBtn");
  const msg = $("signupMsg");

  const idInput = $("login_id");
  const checkIdBtn = $("checkIdBtn");
  const checkIdMsg = $("checkIdMsg");

  let checkedId = null;

  // 브라우저 기본 검증 대신
  // 아래의 필수 업무 검증만 수행
  form.noValidate = true;

  // =====================================
  // 1. 아이디 중복 확인 메시지
  // =====================================

  function setCheckMessage(text, type = "") {

    checkIdMsg.textContent = text;

    checkIdMsg.className = type
      ? "msg " + type
      : "msg";

    checkIdMsg.style.display =
      text ? "block" : "none";

    checkIdMsg.style.marginTop = "6px";
    checkIdMsg.style.lineHeight = "1.5";
    checkIdMsg.style.fontSize = "13px";
    checkIdMsg.style.whiteSpace = "normal";
    checkIdMsg.style.overflowWrap = "break-word";

    // 사용 가능
    if (type === "success") {

      checkIdMsg.style.setProperty(
        "color",
        "#15803d",
        "important"
      );

    }

    // 중복 또는 오류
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

  setCheckMessage("");

  // =====================================
  // 2. 아이디 중복 확인
  // =====================================

  checkIdBtn.addEventListener(
    "click",
    async function () {

      const loginId = idInput.value;

      // 새 확인 요청 시 이전 결과 무효화
      checkedId = null;
      setCheckMessage("");

      // 필수 업무 검증: 빈 아이디 확인
      if (!loginId.trim()) {

        setCheckMessage(
          "아이디를 입력해 주세요.",
          "error"
        );

        return;
      }

      // 아이디 길이 및 형식 검사는 수행하지 않음

      checkIdBtn.disabled = true;

      try {

        // U-03 아이디 중복 확인 API
        const data = await api.get(
          "/auth/check-id",
          {
            login_id: loginId
          },
          {
            skipAuthRedirect: true
          }
        );

        // 요청 도중 아이디가 변경된 경우
        // 이전 아이디의 중복확인 결과 사용하지 않음
        if (idInput.value !== loginId) {
          return;
        }

        if (data && data.code === "ok") {

          // 사용 가능한 아이디 저장
          checkedId = loginId;

          setCheckMessage(
            "사용 가능한 아이디입니다.",
            "success"
          );

        }

        else if (data && data.code === "no") {

          checkedId = null;

          setCheckMessage(
            "이미 사용 중인 아이디입니다.",
            "error"
          );

        }

        else {

          checkedId = null;

          setCheckMessage(
            "중복 확인 결과를 확인할 수 없습니다.",
            "error"
          );

        }

      } catch (err) {

        checkedId = null;

        if (idInput.value !== loginId) {
          return;
        }

        if (err.data && err.data.code === "no") {

          setCheckMessage(
            "이미 사용 중인 아이디입니다.",
            "error"
          );

        }

        else {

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

    }
  );

  // =====================================
  // 3. 아이디 변경 시 중복확인 초기화
  // =====================================

  idInput.addEventListener(
    "input",
    function () {

      checkedId = null;
      setCheckMessage("");

    }
  );

  // =====================================
  // 4. 필수 업무 검증
  // =====================================

  function validateRequired() {

    const v = (id) => $(id).value.trim();

    // =====================================
    // 계정 정보
    // =====================================

    // 아이디 필수
    if (!v("login_id")) {
      return "아이디를 입력해 주세요.";
    }

    // 아이디 중복확인 필수
    if (
      checkedId === null ||
      checkedId !== $("login_id").value
    ) {
      return "아이디 중복 확인을 해 주세요.";
    }

    // 비밀번호 필수
    const password = $("password").value;

    if (!password.trim()) {
      return "비밀번호를 입력해 주세요.";
    }

    // 비밀번호 확인 필수
    const passwordConfirm =
      $("password_confirm").value;

    if (!passwordConfirm.trim()) {
      return "비밀번호 확인을 입력해 주세요.";
    }

    // 비밀번호 확인 일치
    if (password !== passwordConfirm) {
      return "비밀번호 확인이 일치하지 않습니다.";
    }

    // 비밀번호 길이 및 복잡도 검사는 없음

    // =====================================
    // 담당자 정보
    // =====================================

    if (!v("manager_name")) {
      return "담당자 이름을 입력해 주세요.";
    }

    if (!v("email")) {
      return "이메일을 입력해 주세요.";
    }

    if (!v("phone")) {
      return "연락처를 입력해 주세요.";
    }

    // 이메일 및 연락처 형식 검사는 없음

    // =====================================
    // 사업자 정보
    // =====================================

    if (!v("business_name")) {
      return "상호명을 입력해 주세요.";
    }

    if (!v("business_reg_no")) {
      return "사업자등록번호를 입력해 주세요.";
    }

    // 사업자등록번호 형식 검사는 없음

    // =====================================
    // 사업자등록증 첨부
    // =====================================

    const file =
      $("business_cert_file").files[0];

    if (!file) {
      return "사업자등록증 파일을 첨부해 주세요.";
    }

    // 파일 확장자 및 용량 검사는 없음

    // =====================================
    // 정산 계좌 정보
    // =====================================

    if (!v("bank")) {
      return "은행을 선택해 주세요.";
    }

    if (!v("account_no")) {
      return "계좌번호를 입력해 주세요.";
    }

    if (!v("account_holder")) {
      return "예금주를 입력해 주세요.";
    }

    // 계좌번호 형식 검사는 없음

    // =====================================
    // 약관 동의
    // =====================================

    if (!$("agree_terms").checked) {
      return "판매자 이용약관에 동의해 주세요.";
    }

    return null;
  }

  // =====================================
  // 5. 입점 신청 API 호출
  // =====================================

  form.addEventListener(
    "submit",
    async function (e) {

      e.preventDefault();

      msg.innerHTML = "";

      // =====================================
      // 필수 업무 검증
      // =====================================

      const error = validateRequired();

      if (error) {

        msg.innerHTML = error;
        msg.style.color = "#dc2626";

        return;
      }

      // 제출 중 중복 클릭 방지
      submitBtn.disabled = true;

      try {

        // =====================================
        // 6. multipart/form-data 생성
        // =====================================

        const fd = new FormData(form);

        // 아이디
        fd.set(
          "login_id",
          $("login_id").value
        );

        // =====================================
        // 7. 사업자등록증 원본 파일
        // =====================================

        const file =
          $("business_cert_file").files[0];

        // 확장자 및 용량 검사 없이 원본 전송
        fd.set(
          "business_cert_file",
          file,
          file.name
        );

        // 기존 Base64 방식 파일명 필드 제거
        fd.delete("business_cert_file_name");

        // =====================================
        // 8. 정산 계좌 정보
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
        // 9. 약관 동의
        // =====================================

        // 동의된 상태만 제출되므로 true 전송
        fd.set(
          "agree_terms",
          "true"
        );

        // =====================================
        // 10. U-05 입점 신청 API
        // =====================================

        const result = await api.upload(
          "POST",
          "/sellers",
          fd,
          {
            skipAuthRedirect: true
          }
        );

        if (
          !result ||
          result.code !== "ok"
        ) {

          throw new Error(
            "입점 신청 응답 오류"
          );

        }

        // =====================================
        // 신청 성공
        // =====================================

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

    }
  );

})();
