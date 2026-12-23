const guard = (function () {
  "use strict";

  // =====================================
  // 1. 로그인 페이지 이동
  // =====================================

  function kickOut(message) {

   
    api.clearSession();

  
    if (message) {
      alert(message);
    }

    
    location.replace(api.LOGIN_URL);
  }

  // =====================================
  // 2. 로그인 토큰 존재 확인
  // =====================================

  const token = api.getToken();

  if (!token) {

    kickOut(null);

    return {};
  }

  // =====================================
  // 3. 판매자 계정 여부 확인
  // =====================================

  if (api.getRole() !== "seller") {

    kickOut(
      "판매자 계정만 접근할 수 있습니다."
    );

    return {};
  }

  return {
    loginId: api.getLoginId()
  };

})();
