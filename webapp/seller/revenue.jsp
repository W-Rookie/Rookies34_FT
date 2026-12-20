<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="include/header.jsp" %>

<h2>수익금 내역</h2>

<!-- seller-ui-build: SELLER-CLEAN-20261220-R7 -->

<%-- =====================================
     1. S-07 수익금 내역 검색 필터
===================================== --%>

<form id="filterForm" class="filter">

  <label>
    기간
    <input type="date" id="date_from">
    ~
    <input type="date" id="date_to">
  </label>

  <label>
    정산 상태
    <select id="status">
      <option value="">전체</option>
      <option value="PENDING">정산 대기</option>
      <option value="COMPLETED">정산 완료</option>
      <option value="CANCELED">정산 취소</option>
    </select>
  </label>

  <button type="submit">조회</button>

</form>


<%-- =====================================
     2. 수익금 조회 결과 요약
===================================== --%>

<div class="summary">

  <p>
    정산 예정액:
    <strong id="expectedSettlement">-</strong>원
  </p>

  <p>
    현재 페이지
    <strong id="totalCount">0</strong>건
  </p>

</div>


<%-- =====================================
     3. 수익금 내역 테이블
     전체 데이터 주문일 최신순 정렬
===================================== --%>

<div class="table-scroll">

  <table class="list">

    <thead>
      <tr>
        <th>주문일</th>
        <th>주문상품 ID</th>
        <th>주문금액</th>
        <th>수수료</th>
        <th>정산액</th>
        <th>정산 상태</th>
      </tr>
    </thead>

    <tbody id="revenueTbody">
      <tr>
        <td colspan="6">조회 중...</td>
      </tr>
    </tbody>

  </table>

</div>


<%-- =====================================
     4. 수익금 내역 페이지 이동

     전체 내역을 주문일 최신순으로 정렬 후
     페이지당 10건씩 표시

     revenue.js에서 동적으로 생성
===================================== --%>

<div
  id="pager"
  class="pager"
  aria-label="수익금 내역 페이지">
</div>


<%-- =====================================
     5. 정산 관리 페이지 이동
===================================== --%>

<p>
  <a href="withdraw.jsp">
    정산 내역 확인하기 →
  </a>
</p>


<%-- =====================================
     6. 실제 수익금 API 연동

     GET /api/seller/revenues (S-07)

     - 정산 예정액 조회
     - 정산 상태 조회
     - 주문일 최신순 정렬
     - 페이지 번호 최대 5개
===================================== --%>

<script src="resources/js/seller/revenue.js?v=20261220-R7"></script>

<%@ include file="include/footer.jsp" %>