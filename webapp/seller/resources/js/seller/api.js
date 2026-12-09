
/**
 * api.js - 판매자 페이지 공통 API 처리
 *
 * 인증: Authorization: Bearer {token}
 *
 * 일반 응답:
 * { code: "ok" | "no", ... }
 *
 * 로그인 응답:
 * { code: "seller" | "user", token }
 *
 * 취약점 진단 실습용
 *
 * [유지하는 필수 기능]
 * - 로그인 세션 저장 및 삭제
 * - JWT 토큰 전달
 * - API 요청 및 응답 처리
 * - JSON 및 multipart/form-data 전송
 * - 401 인증 만료 처리
 * - API 실패 응답 처리
 * - 로그아웃
 *
 * [변경 사항]
 * - 403 권한 오류에 대한 별도 분기 제거
 * - 일반 HTTP 오류 처리로 통합
 *
 * 입력값 형식 및 길이 검사는
 * 기존 api.js에도 적용되어 있지 않음
 */

const api = (function () {
  "use strict";

  // =====================================
  // 1. API 기본 설정
  // =====================================

  // JSP와 API가 동일한 Origin에서 제공되는 구성
  const API_ORIGIN = "";

  const BASE_URL = API_ORIGIN + "/api";

  // 로그인 페이지
  const LOGIN_URL = "login.jsp";

  // 세션 저장 키
  const TOKEN_KEY = "seller_token";
  const ROLE_KEY = "seller_role";
  const LOGIN_ID_KEY = "seller_login_id";

  // =====================================
  // 2. 로그인 정보 저장
  // =====================================

  function saveSession(token, role, loginId) {

    localStorage.setItem(
      TOKEN_KEY,
      token
    );

    localStorage.setItem(
      ROLE_KEY,
      role
    );

    localStorage.setItem(
      LOGIN_ID_KEY,
      loginId
    );

  }

  // =====================================
  // 3. 로그인 정보 삭제
  // =====================================

  function clearSession() {

    localStorage.removeItem(TOKEN_KEY);

    localStorage.removeItem(ROLE_KEY);

    localStorage.removeItem(LOGIN_ID_KEY);

  }

  // =====================================
  // 4. 로그인 정보 조회
  // =====================================

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getRole() {
    return localStorage.getItem(ROLE_KEY);
  }

  function getLoginId() {
    return localStorage.getItem(LOGIN_ID_KEY);
  }

  // =====================================
  // 5. 쿼리스트링 생성
  // =====================================

  function toQuery(params) {

    if (!params) {
      return "";
    }

    const qs = new URLSearchParams();

    Object.keys(params).forEach(function (key) {

      const value = params[key];

      // 비어 있는 선택 필드만 제외
      if (
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {

        qs.append(
          key,
          value
        );

      }

    });

    const query = qs.toString();

    return query ? "?" + query : "";

  }

  // =====================================
  // 6. 공통 API 요청
  // =====================================

  async function request(method, path, options) {

    options = options || {};

    const headers = {};

    // =====================================
    // 로그인 토큰 전달
    // =====================================

    const token = getToken();

    if (token) {

      headers["Authorization"] =
        "Bearer " + token;

    }

    // =====================================
    // 요청 본문 생성
    // =====================================

    let body;

    // 파일 업로드
    if (options.formData) {

      body = options.formData;

      // FormData의 Content-Type 및 boundary는
      // 브라우저가 자동 설정

    }

    // 일반 JSON 요청
    else if (options.body !== undefined) {

      headers["Content-Type"] =
        "application/json";

      body = JSON.stringify(
        options.body
      );

    }

    // =====================================
    // 실제 API 요청
    // =====================================

    const res = await fetch(
      BASE_URL + path + toQuery(options.query),
      {
        method: method,
        headers: headers,
        body: body
      }
    );

    // =====================================
    // 7. 인증 만료 처리
    // =====================================

    // 로그인 등 비인증 요청을 제외하고
    // 401 응답이면 세션 삭제 후 로그인 이동
    if (
      res.status === 401 &&
      !options.skipAuthRedirect
    ) {

      clearSession();

      alert(
        "로그인이 필요합니다."
      );

      location.replace(LOGIN_URL);

      throw new Error("UNAUTHORIZED");

    }

    // =====================================
    // 8. API 응답 처리
    // =====================================

    const responseText = await res.text();

    let data = null;

    try {

      data = responseText
        ? JSON.parse(responseText)
        : null;

    } catch (e) {

      // JSON 이외의 응답은 문자열로 유지
      data = responseText;

    }

    // =====================================
    // 9. API 실패 응답 처리
    // =====================================

    // 403에 대한 별도 예외 생성은 제거
    // 일반 HTTP 실패와 동일한 방식으로 처리
    if (
      !res.ok ||
      (data && data.code === "no")
    ) {

      const err = new Error(
        options.failMessage ||
        "요청을 처리하지 못했습니다."
      );

      err.status = res.status;

      err.data = data;

      throw err;

    }

    return data;

  }

  // =====================================
  // 10. 로그아웃
  // =====================================

  // 별도 로그아웃 API 없이
  // 로컬 로그인 정보 삭제 후 이동
  async function logout() {

    clearSession();

    location.replace(LOGIN_URL);

  }

  // =====================================
  // 11. 공통 API 메서드
  // =====================================

  return {

    LOGIN_URL: LOGIN_URL,

    // 세션 관리
    saveSession: saveSession,
    clearSession: clearSession,
    getToken: getToken,
    getRole: getRole,
    getLoginId: getLoginId,
    logout: logout,

    // GET
    get: function (path, query, opt) {

      return request(
        "GET",
        path,
        Object.assign(
          { query: query },
          opt
        )
      );

    },

    // POST
    post: function (path, body, opt) {

      return request(
        "POST",
        path,
        Object.assign(
          { body: body },
          opt
        )
      );

    },

    // PUT
    put: function (path, body, opt) {

      return request(
        "PUT",
        path,
        Object.assign(
          { body: body },
          opt
        )
      );

    },

    // PATCH
    patch: function (path, body, opt) {

      return request(
        "PATCH",
        path,
        Object.assign(
          { body: body },
          opt
        )
      );

    },

    // DELETE
    del: function (path, body, opt) {

      return request(
        "DELETE",
        path,
        Object.assign(
          { body: body },
          opt
        )
      );

    },

    // multipart/form-data
    upload: function (method, path, formData, opt) {

      return request(
        method,
        path,
        Object.assign(
          { formData: formData },
          opt
        )
      );

    }

  };

})();
