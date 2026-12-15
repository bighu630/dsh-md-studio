# dsh-md-studio v1.3.18 — DSH 0.2.2-rc.5 / 0.3.0+ Compatibility Verification

**Date**: 2026-12-15  
**Plugin Version**: 1.3.18  
**DSH Kernels Verified**: `0.2.2-rc.5`, `0.3.0-rc.2`  
**Declared Support**: `>=0.2.2-rc.5`

## Version Range Policy

本插件只声明**实际验证过的内核下限**：`0.2.2-rc.5`，并已放开 `0.3.0+` 兼容范围。

- ✅ 声明最低版本 = 实测验证版本（`0.2.2-rc.5`），并在 `0.3.0-rc.2` 完成全部 API 核查与 React 19 回归测试
- ❌ 不再声称支持 `0.2.0-rc.2` / `0.2.2-rc.3` / `0.2.2-rc.4` —— 这些版本从未验证，此前的下限声明夸大了兼容范围
- 更低的内核版本属于「未验证」，不承诺可用；如在这些版本上遇到问题，欢迎提 issue

## Version Range Validation

✅ **DSH 0.2.2-rc.5 and DSH 0.3.0-rc.2 (0.3.0+) are verified**

- Minimum: 0.2.2-rc.5
- Verified: 0.2.2-rc.5, 0.3.0-rc.2
- Upper bound: none (`>=0.2.2-rc.5`, supports 0.3.0+)

## Test Suite Results

**Environment**: DSH 0.2.2-rc.5, desktop profile, Windows

All test scenarios passed:

### Rendering Tests
- ✅ Mermaid diagram rendering (40 diagrams)
- ✅ SVG widget creation (5 widgets)
- ✅ Document preview (9 documents)
- ✅ Syntax auto-repair (4 repaired)
- ✅ HTML sanitization
- ✅ Invalid diagram isolation

### Chat Integration Tests
- ✅ Chat mermaid rendering
- ✅ Chat streaming stability
- ✅ Chat no-double-render
- ✅ Chat bare-svg widget
- ✅ Plain code untouched
- ✅ Chat theme rebuild
- ✅ Chat disposal

### UI Features
- ✅ Source toggle
- ✅ Fullscreen mode
- ✅ SVG download
- ✅ Dark theme rerender
- ✅ File switching
- ✅ Plugin disposal

### Documentation Rendering
- ✅ Doc mds-diagram widget
- ✅ Doc bare-svg widget

### v1.3.13+ Additions (re-verified on DSH 0.2.2-rc.5, 2026-11-21)
- ✅ SVG text contrast guard: 5 fixtures (group inheritance / no fill / white-on-pastel / white-on-dark kept / canvas text) all ≥4.5:1
- ✅ Runtime route security: same-origin 200, cross-site 403, path traversal 404, non-GET/HEAD 405, HEAD without body
- ✅ Diagram contrast checker `check-svg-contrast.mjs` self-test (bad fixtures rejected, palette fixtures accepted)

## Real GUI Validation (session-3822c978)

**Test Date**: 2026-11-19  
**DSH Version**: 0.2.2-rc.5

### SVG Architecture Diagrams
- ✅ DSH-AIOS dual-loop architecture (1120×800)
- ✅ Complete rendering with title, legend, controls
- ✅ Height auto-adapt without truncation
- ✅ Light/dark theme support

### Math Formula Rendering
- ✅ Inline formulas: $E=mc^2$, $a^2+b^2=c^2$
- ✅ Block formulas: quadratic formula, matrices, Maxwell equations
- ✅ Special delimiters: `\(...\)` and `\[...\]`
- ✅ False-positive prevention: $5, $10, $HOME not rendered as formulas

### Mermaid Diagrams
- ✅ Flowcharts, sequence diagrams
- ✅ Syntax auto-repair
- ✅ Widget controls (fit width, fullscreen, download)

