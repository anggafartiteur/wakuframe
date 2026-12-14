# Wakuframe Pre-Release Checklist (`v0.2.0`)

Complete every section below in order before publishing a Wakuframe release to package registries, CDNs, or GitHub Releases.

---

## 1. Name Availability & Legal / Brand Checks

Verify availability and clear conflicts before registering or announcing package names:

- [ ] **npm:** Confirm `wakuframe` package ownership/availability at `https://www.npmjs.com/package/wakuframe` (`npm view wakuframe`).
- [ ] **Packagist (PHP/Composer):** Confirm `wakuframe/wakuframe` (or chosen vendor namespace) at `https://packagist.org/packages/wakuframe/wakuframe`.
- [ ] **PyPI (Python):** Confirm `wakuframe` at `https://pypi.org/project/wakuframe/`.
- [ ] **RubyGems (Ruby):** Confirm `wakuframe` at `https://rubygems.org/gems/wakuframe`.
- [ ] **NuGet (.NET):** Confirm `Wakuframe.Starter` / `Wakuframe` at `https://www.nuget.org/packages/Wakuframe.Starter`.
- [ ] **Domain Name:** Verify primary project domain availability/ownership (e.g., `wakuframe.dev` / `wakuframe.com`) and configure DNS/HTTPS redirects.
- [ ] **DJKI Trademark Search (Indonesia):** Search `Wakuframe` in the Direktorat Jenderal Kekayaan Intelektual (DJKI) Pangkalan Data Kekayaan Intelektual (`https://pdki-indonesia.dgip.go.id/`, Nice Class 9 & Class 42 for software/UI kits) and document search date/result.

---

## 2. 2FA, Trusted Publishing & Token Hygiene

- [ ] **GitHub Organization / Repo:** Hardware-key or TOTP 2FA enabled for all maintainers with push/release permissions; branch protection enabled on `main`.
- [ ] **npm Trusted Publishing (OIDC):** Configure npm Trusted Publishers (GitHub Actions OIDC) or use a short-lived granular automation token stored only in GitHub Encrypted Secrets (`NPM_TOKEN`), never committed to git.
- [ ] **PyPI Trusted Publishing:** Configure PyPI OpenID Connect Trusted Publisher bound to the release workflow (no long-lived API tokens).
- [ ] **RubyGems / NuGet / Packagist:** Enable mandatory 2FA on all maintainer accounts; scope API keys to the single package with expiration dates.
- [ ] **Clean Repo Secret Scan:** Confirm no `.env`, `.npmrc` auth tokens, `.pypirc`, or private keys exist in git history or working tree (`git status --ignored`).

---

## 3. Version Consistency, Package Contents & License Checks

- [ ] **Single-Source Version Alignment:** Verify all manifests match the target release version (`0.2.0`):
  - `package.json` (`"version": "0.2.0"`)
  - `wakuframe.config.json` (`"version"` — ensure updated to `"0.2.0"` before running `node scripts/build.mjs` so `src/js/config.js` and `dist/` reflect `0.2.0`)
  - `composer.json` (if publishing to Packagist)
  - `integrations/python/pyproject.toml` (`version = "0.2.0"`) and `integrations/python/wakuframe_static/__init__.py` (`__version__ = "0.2.0"`)
  - `integrations/java-spring/pom.xml` (`<version>0.2.0</version>`)
  - `integrations/dotnet/Wakuframe.Starter.csproj` (`<Version>0.2.0</Version>`)
- [ ] **License & Attribution Files:**
  - Verify `LICENSE` (MIT) exists at repository root and matches `package.json` (`"license": "MIT"`).
  - Verify [`THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md) is up to date (zero runtime dependencies, clean-room origin, Playwright listed strictly as QA devDependency).
- [ ] **Clean `dist/` Build:**
  - Confirm `dist/` contains fresh `wakuframe.css`, `wakuframe.min.css`, `wakuframe-core.*`, `wakuframe.js`, `wakuframe.min.js`, `wakuframe.esm.js`, `wakuframe.d.ts`, `dist/components/*`, and `dist/themes/*`.
  - Confirm `npm` package excludes `qa/`, `node_modules/`, `.git/`, and debug logs (`debug.log`) via `"files"` allowlist or `.npmignore`.
- [ ] **Dry-Run Package Validations:**
  - Run `npm pack --dry-run` and inspect every file included in the tarball.
  - Run `composer validate --strict` (when `composer.json` is present).
  - For Python (`integrations/python/`): copy `dist/*` into `wakuframe_static/static/wakuframe/`, run `python -m build` and `twine check dist/*`.
- [ ] **Subresource Integrity (`sha384`) Hash Generation:**
  Generate and record SRI hashes for all CDN-distributed minified bundles (`dist/wakuframe.min.css`, `dist/wakuframe.min.js`, `dist/themes/*.min.css`):
  ```sh
  # bash / openssl
  for f in dist/wakuframe.min.css dist/wakuframe.min.js dist/themes/*.min.css; do
    printf "%s  sha384-%s\n" "$f" "$(openssl dgst -sha384 -binary "$f" | openssl base64 -A)"
  done
  ```
  ```powershell
  # PowerShell
  Get-ChildItem dist\wakuframe.min.css, dist\wakuframe.min.js, dist\themes\*.min.css | ForEach-Object {
    $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
    $sha = [System.Security.Cryptography.SHA384]::Create()
    $hash = [Convert]::ToBase64String($sha.ComputeHash($bytes))
    "$($_.Name)  sha384-$hash"
  }
  ```

---

## 4. Automated Build & QA Gate

Run the full build and headless Chromium QA suite after all version/documentation edits:

- [ ] Run `node scripts/build.mjs` and confirm exit code `0` and gzip size budgets pass.
- [ ] Run `node scripts/qa.mjs --render` and confirm **0 failures** across:
  - Token discipline (zero hard-coded colors outside `src/css/tokens-core.css` & `themes/*.css`)
  - Every core token referenced
  - WCAG AA contrast (`>= 4.5:1`) across `default`, `dark`, and `mint` themes
  - HTML/ARIA checks across all `pages/*.html` (zero inline `style="..."` or `<style>`)
  - JS IIFE / `file://` compatibility and mocked DOM lifecycle (`init`, `destroy`, `register`, `wk:*` events)
  - Playwright visual & touch QA across `320`, `375`, `414`, `768`, `1024`, `1440` viewports (`0` horizontal overflow, `>= 44x44px` touch targets)
- [ ] Smoke-test any Tier 2 starters in their native runtimes (Python, Rails, Go, Java, .NET, Elixir, Hugo/Jekyll) before promoting a starter from `Not verified` to `Verified`.

---

## 5. Tagging & Release Notes

- [ ] **Update `CHANGELOG.md`:** Confirm `## [0.2.0]` (date, `Added`, `Changed`, `Fixed`, `Security` sections) accurately reflects all shipped changes and link comparisons at bottom.
- [ ] **Clean Working Tree Commit:** Commit release prep changes (`git status` clean, no untracked `debug.log` or temporary files).
- [ ] **Signed Git Tag:** Create and push annotated/signed tag:
  ```sh
  git tag -s v0.2.0 -m "Release v0.2.0"
  git push origin main v0.2.0
  ```
- [ ] **Publish Packages:** Publish npm (`npm publish --provenance --access public`) and any enabled Tier 2 registry artifacts, then verify CDN availability (`jsdelivr` / `unpkg`) and `sha384` hashes.
- [ ] **GitHub Release:** Create GitHub Release for `v0.2.0` attaching release tarball + `SHA256SUMS` / `sha384` SRI snippets + changelog summary.
