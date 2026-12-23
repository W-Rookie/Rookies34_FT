(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const HOME_URL = "orders.jsp";

  const form = $("loginForm");
  const btn = $("loginBtn");
  const msg = $("loginMsg");

  const idInput = $("login_id");
  const passwordInput = $("password");

  let submitting = false;

  form.noValidate = true;

  if (
    api.getToken() &&
    api.getRole() === "seller"
  ) {
    location.replace(HOME_URL);
    return;
  }

  function showMessage(text) {
    msg.textContent = text;
  }

  function clearMessage() {
    msg.innerHTML = "";
  }

  form.addEventListener(
    "submit",
    async function (e) {

      e.preventDefault();

      if (submitting) {
        return;
      }

      clearMessage();

      const loginId =
        idInput.value.trim();

      const password =
        passwordInput.value;

      if (!loginId || !password) {

        showMessage(
          "아이디와 비밀번호를 입력해 주세요."
        );

        return;
      }

      submitting = true;
      btn.disabled = true;

      try {

        const data = await api.post(
          "/auth/login",
          {
            login_id: loginId,
            password: password
          },
          {
            skipAuthRedirect: true
          }
        );

        if (
          data &&
          data.code === "seller" &&
          data.token
        ) {

          api.saveSession(
            data.token,
            data.code,
            loginId
          );

          location.replace(HOME_URL);

          return;
        }

        if (
          data &&
          data.code === "user"
        ) {

          showMessage(
            "구매자 계정입니다. " +
            "판매자 계정으로 로그인해 주세요."
          );

          return;
        }

        showMessage(
          "로그인에 실패했습니다."
        );

      } catch (err) {

        console.error(
          "판매자 로그인 오류:",
          err
        );

        showMessage(
          "아이디 또는 비밀번호가 올바르지 않거나, " +
          "입점 승인 대기 중인 계정입니다."
        );

      } finally {

        submitting = false;
        btn.disabled = false;

      }

    }
  );

})();