## Breaking Changes Check

### DSH 0.2.2-rc.5 → 0.3.0-rc.2 (v0.3.0+) Audit

- **React 19 client runtime (`v0.2.3-alpha.2/react-19-client-runtime`)**: ✅ Compatible (`peerDependencies.react: "^18.2.0 || ^19"`, `external: ["react"]`, no removed React 18 APIs; browser regression suite upgraded to and verified on React 19.3.1).
- **`useTheme` standard prop (`v0.2.3-alpha.2/theme-standard-prop`)**: ✅ Adapted (`MarkdownBody` consumes `useTheme(s => s?.active?.colorScheme === 'dark')` when provided and falls back to DOM theme attributes on 0.2.x; chat watcher subscribes to optional `ctx.on('theme/change')` / `ctx.get('theme')` with color-scheme deduplication).
- **File preview slot (`sidebar.right.tab.document`, key `@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown`)**: ✅ Verified via live Cordis Inspect (`content`, `resourceAddress`, `useResource`, `api/file`, `dsh-resource://file/session/...` unchanged).
- **Host services (`webServer`, `systemPrompt`, `skills`)**: ✅ Verified via live Cordis Inspect (`ctx.webServer.register`, `ctx.systemPrompt.section` with stable name, `ctx.skills.registerProvider` with `BUNDLED_SKILL_RANK = 600` unchanged).
- **Chat message DOM structure & `--dsw-alias-*` theme tokens**: ✅ Verified (`CodeBlock` renders `<pre><code>`, all 8 `--dsw-alias-*` tokens remain in the live theme token registry).
- **DOM roots for Factory / HOC / List slots**: ✅ Unaffected (plugin CSS and watchers only use `:scope >` / `>` inside self-owned cards and `pre > code`).

## Plugin Manager Status

```json
{
  "entryId": "include:md-studio",
  "moduleName": "dsh-md-studio",
  "enabled": true,
  "fiberPhase": "active"
}
```

## Conclusion

✅ **dsh-md-studio v1.3.18 is compatible with DSH 0.2.2-rc.5 and DSH 0.3.0+ (verified on 0.3.0-rc.2)**

All features work as expected:
- File preview rendering
- Chat-side rendering
- Mermaid diagrams
- Hand-drawn SVG (mds-diagram)
- KaTeX math formulas
- GFM tables, syntax highlighting

No code changes required for rc.5 support.

## Upgrade Path

Users on DSH 0.2.2-rc.5 can safely install or upgrade to dsh-md-studio v1.3.14:

```bash
# Install
npm install -g dsh-md-studio@1.3.14

# Or via DSH plugin manager
dsh plugin add dsh-md-studio
```

After installation, **restart DSH completely** (not just refresh) to activate the plugin.

## Version Support Matrix

| DSH Version | dsh-md-studio 1.3.18 | Notes |
|-------------|----------------------|-------|
| 0.2.0-rc.2  | ❌ Not advertised | Never verified — previous lower bound claimed unverified support |
| 0.2.0-rc.3  | ❌ Not advertised | Never verified |
| 0.2.1       | ❌ Not advertised | Never verified |
| 0.2.2-rc.3  | ❌ Not advertised | Development reference only, not a verified baseline |
| 0.2.2-rc.4  | ❌ Not advertised | Never verified |
| 0.2.2-rc.5  | ✅ Verified | Declared minimum, re-tested 2026-11-21 on v1.3.14 |
| 0.3.0-rc.2  | ✅ Verified | Verified 2026-12-15 on React 19.3.1 + live DSH 0.3.0-rc.2 API audit |
| 0.3.0+      | ✅ Supported | Covered by `engines.dsh: ">=0.2.2-rc.5"` |

---

**Next Review**: Re-validate if a future DSH release changes `sidebar.right.tab.document`, `ctx.skills.registerProvider`, or `ctx.webServer.register`.
