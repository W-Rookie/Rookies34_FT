
/**
 * login.js - 판매자 로그인 (S-01)
 *
 * POST /api/auth/login
 * 요청: { login_id, password }
 * 응답: { code: "seller" | "user", token }
 *
 * 취약점 진단 실습용 (격리 환경 전용)
 *
 * [유지하는 필수 기능]
 * - 아이디 및 비밀번호 필수 입력
 * - 판매자 계정 로그인
 * - 구매자 계정 로그인 차단
 * - 로그인 토큰 저장
 * - 로그인 성공 후 페이지 이동
 * - 로그인 실패 메시지
 * - 중복 제출 방지
 *
 * [실습용 변경]
 * - HTML5 기본 폼 검증 비활성화
 * - 메시지는 textContent로 출력 (XSS 조치)
 *
 * 아이디 형식 및 비밀번호 복잡도 검사는
 * 기존 코드에도 적용되어 있지 않음
 */

(function () {
  "use strict";

  // =====================================
  // 1. 기본 설정
  // =====================================

  const $ = (id) => document.getElementById(id);

  const HOME_URL = "orders.jsp";

  const form = $("loginForm");
  const btn = $("loginBtn");
  const msg = $("loginMsg");

  const idInput = $("login_id");
  const passwordInput = $("password");

  let submitting = false;

  // 브라우저 기본 폼 검증 비활성화
  // 필수 입력 여부는 JavaScript에서 확인
  form.noValidate = true;

  // =====================================
  // 2. 기존 로그인 상태 확인
  // =====================================

  // 판매자로 로그인된 상태면 메인으로 이동
  if (
    api.getToken() &&
    api.getRole() === "seller"
  ) {
    location.replace(HOME_URL);
    return;
  }

  // =====================================
  // 3. 메시지 표시
  // =====================================

  function showMessage(text) {
    msg.textContent = text;
  }

  function clearMessage() {
    msg.innerHTML = "";
  }

  // =====================================
  // 4. 로그인 폼 제출
  // =====================================

  form.addEventListener(
    "submit",
    async function (e) {

      e.preventDefault();

      // 중복 요청 방지
      if (submitting) {
        return;
      }

      clearMessage();

      const loginId =
        idInput.value.trim();

      const password =
        passwordInput.value;

      // =====================================
      // 5. 필수 업무 검증
      // =====================================

      // 아이디 또는 비밀번호 빈칸 확인
      if (!loginId || !password) {

        showMessage(
          "아이디와 비밀번호를 입력해 주세요."
        );

        return;
      }

      // =====================================
      // 실습용: 추가 입력값 검증 없음
      // =====================================

      // 아이디 길이 검사 없음
      // 아이디 특수문자 검사 없음
      // 비밀번호 길이 검사 없음
      // 비밀번호 복잡도 검사 없음

      // =====================================
      // 6. 로그인 API 요청
      // =====================================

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

        // =====================================
        // 7. 판매자 로그인 성공
        // =====================================

        if (
          data &&
          data.code === "seller" &&
          data.token
        ) {

          // 로그인 세션 저장
          api.saveSession(
            data.token,
            data.code,
            loginId
          );

          // 로그인 후 주문 관리 화면 이동
          location.replace(HOME_URL);

          return;
        }

        // =====================================
        // 8. 구매자 계정 로그인 차단
        // =====================================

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

        // =====================================
        // 9. 로그인 실패
        // =====================================

        showMessage(
          "로그인에 실패했습니다."
        );

      } catch (err) {

        // 인증 실패 또는 서버 오류
        console.error(
          "판매자 로그인 오류:",
          err
        );

        showMessage(
          "아이디 또는 비밀번호가 올바르지 않거나, " +
          "입점 승인 대기 중인 계정입니다."
        );

      } finally {

        // 중복 요청 방지 상태 해제
        submitting = false;
        btn.disabled = false;

      }

    }
  );

})();
