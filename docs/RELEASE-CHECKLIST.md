# Wakuframe Pre-Release Checklist (`v0.3.2`)

Complete every section below in order before publishing a Wakuframe release to package registries, CDNs, or GitHub Releases.

> **Current live install pointer policy:** Before `v0.3.2` is tagged and pushed on GitHub, all public download and CDN URLs (`releases/tag/v0.2.0` and `@v0.2.0`) point to the latest existing remote tag (`v0.2.0`). Only flip them to `@v0.3.2` after the tag exists on `origin`.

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

- [ ] **Single-Source Version Alignment:** Verify all manifests match the target release version (`0.3.2`):
  - `package.json` (`"version": "0.3.2"`)
  - `wakuframe.config.json` (`"version"` — updated to `"0.3.2"` before running `node scripts/build.mjs` so `src/js/config.js` and `dist/` reflect `0.3.2`)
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

- [ ] **Update `CHANGELOG.md`:** Confirm `## [0.3.2]` accurately reflects all shipped changes.
- [ ] **Clean Working Tree Commit:** Commit release prep changes (`git status` clean, no untracked `debug.log` or temporary files).
- [ ] **Tag & Push (only after explicit owner approval):** Run the commands below once `main` passes all checks.

## Post-Approval Commands for `v0.3.2`

Run these commands from a clean `main` checkout once the `v0.3.2` release changes are approved:

```powershell
# 1. Confirm you are on latest main
git checkout main
git pull --ff-only origin main

# 2. Create and push the annotated release tag
git tag -a v0.3.2 -m "Release v0.3.2"
git push origin v0.3.2

# 3. Package dist/ and generate SHA384 SRI hashes for release notes
Compress-Archive -Path dist\*, LICENSE, README.md, THIRD-PARTY-NOTICES.md, CHANGELOG.md -DestinationPath wakuframe-v0.3.2-dist.zip -Force
Get-ChildItem dist\wakuframe.min.css, dist\wakuframe.min.js, dist\themes\*.min.css | ForEach-Object {
  $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
  $sha = [System.Security.Cryptography.SHA384]::Create()
  $hash = [Convert]::ToBase64String($sha.ComputeHash($bytes))
  "$($_.Name)  sha384-$hash"
}

# 4. Create the GitHub Release with dist archive attached
gh release create v0.3.2 wakuframe-v0.3.2-dist.zip `
  --title "Wakuframe v0.3.2" `
  --notes-file CHANGELOG.md
```

### Install Snippets to Flip from `@v0.2.0` to `@v0.3.2` Once the Tag Exists

After `v0.3.2` is tagged and the GitHub Release is published, update these files from `v0.2.0` -> `v0.3.2` and rebuild the static site (`node scripts/site.mjs`):

1. `scripts/site.mjs`: update `const PUBLISHED_TAG = 'v0.2.0';` -> `'v0.3.2'` (automatically updates `index.html` and `id/index.html` GitHub Release links and jsDelivr CSS/JS snippets).
2. `README.md`: jsDelivr CSS/JS `@v0.2.0` URLs and GitHub Releases `@v0.2.0` links.
3. `site/content/docs/02-quick-start.md`: GitHub Releases `releases/tag/v0.2.0` links and jsDelivr `@v0.2.0` CSS/JS/theme URLs.
4. `site/content/docs/03-installation.md` & `docs/INSTALLATION.md`: Plain HTML Release link and jsDelivr `@v0.2.0` table/example URLs.
5. `integrations/cdn/README.md` & `integrations/plain-html/README.md`: pinned `@v0.2.0` CDN and Release download URLs.
6. Verify CDN URLs return HTTP `200`, run `node scripts/site.mjs` + `node scripts/qa-site.mjs --tier0`, commit, and merge via PR.
