/**
 * zenless-ui 1.0.7 维护分支的完整 TypeScript 类型声明。
 *
 * 设计说明：
 * - 组件本身以 JS + `<script setup>` 编写，本文件按源码的 defineProps/defineEmits/defineModel 逐项映射。
 * - 带运行时 validator 的枚举 props（size/type/placement 等）使用字面量联合类型；
 *   未做 validator 的字符串 props 保持为 `string`，在 JSDoc 中注明文档约定值。
 * - 所有 props 在输入侧均为可选（与 Vue 运行时一致）；`@default` 注明运行时默认值。
 * - 每个组件同时通过 `declare module 'vue'` 注册到 GlobalComponents，供模板全局使用。
 */
import type { App, DefineComponent, Plugin } from 'vue'

/** 组件库内置尺寸枚举（packages/constants.js 的 zenlessSizes）。 */
export type ZenlessSize = 'extra' | 'large' | 'small' | 'mini'

/** 组件库内置配色枚举（packages/constants.js 的 zenlessColors）。 */
export type ZenlessColor =
  | 'default'
  | 'primary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'ether'
  | 'fire'
  | 'electric'
  | 'ice'
  | 'physical'

/** ZTabs.placement 可取值。 */
export type TabsPlacement =
  | 'top'
  | 'bottom'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'

/** ZTooltip.placement 可取值。 */
export type TooltipPlacement =
  | 'top'
  | 'left'
  | 'right'
  | 'bottom'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'left-top'
  | 'left-bottom'
  | 'right-top'
  | 'right-bottom'

/** ZDropdown.trigger 可取值。 */
export type DropdownTrigger = 'hover' | 'click'

/** ZRadio / ZRadioGroup 的 mode 可取值。 */
export type RadioMode = 'radio' | 'checkbox'

/** ZRadio.shape 可取值。 */
export type RadioShape = 'label' | 'button'

/** ZForm.labelPosition 可取值。 */
export type FormLabelPosition = 'left' | 'right' | 'top'

/** ZPattern.type 可取值。 */
export type PatternType = 'stripes' | 'squares' | 'rhombus'

/** ZMessage / useMessage 的消息类型。 */
export type MessageType = 'success' | 'error' | 'warning'

/* -------------------------------------------------------------------------- */
/* 语言包与全局上下文                                                          */
/* -------------------------------------------------------------------------- */

/** 单个语言包的文案结构（packages/locale/lang/*.js）。 */
export interface LocaleData {
  modal: {
    cancel: string
    confirm: string
  }
  pagination: {
    prev: string
    next: string
  }
  select: {
    empty: string
  }
  table: {
    empty: string
  }
}

/** 语言包对象：{ name, data }。 */
export interface Locale {
  name: string
  data: LocaleData
}

/** 内置语言包集合（packages/index.js 的 `locale` 具名导出）。 */
export declare const locale: {
  readonly de: Locale
  readonly en: Locale
  readonly es: Locale
  readonly fr: Locale
  readonly id: Locale
  readonly it: Locale
  readonly ja: Locale
  readonly ko: Locale
  readonly ru: Locale
  readonly zhCn: Locale
}

/** 组件库全局上下文（packages/context.js 中 zenlessCtx 的值）。 */
export interface ZenlessContext {
  isBold: boolean
  isItalic: boolean
  locale: Locale
}

/** `app.use(ZenlessUI, options)` 的安装选项。 */
export interface ZenlessOptions {
  /** @default false */
  isBold?: boolean
  /** @default true */
  isItalic?: boolean
  /** 站点使用的语言包，例如 `locale.zhCn`。 */
  locale?: Locale
}

/** 默认导出的插件对象。 */
export interface ZenlessUI {
  install(app: App, options?: ZenlessOptions): void
}

declare const ZenlessUI: ZenlessUI & Plugin<[options?: ZenlessOptions]>
export default ZenlessUI

/**
 * 读取 zenless-ui 全局上下文。
 *
 * 需要先 `app.use(ZenlessUI, ...)` 安装插件；未安装时 `inject` 返回 `undefined`，
 * 因此返回类型为 `ZenlessContext | undefined`，使用前请判空。
 */
export declare function useZenless(): ZenlessContext | undefined

/* -------------------------------------------------------------------------- */
/* useMessage                                                                 */
/* -------------------------------------------------------------------------- */

/** `useMessage()` 接收的对象载荷。 */
export interface MessageOptions {
  message: string
  type?: MessageType
  /** 显示时长（毫秒）。 @default 3000 */
  duration?: number
}

