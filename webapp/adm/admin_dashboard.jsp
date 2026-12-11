<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>관리자 대시보드</title>

    <link rel="stylesheet" href="css/admin_dashboard.css">
    <script src="js/admin_dashboard.js" defer></script>
</head>
<body class="admin-dashboard">
    <div class="admin-layout">
        <nav id="admin-menu" aria-label="관리 메뉴">
            <ul>
                <li><button type="button" data-menu="users">회원정보 관리</button></li>
                <li><button type="button" data-menu="sellers">판매자 입점 승인</button></li>
                <li><button type="button" data-menu="catalog">카테고리·기획전 관리</button></li>
                <li><button type="button" data-menu="products">판매자 상품 검증·승인</button></li>
                <li><button type="button" data-menu="orders">주문·배송 현황</button></li>
                <li><button type="button" data-menu="settlements">판매자 정산·수수료 관리</button></li>
                <li><button type="button" data-menu="coupons">쿠폰 발급</button></li>
                <li><button type="button" data-menu="inquiries">1:1 문의 답변</button></li>
                <li><button type="button" data-menu="posts">공지사항·FAQ 작성</button></li>

                <li class="admin-logout-item">
                    <button type="button"
                            id="logout-button"
                            class="admin-logout"
                            data-login-url="admin_login.jsp">
                        로그아웃
                    </button>
                </li>
            </ul>
        </nav>

        <div class="admin-content">
            <header class="admin-header">
                <h1>관리자 대시보드</h1>
            </header>

            <main class="admin-main">
                <h2 id="section-title">관리 메뉴</h2>

                <p id="section-path" class="admin-section-path" aria-live="polite"></p>

                <section id="admin-action-overview" class="admin-action-overview" aria-labelledby="active-action-title">
                    <span id="active-action-badge" class="admin-crud-badge"></span>
                    <div class="admin-action-overview__body">
                        <h3 id="active-action-title">작업을 선택해 주세요</h3>
                        <p id="active-action-description"></p>
                        <div id="component-capabilities" class="admin-component-capabilities" aria-label="사용 가능한 작업"></div>
                    </div>
                    <button id="back-to-list-button" type="button" class="admin-back-to-list" hidden>
                        목록으로 돌아가기
                    </button>
                </section>

                <label for="action-select">작업</label>
                <select id="action-select"></select>

                <div id="inline-form-host">
                    <div id="admin-form-panel">
                        <form id="admin-form" method="post">
                            <div id="form-fields"></div>
                            <button id="send-button" type="submit" disabled>조회하기</button>
                        </form>

                        <p id="admin-message" role="status" aria-live="polite"></p>
                    </div>
                </div>

                <dialog id="admin-action-dialog" class="admin-action-dialog" aria-labelledby="dialog-action-title">
                    <div class="admin-action-dialog__surface">
                        <header class="admin-action-dialog__header">
                            <div>
                                <h3 id="dialog-action-title">관리 작업</h3>
                                <p id="dialog-action-description"></p>
                            </div>
                            <button id="dialog-close-button" type="button" class="admin-dialog-close" aria-label="작업 창 닫기">×</button>
                        </header>
                        <div id="dialog-form-host"></div>
                    </div>
                </dialog>

                <section id="admin-list-results" hidden></section>
            </main>
        </div>
    </div>
</body>
</html>
