(function () {

  const $ = (id) => document.getElementById(id);

  const form = $("signupForm");
  const submitBtn = $("submitBtn");
  const msg = $("signupMsg");

  const idInput = $("login_id");
  const checkIdBtn = $("checkIdBtn");
  const checkIdMsg = $("checkIdMsg");

  let checkedId = null;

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
        const data = await api.get(
          "/auth/check-id",
          {
            login_id: loginId
          },
          {
            skipAuthRedirect: true
          }
        );

        if (idInput.value !== loginId) {
          return;
        }

        if (data && data.code === "ok") {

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

    if (!v("login_id")) {
      return "아이디를 입력해 주세요.";
    }

    if (
      checkedId === null ||
      checkedId !== $("login_id").value
    ) {
      return "아이디 중복 확인을 해 주세요.";
    }

    const password = $("password").value;

    if (!password.trim()) {
      return "비밀번호를 입력해 주세요.";
    }

    const passwordConfirm =
      $("password_confirm").value;

    if (!passwordConfirm.trim()) {
      return "비밀번호 확인을 입력해 주세요.";
    }

    if (password !== passwordConfirm) {
      return "비밀번호 확인이 일치하지 않습니다.";
    }

    if (!v("manager_name")) {
      return "담당자 이름을 입력해 주세요.";
    }

    if (!v("email")) {
      return "이메일을 입력해 주세요.";
    }

    if (!v("phone")) {
      return "연락처를 입력해 주세요.";
    }

    if (!v("business_name")) {
      return "상호명을 입력해 주세요.";
    }

    if (!v("business_reg_no")) {
      return "사업자등록번호를 입력해 주세요.";
    }

    const file =
      $("business_cert_file").files[0];

    if (!file) {
      return "사업자등록증 파일을 첨부해 주세요.";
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

    if (!$("agree_terms").checked) {
      return "판매자 이용약관에 동의해 주세요.";
    }

    return null;
  }

  form.addEventListener(
    "submit",
    async function (e) {

      e.preventDefault();

      msg.innerHTML = "";

      const error = validateRequired();

      if (error) {

        msg.innerHTML = error;
        msg.style.color = "#dc2626";

        return;
      }

      submitBtn.disabled = true;

      try {

        const fd = new FormData(form);

        fd.set(
          "login_id",
          $("login_id").value
        );

        // =====================================
        // 7. 사업자등록증 원본 파일
        // =====================================

        const file =
          $("business_cert_file").files[0];

        fd.set(
          "business_cert_file",
          file,
          file.name
        );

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
