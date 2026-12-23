
<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="include/header.jsp" %>

<h2 id="pageTitle">상품 등록</h2>

<!-- 상품 수정 시 기존 상품 조회 결과 및 안내 메시지 -->
<p id="modeNotice" class="msg"></p>

<!--
  상품 등록·수정 API 연동
  실습용: 브라우저 기본 유효성 검사 비활성화
-->
<form
  id="productForm"
  method="post"
  enctype="multipart/form-data"
  novalidate>

  <div>
    <label for="name">상품명</label>
    <input
      type="text"
      id="name"
      name="name">
  </div>

  <div>
    <label for="category_id">카테고리 ID</label>
    <input
      type="text"
      id="category_id"
      name="category_id">
  </div>

  <div>
    <label for="price">판매가(원)</label>
    <input
      type="text"
      id="price"
      name="price">
  </div>

  <div>
    <label for="discount_rate">할인율(%)</label>
    <input
      type="text"
      id="discount_rate"
      name="discount_rate">
  </div>

  <div>
    <label for="stock">재고</label>
    <input
      type="text"
      id="stock"
      name="stock">
  </div>

  <div>
    <label for="storage_type">포장타입</label>
    <select
      id="storage_type"
      name="storage_type">
      <option value="">선택</option>
      <option value="ROOM">상온</option>
      <option value="COLD">냉장</option>
      <option value="FROZEN">냉동</option>
    </select>
  </div>

  <div>
    <label for="origin">원산지</label>
    <input
      type="text"
      id="origin"
      name="origin">
  </div>

  <div>
    <label for="description">상품 설명</label>
    <textarea
      id="description"
      name="description"
      rows="8"></textarea>
  </div>

  <div>
    <label for="thumbnail">대표 이미지</label>
    <input
      type="file"
      id="thumbnail"
      name="thumbnail">

    <small>대표 이미지 파일 첨부</small>

    <!-- 상품 수정 시 기존 대표 이미지 미리보기 -->
    <div id="currentThumb"></div>
  </div>

  <div>
    <label for="detail_images">상세 이미지</label>
    <input
      type="file"
      id="detail_images"
      name="detail_images"
      multiple>

    <small>상세 이미지 파일 첨부</small>

    <!-- 상품 수정 시 기존 상세 이미지 미리보기 -->
    <div id="currentDetailImages"></div>
  </div>

  <button
    type="submit"
    id="submitBtn">
    등록
  </button>

</form>

<!-- 등록·수정 오류 안내 -->
<p id="formMsg" class="msg"></p>

<script src="resources/js/seller/productForm.js?v=xss-fix-1"></script>
<%@ include file="include/footer.jsp" %>
