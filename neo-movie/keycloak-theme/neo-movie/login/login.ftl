<#-- Custom Login Template -->
<!DOCTYPE html>
<html lang="${locale.currentLanguageTag}">
<head>
  <meta charset="utf-8" />
  <title>${msg("loginTitle",realm.name)!"Connexion"}</title>
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <link rel="icon" href="${url.resourcesPath}/img/favicon.ico" />
  <link rel="stylesheet" href="${url.resourcesPath}/css/login.css" />
</head>
<body>
  <div class="main-wrapper">
    <div class="brand">
      <div class="brand-logo">NM</div>
      <h1>Neo Movie</h1>
    </div>

    <#if message?has_content && message.type=='error'>
      <div class="message-error" aria-live="polite">${kcSanitize(message.summary)!}</div>
    </#if>

    <#-- Login Form -->
    <form id="kc-form-login" action="${url.loginAction}" method="post">
      <div class="field">
        <label for="username">${msg("usernameOrEmail")}</label>
        <input tabindex="1" id="username" name="username" type="text" autofocus autocomplete="username" value="${(login.username!'')?html}" />
      </div>
      <div class="field">
        <label for="password">${msg("password")}</label>
        <input tabindex="2" id="password" name="password" type="password" autocomplete="current-password" />
      </div>

      <div class="meta">
        <#if realm.rememberMe>
          <label class="remember">
            <input type="checkbox" name="rememberMe" value="on" <#if login.rememberMe?? && login.rememberMe>checked</#if>>
            <span>Se souvenir de moi</span>
          </label>
        </#if>
        <#if realm.resetPasswordAllowed>
          <a href="${url.loginResetCredentialsUrl}">${msg("doForgotPassword")}</a>
        </#if>
      </div>

      <div class="actions">
        <button class="primary" name="login" id="kc-login" type="submit">${msg("doLogIn")}</button>
      </div>
    </form>

    <#if realm.registrationAllowed && !registrationDisabled??>
      <div class="separator">${msg("or")}</div>
      <form action="${url.registrationUrl}">
        <button class="primary" type="submit">${msg("doRegister")}</button>
      </form>
    </#if>

    <div class="footer">&copy; ${.now?string("yyyy")} Neo Movie • Auth via Keycloak</div>
  </div>
</body>
</html>