/**
 * `useMessage()` 的返回值：既可像函数一样直接调用，也提供 success / warning / error 快捷方法。
 *
 * 源码位置：packages/message/index.js。
 * 可调用签名的第二参数 `type` 会被转发给 `createMessage(payload, type)`；
 * 也可以使用 `success` / `warning` / `error` 快捷方法或 `MessageOptions.type`。
 */
export interface MessageApi {
  (payload: string | MessageOptions, type?: MessageType): void
  success(payload: string | MessageOptions): void
  warning(payload: string | MessageOptions): void
  error(payload: string | MessageOptions): void
}

export declare function useMessage(): MessageApi

/* -------------------------------------------------------------------------- */
/* 组件类型辅助                                                                */
/* -------------------------------------------------------------------------- */

type EmitsMap = Record<string, (...args: any[]) => any>

/** 以 DefineComponent 描述一个 props/emits 明确的 JS 组件。 */
type ZComponent<Props, Emits extends EmitsMap = {}> =
  DefineComponent<Props, {}, {}, {}, {}, {}, {}, Emits>

/* -------------------------------------------------------------------------- */
/* 组件 props / emits 与导出（与 packages/index.js 的 components 数组对齐）      */
/* -------------------------------------------------------------------------- */

/* ZBacktop */
export interface ZBacktopProps {
  /** 监听的滚动容器（需具备 scrollTop / scrollTo / addEventListener）。 */
  target?: HTMLElement
  /** @default 200 */
  visibleHeight?: number
  /** @default 60 */
  right?: number
  /** @default 40 */
  bottom?: number
}
export declare const ZBacktop: ZComponent<ZBacktopProps>

/* ZBadge */
export interface ZBadgeProps {
  type?: ZenlessColor
  isDot?: boolean
  value?: string | number
}
export declare const ZBadge: ZComponent<ZBadgeProps>

/* ZButton */
export interface ZButtonProps {
  size?: ZenlessSize
  type?: ZenlessColor
  /** 图标名，或 `{ [iconName]: color }` 形式的单键对象。 */
  icon?: string | Record<string, string>
  loading?: boolean
  disabled?: boolean
  plain?: boolean
  /** @default true */
  round?: boolean
  circle?: boolean
  hollow?: boolean
  /** @default 'button' */
  nativeType?: string
  highlight?: boolean
}
export type ZButtonEmits = {
  click: (event: MouseEvent) => void
}
export declare const ZButton: ZComponent<ZButtonProps, ZButtonEmits>

/* ZLink */
export interface ZLinkProps {
  /** 文档约定取 zenlessColors（default / primary / success / ... / physical）；源码未做 validator，故保留 string。 @default 'default' */
  type?: string
  highlight?: boolean
  underline?: boolean
  disabled?: boolean
  href?: string
  /** 图标名；会在链接文字前渲染（模板已接入，由 feature-dev 实现）。 */
  icon?: string
}
export type ZLinkEmits = {
  click: (event: MouseEvent) => void
}
/**
 * 链接组件。`icon` 会在文字前渲染图标；`click` 在未 disabled 时始终触发（包含存在 href 的场景）。
 */
export declare const ZLink: ZComponent<ZLinkProps, ZLinkEmits>

/* ZIcon */
export interface ZIconProps {
  /** 图标名。除字体图标类名外，还支持内置 SVG 回退字形：menu / grid / monitor / users / play / code / chevron。 */
  name?: string
  size?: number | string
  /** 内置颜色名（zenlessColors）或任意 CSS 颜色值。 */
  color?: string
}
export declare const ZIcon: ZComponent<ZIconProps>

/* ZCollapse / ZCollapseItem */
export interface ZCollapseProps {
  accordion?: boolean
  plain?: boolean
  modelValue?: string | number | Array<string | number>
}
export type ZCollapseEmits = {
  change: (items: Array<string | number>) => void
  'update:modelValue': (value: string | number | Array<string | number>) => void
}
export declare const ZCollapse: ZComponent<ZCollapseProps, ZCollapseEmits>

export interface ZCollapseItemProps {
  title?: string
  name?: string | number
  disabled?: boolean
}
export declare const ZCollapseItem: ZComponent<ZCollapseItemProps>

/* ZMenu / ZMenuItem / ZSubMenu */
export interface ZMenuProps {
  accordion?: boolean
  defaultOpen?: string | number | Array<string | number>
  modelValue?: string | number
}
export type ZMenuEmits = {
  change: (name: string | number) => void
  'update:modelValue': (name: string | number) => void
}
export declare const ZMenu: ZComponent<ZMenuProps, ZMenuEmits>

