# Zenless UI（ZZZLibraryUI）

ZZZBlog 本地维护的 Vue 3 组件库分支，基于 [ChrisChan13/zenless-ui](https://github.com/ChrisChan13/zenless-ui) `1.0.7`（MIT），当前版本 `1.0.8-zzz.1`。

- 包名保持 `zenless-ui`；默认导出的 Vue 插件、40 个组件、`.z-*` 类名与 `z_ani_*` 动画名都与上游兼容。
- 不加载主题 preset 时，默认视觉与上游 `1.0.7` 一致；ZZZBlog 的酸性黄 / 信号绿主题通过可选的 `zenless-ui/theme-blog.css` 启用。
- 本分支补齐了 SSR 安全、主题 token、TypeScript 类型、图标 SVG 回退与 Dropdown 键盘 / ARIA 能力。
- 本分支不发布到 npm；ZZZBlog（下称 Blog）通过仓库内 tarball 依赖，见下文「安装」与 [UPSTREAM.md](UPSTREAM.md)。

## 特性

- **组件**：40 个 Vue 3 组件（按钮、表单、导航、反馈、数据展示等），`app.use(ZenlessUI)` 全量注册，也可具名导入。
- **主题**：58 个 `--z-*` CSS 变量默认值（等于上游 1.0.7 视觉）+ 36 项 Blog preset 覆盖。
- **SSR**：无模块顶层浏览器全局访问，可在 Node / `vite-ssg` 中直接渲染全部组件。
- **类型**：随包发布 `types/index.d.ts`，覆盖组件、插件、locale、`useZenless`、`useMessage` 与 `GlobalComponents`。
- **图标**：25 个字体图标 + 7 个内置 SVG 回退图标（`menu` / `grid` / `monitor` / `users` / `play` / `code` / `chevron`）。
- **无障碍与交互**：Dropdown 支持键盘与 ARIA，Icon 带 `aria-hidden`，内置 `focus.css` 提供 `:focus-visible` 焦点环。

## 安装

### 从 npm 安装（上游包）

```bash
pnpm add zenless-ui
```

npm 上的 `zenless-ui` 指上游发布，不包含本分支的 SSR 修复、`theme-blog.css`、类型声明与图标回退。只有在只需要上游行为时才这样安装。

### 从本地 tarball 安装（本分支）

在组件库仓库内构建并打包：

```bash
cd ZZZLibraryUI
pnpm install --frozen-lockfile
pnpm build          # 产出 dist/index.js、dist/index.css、dist/index.js.map、dist/theme-blog.css
pnpm pack           # 产出 zenless-ui-1.0.8-zzz.1.tgz（prepack 会自动再执行一次 build）
```

在消费方（例如 Blog）中安装：

```bash
mkdir -p vendor
cp ../ZZZLibraryUI/zenless-ui-1.0.8-zzz.1.tgz vendor/
```

`package.json`：

```json
{
  "dependencies": {
    "zenless-ui": "file:vendor/zenless-ui-1.0.8-zzz.1.tgz"
  }
}
```

```bash
pnpm install
```

升级时替换 `vendor/` 中的 tarball 与 `package.json` 中的文件名，再执行 `pnpm install`。**不要**写成 `file:../ZZZLibraryUI`：Blog 的 CI 只检出 Blog 仓库，找不到兄弟目录。完整发布流程见 [UPSTREAM.md](UPSTREAM.md)。

### Blog 接入（vendor tarball）

Blog 的 `app/main.ts` 顶部按以下顺序引入样式，再注册插件：

```ts
// 1. 组件库默认样式（含 58 个 --z-* 默认 token）
import 'zenless-ui/dist/index.css'
// 2. Blog 主题 preset：覆盖 :root 下的 --z-*，必须在 index.css 之后
import 'zenless-ui/theme-blog.css'
// 3. 站点自有样式最后加载，可继续覆盖组件库与 preset
import '../src/styles/index.less'
import ZenlessUI, { locale } from 'zenless-ui'

app.use(ZenlessUI, { locale: locale.zhCn })
```

- 改为 tarball 后，Blog 的 `pnpm.patchedDependencies` 中针对 `zenless-ui` 的 SSR 补丁可以删除（本分支已修复），`patches/zenless-ui@1.0.7.patch` 也不再需要。
- `types/index.d.ts` 随包发布，Blog 可删除手写的 `app/types/zenless-ui.d.ts`。
- 接入后验证：`cd Blog && pnpm install && pnpm check && pnpm build`。

## 快速开始

```js
import { createApp } from 'vue'
import ZenlessUI, { locale } from 'zenless-ui'
import 'zenless-ui/dist/index.css'
import App from './App.vue'

const app = createApp(App)

app.use(ZenlessUI, {
  isBold: false,
  isItalic: true,
  locale: locale.zhCn
})
app.mount('#app')
```

插件选项：`isBold`（默认 `false`）、`isItalic`（默认 `true`，仅部分组件适用）、`locale`（默认 `locale.zhCn`；内置 `zhCn` / `en` / `ja` / `ko` / `de` / `es` / `fr` / `id` / `it` / `ru`）。运行时可通过 `useZenless()` 读取或修改当前 app 的上下文。

要启用 Blog 主题，在 `zenless-ui/dist/index.css` 之后再加一行：

```js
import 'zenless-ui/theme-blog.css'
```

CSS 加载顺序必须是：`zenless-ui/dist/index.css` → `zenless-ui/theme-blog.css`（可选）→ 站点自有样式。

## 主题

组件的主题相关样式通过 `--z-*` CSS 变量取值，默认值集中在 [`packages/theme/tokens.css`](packages/theme/tokens.css)（58 个 token，全部等于上游 1.0.7 构建产物中的实际生效值）。不加载 preset 时视觉与上游一致。

### 覆盖 token

在 `zenless-ui/dist/index.css` 之后加载的全局样式里重新声明同名变量即可：

```css
/* 站点自有样式，必须在组件库样式之后加载 */
:root {
  --z-color-primary: #f1d801;
  --z-color-success: #6bbd00;
  --z-focus-ring-color: #6bbd00;
}
```

也可以覆盖到更具体的容器上（例如 `.my-panel { --z-color-primary: ... }`）。组件样式没有提高选择器权重，站点靠同权重后置覆盖；新增组件样式请保持这一点。

组件库内置 [`packages/theme/focus.css`](packages/theme/focus.css)（由 `packages/index.css` 末尾引入），为 `.z-button`、`.z-link`、`.z-dropdown-item`、`.z-input__inner`、`.z-textarea__inner` 以及 radio / switch 的可见 label 提供 `:focus-visible` 焦点环，颜色/宽度/偏移取自 `--z-focus-ring-*`；站点后置样式仍可覆盖。

### Blog preset

[`packages/theme/preset-blog.css`](packages/theme/preset-blog.css) 是 36 个 `:root` 下的 `--z-*` 覆盖，构建时由 `scripts/copy-theme.mjs` 复制为 `dist/theme-blog.css`，通过 `zenless-ui/theme-blog.css` 引入。它只覆盖 token，不包含布局、切角等站点个性化样式。

| 类别 | token | 默认（上游 1.0.7） | Blog preset |
| --- | --- | --- | --- |
| 语义色 | `--z-color-primary` / `--z-color-physical` | `#008bff` / `#f0d12a` | `#f1d801` |
| 语义色 | `--z-color-success` | `#00cc0d` | `#6bbd00` |
| 语义色 | `--z-color-warning` | `#ffc300` | `#ffe94a` |
| 高亮渐变 | `--z-gradient-yellow` / `--z-gradient-green` | `#ffea00` / `#91bc00` | `#f1d801` / `#6bbd00` |
| 描边 | `--z-color-border*`（4 个） | `#333` / `#222` / `#232323` / `#323232` | 统一 `#333` |
| 表面 | `--z-color-surface` / `-strong` / `-alt` | `#1c1c1c` / `#323232` / `#222` | `#0b0b0b` / `#101010` / `#101010` |
| 文字 | `--z-color-text` / `-soft` / `-muted` / `-disabled` | `#fff` / `#ccc` / `#808080` / `#5e5e5e` | `#d8d5cf` / `#cfcac2` / `#9a9a9a` / `#6f6b66` |
| 焦点环 | `--z-focus-ring-color` / `-width` / `-offset` | `#008bff` / `2px` / `3px` | `#6bbd00` / `2px` / `3px` |
| 斜切角 | `--z-skew-angle` | `-20deg` | `-28deg` |
| 动效时长 | `--z-animate-color-duration` / `--z-animate-size-duration` | `1s` / `0.33s` | `1.48s` / `0.68s` |
| 进度条 | `--z-progress-color` / `--z-progress-rail` | `#4664ff` / `#222` | `#f1d801` / `#101010` |
| 滑块 | `--z-slider-rail` / `--z-slider-track` | `#383838` / `#737373` | `#272727` / `#6bbd00` |
| 卡片 / 分页 | `--z-card-image-background` / `--z-pagination-background` | `#4b4b4b` / `#303030` | `#101010` |
| Tooltip | `--z-tooltip-background` | `rgba(0, 0, 0, 0.6)` | `#101010` |
| 表单 | `--z-form-label-color` / `--z-form-required-color` | `#8e8e8e` / `#f56c6c` | `#9a9a9a` / `#ffe94a` |
| Message | `--z-message-success-*` / `--z-message-warning-*` | 上游 `mix(white/black, 语义色, 50%)` 的等效值 | 与 `#6bbd00` / `#ffe94a` 对应的等效值 |

完整 token 列表与默认值见 [`packages/theme/tokens.css`](packages/theme/tokens.css)；映射来源与逐项注释见 [`packages/theme/preset-blog.css`](packages/theme/preset-blog.css)。

## 图标

### 字体图标（25 个）

`z-icon` 字体（`material_symbols`）内置 25 个图标名，可用 `<z-icon name="...">` 或 `<i class="z-icon-...">`：

`home` `search` `loading` `error` `success` `check` `close` `undo` `plus` `circle-plus` `minus` `circle-minus` `arrow-left` `arrow-right` `arrow-top` `arrow-bottom` `caret-left` `caret-right` `caret-top` `caret-bottom` `info` `bold` `italic` `visible` `invisible`

```vue
<z-icon name="success" :size="24" color="primary"></z-icon>
<i class="z-icon-arrow-bottom"></i>
```

props：`name`（省略 `z-icon-` 前缀的图标名）、`size`（数字按 px 处理）、`color`（`zenlessColors` 内置颜色名或任意 CSS 颜色值）。内置颜色名：`default` / `primary` / `success` / `danger` / `warning` / `info` / `ether` / `fire` / `electric` / `ice` / `physical`（`default` 不加额外颜色）。

### SVG 回退图标

字体子集不包含以下 7 个名字，`ZIcon` 会自动改用内置 SVG 渲染（同样支持 `name` / `size` / `color`）：

`menu` `grid` `monitor` `users` `play` `code` `chevron`

```vue
<z-icon name="menu"></z-icon>
<z-icon name="grid" :size="20" color="#f1d801"></z-icon>
```

命中回退表时 `ZIcon` 渲染 `<svg class="z-icon z-icon-<name> z-icon--svg" aria-hidden="true" focusable="false">`，否则渲染 `<i class="z-icon z-icon-<name>" aria-hidden="true">`（未知 / 空 `name` 仍按字体图标类名输出，不抛错）；尺寸跟随 `font-size`（1em），颜色跟随 `currentColor`。图标均为装饰性，需要语义时请给按钮 / 链接加可读文本或 `aria-label`。

### 扩展图标

可以引入自己的图标字体，并以 `z-icon-` 为类名前缀扩展图标名；新增内置图标时优先补 SVG 回退，不要改动现有 25 个字体图标名与码位。

## Dropdown 选中项与键盘操作

`ZDropdownItem` 新增 `selected` prop，用于声明式高亮当前项（加 `.selected` 类与 `aria-current="true"`）；`ZDropdown` 增加键盘与 ARIA：`ArrowDown` / `ArrowUp` 移动、`Enter` / `Space` 选择、`Esc` 关闭并把焦点还给触发元素，`role="menu"` / `role="menuitem"`、`aria-haspopup="menu"`、`aria-expanded`、`aria-hidden` 与关闭时的 `inert`，并会在卸载时清理 `document` 监听。

```vue
<z-dropdown trigger="click" @command="onCommand">
  <z-button hollow icon="arrow-bottom">排序</z-button>
  <template #dropdown>
    <z-dropdown-item command="new" :selected="sort === 'new'">最新</z-dropdown-item>
    <z-dropdown-item command="hot" :selected="sort === 'hot'">最热</z-dropdown-item>
    <z-dropdown-item command="old" disabled>最早</z-dropdown-item>
  </template>
</z-dropdown>
```

Blog 里原有的 `is-active` 写法仍然兼容；`selected` 是新增的声明式写法。

## 其他 API 速查

- **ZLink**：`icon` 会在链接文字前渲染图标；`click` 在未 `disabled` 时始终触发（带 `href` 时也会触发，同时保留原生跳转）。
- **ZProgress**：新增 `gradient` 布尔 prop，条形与环形都改用 `--z-gradient-yellow` → `--z-gradient-green` 渐变填充（Blog preset 下为 `#f1d801` → `#6bbd00`）；与 `color` 同时传入时渐变优先，不传 `gradient` 时保持原行为。
- **ZMessage / useMessage**：`ZMessage` 从包根具名导出；组件新增 `isBold` prop（缺省跟随全局 `zenless.isBold`）；`useMessage()` 返回可调用函数并带 `success` / `warning` / `error`；`useMessage(payload, type?)` 支持第二参数；`payload` 可为字符串或 `{ message, type, duration }`。
- **ZRadio / ZCheckbox**（含 `ZRadioButton` / `ZCheckboxButton`）：新增 `label` prop，无默认插槽时显示文本。
- **ZRadioGroup**：`v-model` 只更新一次，不再重复 emit `update:modelValue`；`change` 事件保留。

## SSR

本分支可在 Node / `vite-ssg` 中直接 import 并渲染：

- 已移除模块顶层的 `requestAnimationFrame` 调用；动画同步 `startAnimationSync()` 在客户端 `app.use(ZenlessUI)` 时启动，并在页面隐藏时暂停、恢复可见时继续。
- `ZScrollbar` 的 DOM 测量移入 `onMounted`；`getScrollbarWidth`、`ResizeObserver`、`textarea` 高度计算等工具在无 `document` 时安全返回。
- `ZScrollbar` / `ZSelect` / `ZModal` / `ZDrawer` / `ZMenu` 等可在 Node SSR 中渲染；`useMessage()` 在没有 DOM 时为空操作。
- 不再需要 Blog 的 `pnpm patch`；`pnpm test:ssr` 覆盖 40 个组件的 SSR 渲染、上下文隔离与 `useMessage` 安全性等 35 项检查。

## TypeScript 类型

- 类型入口：`types/index.d.ts`，在 `package.json` 的 `types` 与 `exports['.'].types` 中声明。
- 覆盖 40 个组件、默认插件、`locale`、`useZenless`、可调用的 `useMessage`（含 `success` / `warning` / `error`）、`MessageOptions` 等，并通过 `declare module 'vue'` 注册 `GlobalComponents`。
- Blog 可删除手写的 `app/types/zenless-ui.d.ts`。
- 类型测试：`pnpm test:types`（`tsc --noEmit -p tsconfig.types.json`，检查 `types/` 与 `type-tests/`）。

## 脚本与开发

```bash
pnpm install --frozen-lockfile   # 可复现安装（pnpm-workspace.yaml 的 allowBuilds.esbuild 允许 esbuild 构建脚本）
```

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动文档站开发服务器（`examples/`） |
| `pnpm build` | `vite build` 构建库，再由 `scripts/copy-theme.mjs` 复制 `dist/theme-blog.css` |
| `pnpm build:site` | 构建静态文档站到 `docs/`（已 gitignore） |
| `pnpm test:ssr` | 对 `dist/index.js` 运行 SSR 冒烟测试（需先 `pnpm build`） |
| `pnpm test:types` | 运行类型声明测试 |
| `pnpm check:theme` | 检查 token 默认值、组件变量引用、preset、动画名与图标名 |
| `pnpm prepack` | 打包前自动执行 `pnpm build` |
| `pnpm pack` | 生成 `zenless-ui-1.0.8-zzz.1.tgz` |

`dist/` 与 `docs/` 已加入 `.gitignore`，不要提交构建产物；需要交付时使用 `pnpm pack` 生成的 tarball。

## 目录结构

```text
ZZZLibraryUI/
├─ packages/                 组件源码（40 个组件）与全局入口
│  ├─ theme/                 tokens.css、preset-blog.css、focus.css、icon.css、var.scss、animation.scss、icons.woff2
│  ├─ locale/                语言包（zh-cn / en / ja / ...）
│  ├─ index.js               插件安装、组件注册与具名导出
│  └─ index.css              全局样式入口（tokens → reset → icon → animation → focus）
├─ src/utils/                动画同步、尺寸监听、滚动条宽度等运行时工具
├─ examples/                 文档站源码（Vue 3 + vue-router）
├─ scripts/                  copy-theme.mjs、ssr-smoke.mjs、theme-check.mjs
├─ types/index.d.ts          TypeScript 类型声明
├─ type-tests/               类型测试
├─ dist/                     构建产物（gitignored）
├─ README.md                 本文件
├─ UPSTREAM.md               上游基线、分叉改动、同步与打包流程
├─ CHANGELOG.md              版本变更记录
└─ LICENSE                   MIT（上游版权声明保留）
```

## 与上游的关系

- 上游：<https://github.com/ChrisChan13/zenless-ui>（远端名 `upstream`），基线版本 `1.0.7`，基线提交 `4066875`（2025-07-16）。
- 本仓库 fork：<https://github.com/YangZiyueZY/ZZZLibraryUI>（远端名 `origin`）。
- 本分支版本号为 `1.0.8-zzz.N`（当前 `1.0.8-zzz.1`）；`package.json` 的 `name` / `repository` / `homepage` 仍指向上游，便于识别来源。
- 分叉改动按类别记录在 [UPSTREAM.md](UPSTREAM.md)，版本变更记录在 [CHANGELOG.md](CHANGELOG.md)。
- `README.EN.md` 是上游英文 README 原件，未随本分支更新。
- 同步上游、发布与不可破坏约定见 [UPSTREAM.md](UPSTREAM.md)。

## License

[MIT](LICENSE)。保留上游 `LICENSE` 与版权声明（Copyright (c) 2024 ChrisChan）；本分支的修改同样以 MIT 许可发布。
