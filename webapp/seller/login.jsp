
<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!DOCTYPE html>
<html lang="ko">

<head>
  <meta charset="UTF-8">

  <title>판매자 로그인</title>

  <!-- 판매자 공통 CSS -->
  <link
    rel="stylesheet"
    href="resources/css/seller.css?v=20261125-R5">

  <%--
    비로그인 페이지

    header.jsp를 포함하지 않음
    로그인 페이지에서 인증 검사로 인한
    무한 리다이렉트가 발생하지 않도록 유지
  --%>

  <!-- 공통 API 연동 -->
  <script src="resources/js/seller/api.js?v=20261125-R5"></script>

</head>

<body>

  <main class="auth-box">

    <h1>판매자 센터 로그인</h1>

    <%--
      S-01 판매자 로그인

      POST /api/auth/login

      필수 입력은 login.js에서 확인
      추가 형식·길이 검사는 적용하지 않음
    --%>

    <form id="loginForm" novalidate>

      <!-- 아이디 -->
      <div>
        <label for="login_id">아이디</label>

        <input
          type="text"
          id="login_id"
          name="login_id"
          autocomplete="username"
          required>
      </div>

      <!-- 비밀번호 -->
      <div>
        <label for="password">비밀번호</label>

        <input
          type="password"
          id="password"
          name="password"
          autocomplete="current-password"
          required>
      </div>

      <!-- 로그인 버튼 -->
      <button
        type="submit"
        id="loginBtn">
        로그인
      </button>

    </form>

    <!-- 로그인 실패 및 안내 메시지 -->
    <p
      id="loginMsg"
      class="msg"
      role="status">
    </p>

    <!-- 판매자 입점 신청 페이지 -->
    <p>
      아직 입점하지 않으셨나요?
      <a href="signup.jsp">입점 신청</a>
    </p>

  </main>

  <!-- 실습용 로그인 JavaScript -->
  <script src="resources/js/seller/login.js?v=lab-login-1"></script>

</body>
</html>
