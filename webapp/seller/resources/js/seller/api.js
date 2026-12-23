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


    }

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

      data = responseText;

    }

    // =====================================
    // 9. API 실패 응답 처리
    // =====================================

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
