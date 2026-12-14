# Wakuframe for .NET (ASP.NET Core Razor Class Library & Layout)

Razor Class Library (RCL) static web assets starter and shared Razor layout for **Wakuframe v0.2.0** on ASP.NET Core 8+.

> **Environment Note:** A `.NET` SDK / `dotnet build` runtime smoke test was **not** executed in this build environment. Verify RCL static asset serving and Razor compilation in your target `.NET` (`>= 8.0`) environment.

---

## 1. Bundle Static Web Assets into `wwwroot/wakuframe/`

Copy `dist/` from the Wakuframe repository into `integrations/dotnet/wwwroot/wakuframe/`:

```sh
# From repository root (bash/zsh)
mkdir -p integrations/dotnet/wwwroot/wakuframe
cp -r dist/* integrations/dotnet/wwwroot/wakuframe/
```

```powershell
# From repository root (PowerShell)
New-Item -ItemType Directory -Force -Path integrations\dotnet\wwwroot\wakuframe | Out-Null
Copy-Item -Recurse -Force dist\* integrations\dotnet\wwwroot\wakuframe\
```

Because [`Wakuframe.Starter.csproj`](Wakuframe.Starter.csproj) uses `Microsoft.NET.Sdk.Razor` with `<StaticWebAssetBasePath>_content/Wakuframe.Starter</StaticWebAssetBasePath>`, any ASP.NET Core host app referencing the project or NuGet package automatically serves Wakuframe assets under `/_content/Wakuframe.Starter/wakuframe/...` (when `app.UseStaticFiles()` or `app.MapStaticAssets()` is enabled).

---

## 2. Using `_WakuframeLayout.cshtml`

Reference `Wakuframe.Starter` from your Razor Pages or MVC project and select the layout in `_ViewStart.cshtml` (or per page):

```cshtml
@{
    Layout = "_WakuframeLayout";
}
```

Set page metadata in each Razor Page:

```cshtml
@page
@{
    ViewData["Title"] = "Operations";
    ViewData["ActiveNav"] = "dashboard";
    ViewData["WkTheme"] = "default"; // "default", "dark", or "mint"
}
```

### Blazor Enhanced Navigation / Static SSR Re-Init

If you enable Blazor Web App enhanced navigation (`blazor.web.js`), re-initialize Wakuframe after enhanced page loads:

```js
if (window.Blazor) {
  window.Blazor.addEventListener("enhancedload", function () {
    if (window.Wakuframe && typeof window.Wakuframe.init === "function") {
      window.Wakuframe.init(document);
    }
  });
}
```
