<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="include/header.jsp" %>

<h2>출금</h2>

<!-- seller-ui-build: SELLER-CLEAN-20261221-R8 -->

<%-- 비밀번호 재인증 화면 (../js/reauth.js) --%>
<div id="reauthBox"></div>

<%-- 재인증 성공 전까지 숨김 --%>
<div id="reauthContent" hidden>

<%-- =====================================
     1. 출금 가능액 조회
     GET /api/seller/withdrawals (S-09)
===================================== --%>

<section class="panel">

  <h3>출금 가능액</h3>

  <!-- 출금 가능액 조회 결과 -->
  <p>
    출금 가능액:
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
     2. S-09 출금 내역 조회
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
        <th>출금 ID</th>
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


</div>

<%-- =====================================
     4. 실제 출금 내역 API 연동

     S-09 출금 내역 조회

     기존 S-08 출금 신청 UI 및 호출 제거
===================================== --%>

<script src="../js/reauth.js?v=reauth-2"></script>
<script src="resources/js/seller/withdraw.js?v=reauth-2"></script>

<%@ include file="include/footer.jsp" %>