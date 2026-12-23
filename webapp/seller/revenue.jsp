<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="include/header.jsp" %>

<h2>수익금 내역</h2>

<!-- seller-ui-build: SELLER-CLEAN-20261222-R9 -->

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

<div
  id="pager"
  class="pager"
  aria-label="수익금 내역 페이지">
</div>

<script src="resources/js/seller/revenue.js?v=xss-fix-1"></script>

<%@ include file="include/footer.jsp" %>