export interface ZMenuItemProps {
  name?: string | number
  icon?: string
  title?: string
  disabled?: boolean
}
export declare const ZMenuItem: ZComponent<ZMenuItemProps>

export interface ZSubMenuProps {
  name?: string | number
  icon?: string
  title?: string
  disabled?: boolean
}
export declare const ZSubMenu: ZComponent<ZSubMenuProps>

/* ZTag */
export interface ZTagProps {
  size?: ZenlessSize
  type?: ZenlessColor
  plain?: boolean
  hollow?: boolean
  /** @default true */
  round?: boolean
  closable?: boolean
}
export type ZTagEmits = {
  close: (event: MouseEvent) => void
}
export declare const ZTag: ZComponent<ZTagProps, ZTagEmits>

/* ZTabs / ZTabPanel */
export interface ZTabsProps {
  placement?: TabsPlacement
  modelValue?: string | number
}
export type ZTabsEmits = {
  change: (name: string | number) => void
  'update:modelValue': (name: string | number) => void
}
export declare const ZTabs: ZComponent<ZTabsProps, ZTabsEmits>

export interface ZTabPanelProps {
  label?: string
  name?: string | number
  disabled?: boolean
  lazy?: boolean
}
export declare const ZTabPanel: ZComponent<ZTabPanelProps>

/* ZTooltip */
export interface ZTooltipProps {
  content?: string
  placement?: TooltipPlacement
  visible?: boolean
  disabled?: boolean
}
export declare const ZTooltip: ZComponent<ZTooltipProps>

/* ZRadio / ZRadioGroup / ZRadioButton（以及 checkbox 系列） */
export interface ZRadioProps {
  modelValue?: string | number | boolean
  value?: string | number
  disabled?: boolean
  size?: ZenlessSize
  /** @default 'radio' */
  mode?: RadioMode
  name?: string
  /** @default 'label' */
  shape?: RadioShape
  indeterminate?: boolean
  /** 无默认插槽时显示的文本标签。 */
  label?: string | number
}
export type ZRadioEmits = {
  change: (value: string | number | boolean) => void
  'update:modelValue': (value: string | number | boolean) => void
}
export declare const ZRadio: ZComponent<ZRadioProps, ZRadioEmits>

/** ZRadioGroup 的 v-model / change 值。 */
export type RadioGroupValue = string | number | boolean | Array<string | number>

export interface ZRadioGroupProps {
  disabled?: boolean
  size?: ZenlessSize
  min?: number
  max?: number
  /** @default 'radio' */
  mode?: RadioMode
  modelValue?: RadioGroupValue
}
export type ZRadioGroupEmits = {
  change: (value: RadioGroupValue) => void
  'update:modelValue': (value: RadioGroupValue) => void
}
export declare const ZRadioGroup: ZComponent<ZRadioGroupProps, ZRadioGroupEmits>

export type ZRadioButtonProps = Omit<ZRadioProps, 'shape'>
export declare const ZRadioButton: ZComponent<ZRadioButtonProps, ZRadioEmits>

export type ZCheckboxProps = Omit<ZRadioProps, 'mode'>
export declare const ZCheckbox: ZComponent<ZCheckboxProps, ZRadioEmits>

export type ZCheckboxGroupProps = Omit<ZRadioGroupProps, 'mode'>
export declare const ZCheckboxGroup: ZComponent<ZCheckboxGroupProps, ZRadioGroupEmits>

export type ZCheckboxButtonProps = Omit<ZRadioProps, 'mode' | 'shape'>
export declare const ZCheckboxButton: ZComponent<ZCheckboxButtonProps, ZRadioEmits>

/* ZSlider */
export interface ZSliderProps {
  /** @default 0 */
  min?: number
  /** @default 100 */
  max?: number
  disabled?: boolean
  /** @default 1 */
  step?: number
  tooltip?: boolean | ((...args: any[]) => any)
  /** @default 0 */
  modelValue?: number
}
export type ZSliderEmits = {
  change: (value: number) => void
  'update:modelValue': (value: number) => void
}
export declare const ZSlider: ZComponent<ZSliderProps, ZSliderEmits>

/* ZSwitch */
export interface ZSwitchProps {
  value?: string | number
  name?: string
  disabled?: boolean
  modelValue?: boolean
}
export type ZSwitchEmits = {
  change: (value: boolean) => void
  'update:modelValue': (value: boolean) => void
}
export declare const ZSwitch: ZComponent<ZSwitchProps, ZSwitchEmits>

