# 上游基线与维护约定（UPSTREAM）

本文件记录 ZZZLibraryUI（`zenless-ui` 的 ZZZBlog 本地维护分支）基于哪个上游版本、相对上游改了什么、如何同步上游，以及哪些约定不能破坏。

## 基线

| 项 | 值 |
| --- | --- |
| 上游仓库 | <https://github.com/ChrisChan13/zenless-ui>（远端名 `upstream`） |
| 本仓库（fork） | <https://github.com/YangZiyueZY/ZZZLibraryUI>（远端名 `origin`） |
| 基线版本 | `1.0.7` |
| 基线提交 | `4066875`（2025-07-16，`style: 修改首页`） |
| 许可证 | MIT；保留上游 `LICENSE` 与版权声明（Copyright (c) 2024 ChrisChan） |
| 本分支版本 | `1.0.8-zzz.1` |
| 包名 | `zenless-ui`（保持不变） |

本仓库不向上游提交 PR，也不发布到 npm。Blog 通过仓库内 tarball 依赖本分支（见「发布 / 打包给 Blog」）。

## 已分叉改动清单

### 构建与打包

- `package.json`：`version` → `1.0.8-zzz.1`；`files` 增加 `types`；增加 `types` 字段与 `exports['.'].types`；新增 `exports['./theme-blog.css']`；保留 `exports['./*']`。
- `package.json`：新增 `peerDependencies.vue >=3.4`；移除 `dependencies.throttle-debounce`（`src/utils/resize-event.js` 内置 `debounce`）。
- 新增 `pnpm-workspace.yaml`（`allowBuilds.esbuild`），让 `pnpm install --frozen-lockfile` 可复现。
- 新增脚本：`test:ssr`、`test:types`、`check:theme`、`prepack`；`build` 追加 `node scripts/copy-theme.mjs`。
- 新增 `scripts/copy-theme.mjs`（`packages/theme/preset-blog.css` → `dist/theme-blog.css`）、`scripts/ssr-smoke.mjs`、`scripts/theme-check.mjs`。
- 新增 `tsconfig.types.json`、`types/index.d.ts`、`type-tests/index.ts`。
- 构建产物：`dist/index.js`、`dist/index.css`、`dist/index.js.map`、`dist/theme-blog.css`（`dist/` 已 gitignore）。

### 主题

- 新增 `packages/theme/tokens.css`：58 个 `--z-*` 默认 token，默认值等于上游 1.0.7 构建产物中的实际生效值；`packages/index.css` 首先引入它。
- 新增 `packages/theme/preset-blog.css`：36 个 `:root` 下的 `--z-*` 覆盖（Blog 主题）；构建后复制为 `dist/theme-blog.css`，通过 `zenless-ui/theme-blog.css` 导出。
- 组件 SCSS/CSS 中的硬编码色值、圆角、动效、进度条/滑块/表单/tooltip/message 颜色等改为 `var(--z-*, 原值)` 回落，不改变默认视觉。
- 新增焦点环 token（`--z-focus-ring-color` / `-width` / `-offset`）与 `--z-skew-angle`；新增 `packages/theme/focus.css`（由 `packages/index.css` 末尾引入），为 `.z-button` / `.z-link` / `.z-dropdown-item` / `.z-input__inner` / `.z-textarea__inner` 与 radio / switch 的可见 label 提供 `:focus-visible` 焦点环。选择器用 `:where()` 控制权重，站点后置覆盖仍然生效。
- `packages/theme/icon.css` 去重：25 个图标名与码位保持上游实际生效值不变。

### SSR 与运行时

- 移除模块顶层的 `requestAnimationFrame` 调用；`src/utils/animate-sync.js` 改为导出 `startAnimationSync` / `stopAnimationSync`，在客户端 `install` 时启动，页面隐藏时暂停、恢复可见后继续，并对 `document` / `window` 做存在性保护。
- `packages/index.js`：每次 `app.use` 用 `createZenlessContext` 创建独立上下文，不再共享并污染全局单例；`install` 末尾调用 `startAnimationSync()`。
- `ZScrollbar`：`scrollbarWidth` 与尺寸测量移入 `onMounted` / `nextTick`；滚动与拖拽计算加空值保护；`Bar` 卸载时清理 `document` 监听。
- `ZBacktop`、`ZSlider`：滚动 / 拖拽监听的添加、移除与卸载清理修复。
- `ZTable`：不再在 setup 顶层调用 `slots.default()`，改为在渲染时按需缓存并在 `onBeforeUpdate` 失效；无列时安全渲染。
- `ZTabPanel`、`ZTabs`、`ZMenuItem` 等：对 `tabs` / `slots.default` / `instance.parent` 加空值保护。
- `textarea-height`、`scrollbar-width`、`resize-event`：无 `document` / `ResizeObserver` 时安全返回。
- `ZMessage` / `useMessage`：增加 DOM 守卫、定时器清理、动画结束回退；`useMessage()` 在无 DOM 时为空操作。
- `generateId` 改为进程内递增，避免随机 ID 碰撞。
- 以上改动使 Blog 不再需要 `pnpm patch`（`patches/zenless-ui@1.0.7.patch` 可删除）。

