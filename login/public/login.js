(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const adminRoleBtn = document.getElementById("adminRoleBtn");
    const teacherRoleBtn = document.getElementById("teacherRoleBtn");
    const roleInput = document.getElementById("role");
    const activeRoleHint = document.getElementById("activeRoleHint");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const togglePasswordBtn = document.getElementById("togglePasswordBtn");
    const eyeShowIcon = document.getElementById("eyeShowIcon");
    const eyeHideIcon = document.getElementById("eyeHideIcon");
    const loginForm = document.getElementById("loginForm");
    const clientErrorBanner = document.getElementById("clientErrorBanner");

    /**
     * Switches the active login role between "admin" and "teacher",
     * updating button states, the hidden role field, and username placeholder.
     */
    function selectRole(selectedRole) {
      const normalizedRole = selectedRole === "teacher" ? "teacher" : "admin";
      const isAdmin = normalizedRole === "admin";

      // Update hidden form input submitted to Express POST /login
      roleInput.value = normalizedRole;

      // Update visual active class and accessibility attributes on role buttons
      adminRoleBtn.classList.toggle("is-active", isAdmin);
      adminRoleBtn.setAttribute("aria-pressed", isAdmin ? "true" : "false");

      teacherRoleBtn.classList.toggle("is-active", !isAdmin);
      teacherRoleBtn.setAttribute("aria-pressed", !isAdmin ? "true" : "false");

      // Update role helper text and username placeholder for clarity
      if (activeRoleHint) {
        activeRoleHint.innerHTML =
          "Signing in as <strong>" + (isAdmin ? "Admin" : "Teacher") + "</strong>";
      }

      if (usernameInput) {
        usernameInput.placeholder = isAdmin
          ? "Enter admin username"
          : "Enter teacher username";
      }
    }

    if (adminRoleBtn && teacherRoleBtn && roleInput) {
      // Ensure default role matches initial hidden input value ("admin" by default)
      selectRole(roleInput.value || "admin");

      adminRoleBtn.addEventListener("click", function () {
        selectRole("admin");
      });

      teacherRoleBtn.addEventListener("click", function () {
        selectRole("teacher");
      });
    }

    /**
     * Toggles password field visibility between masked ("password") and visible ("text").
     */
    if (togglePasswordBtn && passwordInput) {
      togglePasswordBtn.addEventListener("click", function () {
        const isCurrentlyHidden = passwordInput.type === "password";
        passwordInput.type = isCurrentlyHidden ? "text" : "password";

        togglePasswordBtn.setAttribute(
          "aria-label",
          isCurrentlyHidden ? "Hide password" : "Show password"
        );
        togglePasswordBtn.setAttribute(
          "aria-pressed",
          isCurrentlyHidden ? "true" : "false"
        );

        if (eyeShowIcon && eyeHideIcon) {
          eyeShowIcon.hidden = isCurrentlyHidden;
          eyeHideIcon.hidden = !isCurrentlyHidden;
        }
      });
    }

    /**
     * Performs basic required-field check before allowing native POST /login submission.
     */
    if (loginForm) {
      loginForm.addEventListener("submit", function (event) {
        const usernameVal = usernameInput ? usernameInput.value.trim() : "";
        const passwordVal = passwordInput ? passwordInput.value : "";

        if (!usernameVal || !passwordVal) {
          event.preventDefault();
          if (clientErrorBanner) {
            clientErrorBanner.textContent = "Please enter both username and password.";
            clientErrorBanner.hidden = false;
          }
          if (!usernameVal && usernameInput) {
            usernameInput.focus();
          } else if (passwordInput) {
            passwordInput.focus();
          }
          return;
        }

        if (clientErrorBanner) {
          clientErrorBanner.hidden = true;
          clientErrorBanner.textContent = "";
        }
      });
    }
  });
})();
