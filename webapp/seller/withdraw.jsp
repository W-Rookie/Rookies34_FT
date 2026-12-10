<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="include/header.jsp" %>

<h2>출금</h2>

<!-- seller-ui-build: SELLER-CLEAN-20261210-R6 -->

<%-- =====================================
     1. S-08 출금 신청
     POST /api/seller/withdrawals
===================================== --%>

<section class="panel">

  <h3>출금 신청</h3>

  <!-- 출금 가능액 조회 결과 -->
  <p>
    출금 가능액:
    <strong id="availableAmount">-</strong>
  </p>

  <!-- 출금 금액 입력 폼 -->
  <form id="withdrawForm" novalidate>

    <label for="amount">출금 금액(원)</label>

    <input
      type="text"
      id="amount"
      name="amount"
      placeholder="출금 금액 입력"
      required>

    <button
      type="submit"
      id="withdrawBtn">
      출금 신청
    </button>

  </form>

  <!-- 정산 계좌 수정 이동 -->
  <p>
    정산 계좌 변경은
    <a href="settings.jsp">정보 수정</a>에서 할 수 있습니다.
  </p>

</section>


<%-- =====================================
     2. S-09 출금 내역
     GET /api/seller/withdrawals?page=N

     - 전체 출금 내역 조회
     - 신청일 최신순 정렬
     - 페이지당 10건 출력
===================================== --%>

<h3>출금 내역</h3>

<div class="list-meta">

  <p>
    총 <strong id="totalCount">0</strong>건
    <small>신청일 최신순 · 페이지당 10건</small>
  </p>

</div>

<div class="table-scroll">

  <table class="list">

    <thead>
      <tr>
        <th>신청 ID</th>
        <th>신청일</th>
        <th>금액</th>
        <th>처리 상태</th>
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
  aria-label="출금 내역 페이지">
</div>


<%-- =====================================
     4. 실제 출금 관리 API 연동

     S-08 출금 신청
     S-09 출금 내역 조회
===================================== --%>

<script src="resources/js/seller/withdraw.js?v=lab-withdraw-minimal-3"></script>

<%@ include file="include/footer.jsp" %>