# Changelog

本文件记录 ZZZLibraryUI（`zenless-ui` 的 ZZZBlog 本地维护分支）的版本变更。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号沿用 `1.0.8-zzz.N`。

## [1.0.8-zzz.2] - 2026-12-30

### Fixed

- `ZButton`：`type="physical"`（`.z-button--physical`）显式设置文字颜色 `color: var(--z-color-black, #{$--color-black})`，修复在覆盖 `--z-color-text` 为浅色的主题 preset（如 Blog `preset-blog.css` 的 `#d8d5cf`）下黄底浅字对比度不足（约 1.3:1）的问题。

## [1.0.8-zzz.1] - 2026-12-15

上游基线：`zenless-ui@1.0.7`（commit `4066875`，2025-07-16，MIT）。本版本是 ZZZBlog 本地维护分支的首个版本，不发布到 npm。

### Added

- 主题 token：`packages/theme/tokens.css`，58 个 `--z-*` 默认 token，默认值等于上游 1.0.7 的实际生效视觉。
- Blog 主题 preset：`packages/theme/preset-blog.css`（36 个 `:root` 覆盖），构建后输出 `dist/theme-blog.css`，新增包导出 `zenless-ui/theme-blog.css`。
- 焦点环：`--z-focus-ring-color` / `--z-focus-ring-width` / `--z-focus-ring-offset` token 与 `packages/theme/focus.css`，为按钮、链接、下拉项、输入框及 radio / switch 的可见 label 提供 `:focus-visible` 焦点环（选择器用 `:where()` 控制权重，站点后置覆盖仍生效）；新增 `--z-skew-angle` 供斜切角动画与组件复用。
- TypeScript 类型：`types/index.d.ts`，覆盖 40 个组件、默认插件、`locale`、`useZenless`、可调用的 `useMessage`（含 `success` / `warning` / `error`）、`MessageOptions` 与 `GlobalComponents`；`package.json` 增加 `types` 与 `exports['.'].types`。
- 类型测试：`type-tests/index.ts`、`tsconfig.types.json` 与 `pnpm test:types`。
- 验证脚本：`scripts/ssr-smoke.mjs`（`pnpm test:ssr`，35 项检查）、`scripts/theme-check.mjs`（`pnpm check:theme`）、`scripts/copy-theme.mjs`（构建时复制 `dist/theme-blog.css`）。
- 图标：`ZIcon` 新增 7 个内置 SVG 回退图标 `menu` / `grid` / `monitor` / `users` / `play` / `code` / `chevron`（字体子集不含这些名字），图标节点带 `aria-hidden`。
- Dropdown：`ZDropdownItem` 新增 `selected` prop；`ZDropdown` 增加 Esc 关闭、方向键移动、Enter 选择与 ARIA 属性。
- `ZProgress` 新增 `gradient` prop（黄绿渐变填充）。
- `ZLink` 的 `icon` prop 落地：在链接文字前渲染图标。
- `ZMessage` 从包根具名导出；新增 `isBold` prop；`useMessage()` 返回可调用函数并带 `success` / `warning` / `error`，支持 `useMessage(payload, type?)` 与 `{ message, type, duration }` 载荷。
- `ZRadio` / `ZCheckbox` 系列新增 `label` prop，无默认插槽时显示文本。
- 文档：重写 `README.md`，新增 `UPSTREAM.md`、`CHANGELOG.md`。
- 示例：`getting-started` 增加主题 preset 与 CSS 顺序示例；`icon` 增加 SVG 回退图标；`dropdown` 增加 `selected` 用法。
- `pnpm-workspace.yaml`（`allowBuilds.esbuild`），使 `pnpm install --frozen-lockfile` 可复现。

### Changed

- `package.json`：版本升至 `1.0.8-zzz.1`；`files` 增加 `types`；新增 `peerDependencies.vue >=3.4`；新增 `prepack` 脚本；`build` 追加 `copy-theme.mjs`。
- 组件样式中的硬编码色值、圆角、动效、进度条/滑块/表单/tooltip/message 颜色等改为 `var(--z-*, 原值)`，不加载 preset 时视觉不变；`packages/index.css` 先引入 `tokens.css`，末尾引入 `focus.css`。
- 动画同步：从模块加载即启动改为在客户端 `app.use(ZenlessUI)` 时调用 `startAnimationSync()` 启动，页面隐藏时暂停、恢复可见后继续。
- 全局上下文：每次 `app.use` 通过 `createZenlessContext` 创建独立上下文，不再共享全局单例；默认值仍为 `isBold: false`、`isItalic: true`、`locale.zhCn`。
- `ZLink`：`click` 在未 `disabled` 时始终触发（带 `href` 时也会触发，同时保留原生跳转）。
- `ZMessage`：`isBold` 缺省时跟随注入的全局上下文，可显式传入覆盖。
- `generateId` 从随机数改为进程内递增，避免 ID 碰撞。
- `README.md` 重写为面向维护者与消费者的中文文档（保留英文标题/术语）。

### Fixed

- SSR：移除 `dist/index.js` 模块顶层的 `requestAnimationFrame` 调用，Node / `vite-ssg` 中 import 不再抛 `ReferenceError: requestAnimationFrame is not defined`；Blog 不再需要 `pnpm patch`。
- SSR：`ZScrollbar` 的 `scrollbarWidth` 与尺寸测量移入 `onMounted` / `nextTick`；`scrollbar-width`、`textarea-height`、`resize-event` 在无 `document` / `ResizeObserver` 时安全返回。
- SSR：`ZTable` 不再在 setup 顶层调用 `slots.default()`，改为渲染时缓存并在 `onBeforeUpdate` 失效；无列 / 空数据时安全渲染。
- SSR：`ZTabPanel`、`ZTabs`、`ZMenuItem` 等对 `tabs` / `slots.default` / `instance.parent` 增加空值保护。
- `useMessage()` 在无 DOM 环境（SSR / Node）下为空操作；消息定时器与移除逻辑增加清理和动画结束回退，避免 `getAnimations()` 为空时抛错。
- `ZScrollbar` / `Bar`、`ZSlider`、`ZBacktop`：滚动与拖拽监听在卸载时清理，修复监听泄漏与空引用。
- `ZRadioGroup`：不再重复 emit `update:modelValue`（`defineModel` 已负责更新），保留 `change` 事件。
- `packages/theme/icon.css`：去除重复的图标声明（25 个图标名与码位保持上游实际生效值）。
- `packages/theme/animation.scss`：修复 `z_ani_loading` 关键帧重复 `from`（第二帧应为 `to`）。

### Removed

- 移除运行时依赖 `throttle-debounce`（`src/utils/resize-event.js` 改为内置 `debounce`）。
- 移除模块顶层立即执行的 `requestAnimationFrame(animationSync)` 调用（改为 `startAnimationSync`）。
- 移除 Blog 侧对 `zenless-ui@1.0.7` 的 `pnpm patch` 需求（`patches/zenless-ui@1.0.7.patch` 可删除）。