### 类型

- `types/index.d.ts`：覆盖 40 个组件、默认插件、`locale`、`useZenless`、可调用的 `useMessage`（含 `success` / `warning` / `error`）、`MessageOptions` 等，并通过 `declare module 'vue'` 注册 `GlobalComponents`。
- `type-tests/index.ts`：类型测试用例；`pnpm test:types` 运行 `tsc --noEmit -p tsconfig.types.json`。
- `package.json` 的 `types` 与 `exports['.'].types` 指向 `types/index.d.ts`；Blog 可删除手写的 `app/types/zenless-ui.d.ts`。

### 功能与无障碍

- `ZIcon`：25 个字体图标之外新增 7 个内置 SVG 回退（`menu` / `grid` / `monitor` / `users` / `play` / `code` / `chevron`）；SVG 回退渲染 `<svg class="z-icon z-icon--svg">`，字体图标渲染 `<i class="z-icon">`，两者均带 `aria-hidden="true"`。
- `ZDropdownItem`：新增 `selected` prop（`.selected` 类 + `aria-current="true"`）；`ZDropdown`：增加 ArrowUp / ArrowDown / Enter / Space / Esc 键盘操作、`role="menu"` / `menuitem` 与 `aria-*` 属性、关闭时 `inert`、卸载清理；Blog 原有的 `is-active` 写法仍兼容。
- `ZLink`：`icon` 在链接文字前渲染；`click` 在未 `disabled` 时始终触发。
- `ZProgress`：新增 `gradient` prop。
- `ZMessage`：从包根具名导出；新增 `isBold` prop；`useMessage` 支持第二参数 `type` 与快捷方法。
- `ZRadio` / `ZCheckbox` 系列：新增 `label` prop；`ZRadioGroup` 不再重复 emit `update:modelValue`。

### 文档与示例

- 重写 `README.md`；新增 `UPSTREAM.md`、`CHANGELOG.md`。
- `examples/`：`getting-started` 增加主题 preset 示例；`icon` 增加 SVG 回退图标；`dropdown` 增加 `selected` 示例；同步 `examples/locale/lang/zh-cn.js` 与 `en.js`。

## 同步上游步骤

1. 拉取上游并确认基线提交 / 新版本号：

   ```bash
   cd ZZZLibraryUI
   git fetch upstream --tags
   git log --oneline -5 upstream/main
   ```

2. 从当前 `main` 新建同步分支，合并上游目标版本（tag 或 commit）：

   ```bash
   git switch -c sync/upstream-<version>
   git merge <upstream-tag-or-commit>
   ```

   解决冲突时遵守下面的「不可破坏约定」。

3. 重新核对主题：
   - 上游若改了默认视觉，更新 `packages/theme/tokens.css` 与 `scripts/theme-check.mjs` 中的 `EXPECTED_DEFAULTS`，保持「默认 = 上游」。
   - 上游若新增组件 / 样式，为其中引用的 `--z-*` 变量补默认定义，或把硬编码值改为 `var(--z-*, 原值)`。
   - 确认 `packages/theme/preset-blog.css` 仍然只含 `:root` 覆盖，不包含布局/切角等站点样式。

4. 重新核对 SSR 与运行时：
   - 确认上游没有重新引入模块顶层的 `window` / `document` / `requestAnimationFrame` 访问。
   - 确认 `throttle-debounce` 没有作为依赖被重新引入。
   - 确认 `packages/index.css` 仍先引入 `tokens.css` 且不引入 preset。

5. 更新类型与文档：
   - 对照源码更新 `types/index.d.ts` 与 `type-tests/index.ts`（新增/变更的 props、emits、组件导出、`GlobalComponents`）。
   - 更新 `README.md`（组件数、token 数、图标清单、API 变化）、`CHANGELOG.md`（新版本 + 上游基线）与本文件的基线信息。
   - 如示例站需要展示新 API，更新 `examples/` 并同步 `zh-cn` / `en` 文案。

6. 安装依赖、构建并验证：

   ```bash
   pnpm install
   pnpm build
   pnpm test:ssr
   pnpm test:types
   pnpm check:theme
   pnpm build:site
   ```

   全部通过后再更新版本号（`<next>-zzz.N`，当前为 `1.0.8-zzz.1`）并重新打包给 Blog。

