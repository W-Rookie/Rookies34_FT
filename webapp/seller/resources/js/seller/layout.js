(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    let current = location.pathname.split("/").pop();

    if (current === "productForm.jsp") {
      current = "products.jsp";
    }

    const nav = document.querySelector(
      ".seller-header nav"
    );

    if (nav) {
      const existingClaimLink = Array.from(
        nav.querySelectorAll("a")
      ).find(function (a) {
        return a.getAttribute("href") === "claims.jsp";
      });

      if (!existingClaimLink) {

        const claimLink = document.createElement("a");

        claimLink.href = "claims.jsp";
        claimLink.textContent = "취소·환불 관리";

        const orderLink = Array.from(
          nav.querySelectorAll("a")
        ).find(function (a) {
          return a.getAttribute("href") === "orders.jsp";
        });

        if (orderLink) {

          orderLink.insertAdjacentElement(
            "afterend",
            claimLink
          );

        } else {

          nav.appendChild(claimLink);

        }

      }

      nav.querySelectorAll("a").forEach(function (a) {

        a.classList.remove("active");

        if (a.getAttribute("href") === current) {
          a.classList.add("active");
        }

      });

    }

    const nameEl = document.getElementById("sellerName");

    if (nameEl) {

      const loginId = api.getLoginId() || "";

      nameEl.textContent = loginId + " 님";

    }

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {

      logoutBtn.addEventListener(
        "click",
        function () {

          if (confirm("로그아웃 하시겠습니까?")) {
            api.logout();
          }

        }
      );

    }

  });

})();
