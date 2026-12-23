
<%@ page pageEncoding="UTF-8" %>

<!DOCTYPE html>
<html lang="ko">

<head>
  <meta charset="UTF-8">

  <title>판매자 센터</title>

  <link
    rel="stylesheet"
    href="resources/css/seller.css?v=20261125-R5">

  <script src="resources/js/seller/api.js?v=lab-api-1"></script>

  <%--
  <script src="resources/js/seller/guard.js?v=20261125-R5"></script>
  --%>

  <script src="resources/js/seller/layout.js?v=xss-fix-1"></script>

</head>

<body>

<header class="seller-header">

  <h1>
    <a href="orders.jsp">판매자 센터</a>
  </h1>

  <nav>

    <a href="products.jsp">
      상품 관리
    </a>

    <a href="orders.jsp">
      주문 관리
    </a>

    <%--
      취소·환불 관리 메뉴는 layout.js에서
      주문 관리 메뉴 다음에 자동으로 추가됨
    --%>

    <a href="inquiries.jsp">
      상품 문의
    </a>

    <a href="revenue.jsp">
      수익금 내역
    </a>

    <a href="settings.jsp">
      정보 수정
    </a>

  </nav>

  <div>

    <span id="sellerName"></span>

    <button
      type="button"
      id="logoutBtn">
      로그아웃
    </button>

  </div>

</header>

<main>
