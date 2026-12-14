# Wakuframe for Java & Spring Boot (Thymeleaf + WebJar-style Resources)

Integration starter for **Wakuframe v0.2.0** in Spring Boot 3.x with Thymeleaf templates and static resource / WebJar-style packaging.

> **Environment Note:** A Java / Maven / Spring Boot runtime smoke test was **not** executed in this build environment. Verify `mvn package` and Thymeleaf rendering in your target JDK (`>= 17`) environment.

---

## 1. Static Resource Packaging Options

Spring Boot automatically serves static files from `classpath:/static/` and WebJar resources from `classpath:/META-INF/resources/webjars/`.

### Option A: Spring Boot `static/wakuframe/` (Simplest)

Copy `dist/` into `src/main/resources/static/wakuframe/`:

```sh
# From repository root (bash/zsh)
mkdir -p integrations/java-spring/src/main/resources/static/wakuframe
cp -r dist/* integrations/java-spring/src/main/resources/static/wakuframe/
```

```powershell
# From repository root (PowerShell)
New-Item -ItemType Directory -Force -Path integrations\java-spring\src\main\resources\static\wakuframe | Out-Null
Copy-Item -Recurse -Force dist\* integrations\java-spring\src\main\resources\static\wakuframe\
```

Assets are served at `/wakuframe/wakuframe.min.css`, `/wakuframe/themes/dark.min.css`, and `/wakuframe/wakuframe.min.js`.

### Option B: WebJar-Style `META-INF/resources` Artifact

To distribute Wakuframe as a reusable Maven JAR dependency, place `dist/*` under:

```text
src/main/resources/META-INF/resources/webjars/wakuframe/0.2.0/
```

Spring Boot resolves `/webjars/wakuframe/0.2.0/wakuframe.min.css` automatically via `WebMvcAutoConfiguration`.

---

## 2. Thymeleaf Layout Usage

[`src/main/resources/templates/layout.html`](src/main/resources/templates/layout.html) defines a reusable `layout` fragment (`th:fragment="layout(pageTitle, activeNav, wkTheme, content)"`):

```html
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org"
      th:replace="~{layout :: layout('Operations', 'dashboard', 'default', ~{::mainSection})}">
<body>
  <div th:fragment="mainSection">
    <div class="wk-page-header">
      <div class="wk-page-header-main">
        <h1 class="wk-page-title">Operations</h1>
        <p class="wk-page-subtitle">Rendered with Spring Boot &amp; Thymeleaf.</p>
      </div>
    </div>
  </div>
</body>
</html>
```