7. 重新打包 tarball，按下一节更新 Blog 的 `vendor/` 与依赖，并在 Blog 执行 `pnpm check` / `pnpm build`。

## 不可破坏约定

- **动画名**：不要改 `z_ani_*` 动画名。`src/utils/animate-sync.js` 按名字同步 7 个动画：`z_ani_background`、`z_ani_border_color`、`z_ani_color`、`z_ani_outline_color`、`z_ani_size`、`z_ani_skew_size`、`z_ani_outline_size`。
- **类名与结构**：不要改 Blog 依赖的 `.z-*` 类名或 DOM 结构（如 `z-button`、`z-tag`、`z-link`、`z-dropdown`、`z-dropdown-item`、`z-icon` 等）；Blog 的 `news.less` 等样式依赖这些类名。
- **样式权重**：不要提高组件样式权重（不要加 `!important` 或叠加选择器；`focus.css` 用 `:where()` 压低组件类名权重，不要改成普通选择器）。Blog 与站点主题依靠「同权重、后加载」覆盖组件样式；权重变高会让站点覆盖失效。
- **按钮造型**：不要给按钮加切角 / 斜块。Blog 已确定保留组件库原生按钮语言，只调尺寸与配色。
- **主题默认值**：`tokens.css` 的默认值必须保持上游 1.0.7 视觉；主题定制放在 `preset-blog.css` 或站点样式里。
- **CSS 顺序**：preset 不能合并进 `index.css`；加载顺序固定为 `dist/index.css` → `theme-blog.css` → 站点样式（同为 `:root`，后加载生效）。
- **图标**：不要改现有 25 个字体图标名与码位；新增图标优先走 `ZIcon` 的 SVG 回退，或在确认不影响旧图标后扩展字体。
- **SSR**：禁止在模块顶层访问 `window` / `document` / `requestAnimationFrame`；`pnpm test:ssr` 必须全过。
- **包身份**：保持包名 `zenless-ui`、`exports['./*']` 与 `vue` peerDependency；保留 `LICENSE` 与上游署名。
- **Blog 依赖方式**：Blog 只通过仓库内 `vendor/*.tgz` 的 `file:` 依赖接入，不要改成 `file:../ZZZLibraryUI`（Blog CI 只有 Blog 仓库）。

## 发布 / 打包给 Blog

### 1. 组件库内验证并打包

```bash
cd ZZZLibraryUI
pnpm install --frozen-lockfile
pnpm test:types
pnpm check:theme
pnpm build
pnpm test:ssr
pnpm pack                 # prepack 会再次执行 pnpm build
```

`pnpm pack` 产出 `zenless-ui-1.0.8-zzz.1.tgz`。`files` 只包含 `dist` 与 `types`（`README`、`LICENSE`、`package.json` 由 npm 自动带入）；可用 `tar -tzf zenless-ui-1.0.8-zzz.1.tgz` 确认包内包含 `dist/index.js`、`dist/index.css`、`dist/theme-blog.css` 与 `types/index.d.ts`。

### 2. 放入 Blog 的 vendor 目录

```bash
cp zenless-ui-1.0.8-zzz.1.tgz ../Blog/vendor/
```

tarball 需要提交到 Blog 仓库（CI 只检出 Blog 仓库）。

### 3. 修改 Blog 的依赖

`Blog/package.json`：

```json
{
  "dependencies": {
    "zenless-ui": "file:vendor/zenless-ui-1.0.8-zzz.1.tgz"
  }
}
```

- 删除 `pnpm.patchedDependencies` 中的 `zenless-ui@1.0.7` 条目；`Blog/patches/zenless-ui@1.0.7.patch` 不再需要，可一并删除。
- `Blog/app/main.ts` 按顺序引入：`zenless-ui/dist/index.css` → `zenless-ui/theme-blog.css` → `../src/styles/index.less`，再 `app.use(ZenlessUI, { locale: locale.zhCn })`。
- 类型已随包发布，可删除 `Blog/app/types/zenless-ui.d.ts`。

### 4. Blog 安装与验证

```bash
cd ../Blog
pnpm install
pnpm check
pnpm build
```

- `pnpm install` 会把 `vendor/` 里的 tarball 解压到 `node_modules/zenless-ui`，并更新 `pnpm-lock.yaml`。
- 升级版本时：替换 `vendor/` 中的 tarball、更新 `package.json` 中的文件名、重新 `pnpm install`，再跑 `pnpm check` / `pnpm build`。
- 回滚时：恢复旧 tarball 与 `package.json` / `pnpm-lock.yaml` 后重新 `pnpm install`。
- 不要直接依赖 `file:../ZZZLibraryUI`：Blog 的 CI / 部署环境只检出 Blog 仓库，找不到兄弟目录。