/* ZInput / ZTextarea */
export interface ZInputProps {
  value?: string | number
  /** @default 'text' */
  type?: string
  name?: string
  disabled?: boolean
  rows?: string | number
  tabindex?: string | number
  maxlength?: string | number
  minlength?: string | number
  placeholder?: string
  clearable?: boolean
  size?: ZenlessSize
  prefixIcon?: string
  suffixIcon?: string
  /** @default 'off' */
  autocomplete?: string
  autofocus?: boolean
  readonly?: boolean
  textAlign?: string
  autoSize?: boolean
  modelValue?: string | number
}
export type ZInputEmits = {
  focus: (event: FocusEvent) => void
  blur: (event: FocusEvent) => void
  change: (value: string) => void
  input: (value: string) => void
  clear: (value: string) => void
  'update:modelValue': (value: string | number) => void
}
export declare const ZInput: ZComponent<ZInputProps, ZInputEmits>

/** ZTextarea 复用 ZInput，模板固定 `type="textarea"`。 */
export type ZTextareaProps = Omit<ZInputProps, 'type'>
export declare const ZTextarea: ZComponent<ZTextareaProps, ZInputEmits>

/* ZSelect / ZOption */
export interface ZSelectProps {
  name?: string
  disabled?: boolean
  placeholder?: string
  clearable?: boolean
  size?: ZenlessSize
  emptyText?: string
  /** @default '' */
  modelValue?: string | number | boolean
}
export type ZSelectEmits = {
  change: (value: string | number | boolean) => void
  clear: () => void
  'update:modelValue': (value: string | number | boolean) => void
}
export declare const ZSelect: ZComponent<ZSelectProps, ZSelectEmits>

export interface ZOptionProps {
  label?: string | number | boolean
  value?: string | number | boolean
  disabled?: boolean
}
export declare const ZOption: ZComponent<ZOptionProps>

/* ZDropdown / ZDropdownItem */
export interface ZDropdownProps {
  /** @default 'hover' */
  trigger?: DropdownTrigger
  disabled?: boolean
  size?: ZenlessSize
  /** @default true */
  hideOnCommand?: boolean
}
export type ZDropdownEmits = {
  command: (command: string | number) => void
  trigger: (visible: boolean) => void
}
export declare const ZDropdown: ZComponent<ZDropdownProps, ZDropdownEmits>

export interface ZDropdownItemProps {
  command?: string | number
  disabled?: boolean
  /** 选中态（对应 CSS 类 `selected`）。 */
  selected?: boolean
}
export declare const ZDropdownItem: ZComponent<ZDropdownItemProps>

/* ZPagination */
export interface ZPaginationProps {
  /** @default 10 */
  pageSize?: number
  /** @default 0 */
  total?: number
  prevText?: string
  nextText?: string
  minimal?: boolean
  /** @default 1 */
  modelValue?: number
}
export type ZPaginationEmits = {
  change: (page: number) => void
  'update:modelValue': (page: number) => void
}
export declare const ZPagination: ZComponent<ZPaginationProps, ZPaginationEmits>

/* ZCard */
export interface ZCardProps {
  image?: string
  avatar?: string
  nickname?: string
  title?: string
  content?: string
}
export declare const ZCard: ZComponent<ZCardProps>

/* ZModal / ZDrawer */
export interface ZModalProps {
  title?: string
  /** @default 'model'（'drawer' 时启用抽屉布局） */
  mode?: string
  width?: string | number
  /** @default true */
  mask?: boolean
  /** @default true */
  maskClosable?: boolean
  /** @default true */
  closable?: boolean
  fullscreen?: boolean
  /** @default true */
  showFooter?: boolean
  /** @default true */
  showCancel?: boolean
  cancelText?: string
  confirmText?: string
  modelValue?: boolean
}
export type ZModalEmits = {
  open: () => void
  close: () => void
  cancel: () => void
  confirm: () => void
  'update:modelValue': (value: boolean) => void
}
export declare const ZModal: ZComponent<ZModalProps, ZModalEmits>

/** ZDrawer 复用 ZModal，模板固定 `mode="drawer"`。 */
export type ZDrawerProps = Omit<ZModalProps, 'mode'>
export declare const ZDrawer: ZComponent<ZDrawerProps, ZModalEmits>

