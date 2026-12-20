<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="include/header.jsp" %>

<h2>정산 관리</h2>

<!-- seller-ui-build: SELLER-CLEAN-20261220-R7 -->

<%-- =====================================
     1. 정산 예정액 조회
     GET /api/seller/revenues (S-07)
===================================== --%>

<section class="panel">

  <h3>정산 예정액</h3>

  <!-- 정산 예정액 조회 결과 -->
  <p>
    정산 예정액:
    <strong id="availableAmount">-</strong>
  </p>

  <!-- 정산 처리 안내 -->
  <p>
    정산은 관리자가 정산 예정액을 확인한 후 확정합니다.
  </p>

  <!-- 정산 계좌 수정 이동 -->
  <p>
    정산 계좌 변경은
    <a href="settings.jsp">정보 수정</a>에서 할 수 있습니다.
  </p>

</section>


<%-- =====================================
     2. S-07 정산 내역 조회
     GET /api/seller/revenues?page=N

     - 전체 정산 내역 조회
     - 주문일 최신순 정렬
     - 페이지당 10건 출력
===================================== --%>

<h3>정산 내역</h3>

<div class="list-meta">

  <p>
    총 <strong id="totalCount">0</strong>건
    <small>주문일 최신순 · 페이지당 10건</small>
  </p>

</div>

<div class="table-scroll">

  <table class="list">

    <thead>
      <tr>
        <th>정산 ID</th>
        <th>주문일</th>
        <th>정산 금액</th>
        <th>정산 상태</th>
      </tr>
    </thead>

    <tbody id="withdrawTbody">
      <tr>
        <td colspan="4">조회 중...</td>
      </tr>
    </tbody>

  </table>

</div>


<%-- =====================================
     3. 페이지네이션
     withdraw.js에서 동적으로 생성

     - 페이지당 10건
     - 페이지 번호 최대 5개
     - 처음 / 이전 / 다음 / 마지막 이동
===================================== --%>

<div
  id="pager"
  class="pager"
  aria-label="정산 내역 페이지">
</div>


<%-- =====================================
     4. 실제 정산 관리 API 연동

     S-07 정산 예정액 및 정산 내역 조회
===================================== --%>

<script src="resources/js/seller/withdraw.js?v=20261220-R7"></script>

<%@ include file="include/footer.jsp" %>