/* ZMessage */
export interface ZMessageProps {
  message?: string | Record<string, any>
  type?: MessageType
  /** 是否加粗（对应 `is-bold` 类）。缺省时读取全局上下文 zenless.isBold。 */
  isBold?: boolean
}
/**
 * 消息组件。packages/index.js 与 packages/message/index.js 均已具名导出 ZMessage，
 * 注册插件后也可在模板中直接使用 <ZMessage>。
 */
export declare const ZMessage: ZComponent<ZMessageProps>

/* ZProgress */
export interface ZProgressProps {
  /** 文档约定值：'circle' 显示环形进度；缺省为条形。 */
  type?: string
  size?: number | string
  percent?: number
  /** 内置颜色名（zenlessColors）或任意 CSS 颜色值。 */
  color?: string
  /** 是否启用黄绿渐变填充。 */
  gradient?: boolean
}
export declare const ZProgress: ZComponent<ZProgressProps>

/* ZTable / ZTableColumn */
export interface ZTableProps {
  data?: any[]
  /** @default true */
  border?: boolean
  emptyText?: string
}
export declare const ZTable: ZComponent<ZTableProps>

export interface ZTableColumnProps {
  prop?: string
  label?: string
  width?: string | number
}
export declare const ZTableColumn: ZComponent<ZTableColumnProps>

/* ZForm / ZFormItem */
export interface ZFormProps {
  inline?: boolean
  labelWidth?: string | number
  labelPosition?: FormLabelPosition
}
export declare const ZForm: ZComponent<ZFormProps>

export interface ZFormItemProps {
  label?: string
  required?: boolean
  labelWidth?: string | number
}
export declare const ZFormItem: ZComponent<ZFormItemProps>

/* ZPattern */
export interface ZPatternProps {
  type?: PatternType
}
export declare const ZPattern: ZComponent<ZPatternProps>

/* ZScrollbar */
export interface ZScrollbarFixedAxis {
  x?: boolean
  y?: boolean
}
export interface ZScrollbarProps {
  /** @default { y: true } */
  fixed?: boolean | ZScrollbarFixedAxis
  hideScroll?: boolean
  /** @default true */
  resizable?: boolean
}
/** 通过 defineExpose 暴露的滚动容器引用（模板 ref 上取到的 `scrollTarget`）。 */
export interface ZScrollbarExposed {
  readonly scrollTarget: HTMLElement | null
}
export declare const ZScrollbar: DefineComponent<
  ZScrollbarProps,
  ZScrollbarExposed,
  {},
  {},
  {},
  {},
  {},
  {}
>

/* -------------------------------------------------------------------------- */
/* 全局组件注册（供 Blog 等模板不 import 直接使用）                              */
/* -------------------------------------------------------------------------- */

declare module 'vue' {
  export interface GlobalComponents {
    ZScrollbar: typeof ZScrollbar
    ZIcon: typeof ZIcon
    ZButton: typeof ZButton
    ZLink: typeof ZLink
    ZCollapse: typeof ZCollapse
    ZCollapseItem: typeof ZCollapseItem
    ZMenu: typeof ZMenu
    ZMenuItem: typeof ZMenuItem
    ZSubMenu: typeof ZSubMenu
    ZBacktop: typeof ZBacktop
    ZTag: typeof ZTag
    ZBadge: typeof ZBadge
    ZTabs: typeof ZTabs
    ZTabPanel: typeof ZTabPanel
    ZTooltip: typeof ZTooltip
    ZRadio: typeof ZRadio
    ZRadioGroup: typeof ZRadioGroup
    ZRadioButton: typeof ZRadioButton
    ZCheckbox: typeof ZCheckbox
    ZCheckboxGroup: typeof ZCheckboxGroup
    ZCheckboxButton: typeof ZCheckboxButton
    ZSlider: typeof ZSlider
    ZSwitch: typeof ZSwitch
    ZInput: typeof ZInput
    ZTextarea: typeof ZTextarea
    ZSelect: typeof ZSelect
    ZOption: typeof ZOption
    ZDropdown: typeof ZDropdown
    ZDropdownItem: typeof ZDropdownItem
    ZPagination: typeof ZPagination
    ZCard: typeof ZCard
    ZModal: typeof ZModal
    ZDrawer: typeof ZDrawer
    ZMessage: typeof ZMessage
    ZProgress: typeof ZProgress
    ZTable: typeof ZTable
    ZTableColumn: typeof ZTableColumn
    ZForm: typeof ZForm
    ZFormItem: typeof ZFormItem
    ZPattern: typeof ZPattern
  }
}
