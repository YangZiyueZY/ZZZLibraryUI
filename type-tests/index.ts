/**
 * zenless-ui 类型测试（编译期检查，仅运行 `tsc --noEmit`）。
 *
 * 这里只写“应当通过”的用法；每段末尾用注释列出应当报错的写法（不写入可编译代码）。
 */
import { createApp, h } from 'vue'
import type { Component, DefineComponent } from 'vue'
import ZenlessUI, {
  locale,
  useMessage,
  useZenless,
  ZBacktop,
  ZBadge,
  ZButton,
  ZCard,
  ZCheckbox,
  ZCheckboxButton,
  ZCheckboxGroup,
  ZCollapse,
  ZCollapseItem,
  ZDrawer,
  ZDropdown,
  ZDropdownItem,
  ZForm,
  ZFormItem,
  ZIcon,
  ZInput,
  ZLink,
  ZMenu,
  ZMenuItem,
  ZMessage,
  ZModal,
  ZOption,
  ZPagination,
  ZPattern,
  ZProgress,
  ZRadio,
  ZRadioButton,
  ZRadioGroup,
  ZScrollbar,
  ZSelect,
  ZSlider,
  ZSubMenu,
  ZSwitch,
  ZTabPanel,
  ZTable,
  ZTableColumn,
  ZTabs,
  ZTag,
  ZTextarea,
  ZTooltip
} from 'zenless-ui'
import type {
  Locale,
  LocaleData,
  MessageApi,
  MessageOptions,
  MessageType,
  RadioGroupValue,
  ZenlessColor,
  ZenlessContext,
  ZenlessOptions,
  ZenlessSize,
  ZButtonEmits,
  ZButtonProps,
  ZCheckboxButtonProps,
  ZCheckboxGroupProps,
  ZCheckboxProps,
  ZDrawerProps,
  ZDropdownEmits,
  ZDropdownItemProps,
  ZDropdownProps,
  ZFormProps,
  ZIconProps,
  ZInputEmits,
  ZInputProps,
  ZLinkProps,
  ZMessageProps,
  ZModalEmits,
  ZModalProps,
  ZOptionProps,
  ZPatternProps,
  ZProgressProps,
  ZRadioEmits,
  ZRadioGroupEmits,
  ZRadioGroupProps,
  ZRadioProps,
  ZScrollbarExposed,
  ZSelectProps,
  ZSliderProps,
  ZTableProps,
  ZTagEmits,
  ZTagProps,
  ZTextareaProps,
  ZTooltipProps
} from 'zenless-ui'

/* -------------------------------------------------------------------------- */
/* 编译期断言小工具                                                            */
/* -------------------------------------------------------------------------- */
type Expect<T extends true> = T
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2)
  ? true
  : false
type IsAny<T> = 0 extends 1 & T ? true : false

/* -------------------------------------------------------------------------- */
/* 1. 插件安装与 install 选项                                                  */
/* -------------------------------------------------------------------------- */
const app = createApp({ render: () => null })
app.use(ZenlessUI)
app.use(ZenlessUI, { isBold: true, isItalic: false, locale: locale.zhCn })
app.use(ZenlessUI, { locale: locale.en })

const pluginOptions: ZenlessOptions = {
  isBold: true,
  isItalic: true,
  locale: locale.ja
}
void pluginOptions
// 应当报错（注释示例，不编译）：
// app.use(ZenlessUI, { isBold: 'yes' })      // isBold 必须是 boolean
// app.use(ZenlessUI, { locale: 'zh-cn' })    // locale 必须是 Locale 对象（locale.zhCn）

/* -------------------------------------------------------------------------- */
/* 2. locale 语言包                                                            */
/* -------------------------------------------------------------------------- */
const zhCnLocale: Locale = locale.zhCn
const enData: LocaleData = locale.en.data
const localeKeys: Array<keyof typeof locale> = [
  'de', 'en', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'ru', 'zhCn'
]
type _localeNames = Expect<Equal<Locale['name'], string>>
type _localeDataModal = Expect<Equal<LocaleData['modal'], { cancel: string; confirm: string }>>
type _localeDataKeys = Expect<Equal<keyof LocaleData, 'modal' | 'pagination' | 'select' | 'table'>>
void [zhCnLocale, enData, localeKeys]
// 应当报错：locale.zhCn.data.modal.cancel 是 string，不能赋给 number
// const badLocale: number = locale.zhCn.data.modal.cancel
// 应当报错：locale.zhCN 不存在（大小写敏感，正确写法为 locale.zhCn）
// locale.zhCN

/* -------------------------------------------------------------------------- */
/* 3. useZenless                                                               */
/* -------------------------------------------------------------------------- */
const zenlessCtx = useZenless()
if (zenlessCtx) {
  const bold: boolean = zenlessCtx.isBold
  const italic: boolean = zenlessCtx.isItalic
  const currentLocale: Locale = zenlessCtx.locale
  void [bold, italic, currentLocale]
}
type _useZenlessReturn = Expect<Equal<ReturnType<typeof useZenless>, ZenlessContext | undefined>>
// 应当报错：插件未安装时 useZenless() 可能返回 undefined，直接解引用需判空
// const boldDirectly: boolean = useZenless().isBold

/* -------------------------------------------------------------------------- */
/* 4. useMessage：可调用 + success / warning / error                            */
/* -------------------------------------------------------------------------- */
const message: MessageApi = useMessage()
message('保存成功')
message('保存成功', 'success')
message({ message: '已保存', type: 'success', duration: 1500 })
message({ message: '仅文案' })
message.success('成功')
message.success({ message: '成功', duration: 500 })
message.warning('注意')
message.warning({ message: '注意', duration: 2000 })
message.error('失败')
message.error({ message: '失败', type: 'error' })

const msgOptions: MessageOptions = { message: '提示', type: 'warning', duration: 3000 }
const msgType: MessageType = 'success'
type _messageCall = Expect<Equal<Parameters<MessageApi>[0], string | MessageOptions>>
type _messageCallType = Expect<Equal<Parameters<MessageApi>[1], MessageType | undefined>>
type _messageSuccessArg = Expect<Equal<Parameters<MessageApi['success']>[0], string | MessageOptions>>
type _messageTypes = Expect<Equal<MessageType, 'success' | 'error' | 'warning'>>
void [msgOptions, msgType]
// 应当报错：
// message(123)                              // payload 只能是 string 或 MessageOptions
// message('x', 'info')                      // MessageType 仅 success | error | warning
// message({ message: 123 })                 // MessageOptions.message 必须是 string
// message.success({ message: 'x', duration: '1000' }) // duration 必须是 number

/* -------------------------------------------------------------------------- */
/* 5. 全部组件具名导出（以 packages/index.js 的 components 数组为准，含 ZMessage） */
/* -------------------------------------------------------------------------- */
type ExpectedComponentNames =
  | 'ZScrollbar' | 'ZIcon' | 'ZButton' | 'ZLink' | 'ZCollapse' | 'ZCollapseItem'
  | 'ZMenu' | 'ZMenuItem' | 'ZSubMenu' | 'ZBacktop' | 'ZTag' | 'ZBadge'
  | 'ZTabs' | 'ZTabPanel' | 'ZTooltip' | 'ZRadio' | 'ZRadioGroup' | 'ZRadioButton'
  | 'ZCheckbox' | 'ZCheckboxGroup' | 'ZCheckboxButton' | 'ZSlider' | 'ZSwitch'
  | 'ZInput' | 'ZTextarea' | 'ZSelect' | 'ZOption' | 'ZDropdown' | 'ZDropdownItem'
  | 'ZPagination' | 'ZCard' | 'ZModal' | 'ZDrawer' | 'ZMessage' | 'ZProgress'
  | 'ZTable' | 'ZTableColumn' | 'ZForm' | 'ZFormItem' | 'ZPattern'

const namedExports: Record<ExpectedComponentNames, Component> = {
  ZScrollbar, ZIcon, ZButton, ZLink, ZCollapse, ZCollapseItem,
  ZMenu, ZMenuItem, ZSubMenu, ZBacktop, ZTag, ZBadge,
  ZTabs, ZTabPanel, ZTooltip, ZRadio, ZRadioGroup, ZRadioButton,
  ZCheckbox, ZCheckboxGroup, ZCheckboxButton, ZSlider, ZSwitch,
  ZInput, ZTextarea, ZSelect, ZOption, ZDropdown, ZDropdownItem,
  ZPagination, ZCard, ZModal, ZDrawer, ZMessage, ZProgress,
  ZTable, ZTableColumn, ZForm, ZFormItem, ZPattern
}
void namedExports
// 应当报错：从 'zenless-ui' 导入不存在的组件（如 ZNotExist）会报 TS2305。

/* -------------------------------------------------------------------------- */
/* 6. GlobalComponents 全局组件声明                                            */
/* -------------------------------------------------------------------------- */
type _allGlobalsPresent = Expect<
  Equal<Extract<ExpectedComponentNames, keyof import('vue').GlobalComponents>, ExpectedComponentNames>
>
type _globalButton = Expect<Equal<import('vue').GlobalComponents['ZButton'], typeof ZButton>>
type _globalMessage = Expect<Equal<import('vue').GlobalComponents['ZMessage'], typeof ZMessage>>
type _globalInput = Expect<Equal<import('vue').GlobalComponents['ZInput'], typeof ZInput>>
const globalButtonProps: InstanceType<import('vue').GlobalComponents['ZButton']>['$props'] = {
  type: 'physical',
  size: 'large',
  circle: true,
  hollow: true
}
const globalMessageProps: InstanceType<import('vue').GlobalComponents['ZMessage']>['$props'] = {
  message: '全局消息',
  type: 'warning'
}
const globalRadioProps: InstanceType<import('vue').GlobalComponents['ZRadio']>['$props'] = {
  modelValue: '1',
  value: '1',
  mode: 'radio',
  shape: 'label'
}
void [globalButtonProps, globalMessageProps, globalRadioProps]
// 应当报错：全局组件仍受 props 约束，例如 <ZButton type="unknown" /> 中 type 不是 ZenlessColor。

/* -------------------------------------------------------------------------- */
/* 7. 基础工具类型与组件 props/emits                                           */
/* -------------------------------------------------------------------------- */
type _sizes = Expect<Equal<ZenlessSize, 'extra' | 'large' | 'small' | 'mini'>>
type _colors = Expect<Equal<
  ZenlessColor,
  'default' | 'primary' | 'success' | 'danger' | 'warning' | 'info' | 'ether' | 'fire' | 'electric' | 'ice' | 'physical'
>>

// 7.1 ZButton：Blog 使用的 icon / hollow / circle / native-type / size / type / @click
const buttonProps: ZButtonProps = {
  type: 'physical',
  size: 'large',
  hollow: true,
  circle: true,
  round: false,
  loading: false,
  disabled: false,
  plain: false,
  highlight: false,
  nativeType: 'button',
  icon: 'arrow-bottom'
}
const buttonIconObject: ZButtonProps['icon'] = { error: 'danger' }
const buttonEmits: ZButtonEmits = {
  click(event) {
    event.preventDefault()
  }
}
type _buttonClickArg = Expect<Equal<Parameters<ZButtonEmits['click']>[0], MouseEvent>>
const buttonInstanceProps: InstanceType<typeof ZButton>['$props'] = {
  type: 'physical',
  icon: 'arrow-right',
  onClick: (event: MouseEvent) => {
    void event
  }
}
void [buttonProps, buttonIconObject, buttonEmits, buttonInstanceProps]
// 应当报错：
// const badButton: ZButtonProps = { type: 'unknown' }   // type 必须属于 ZenlessColor
// const badSize: ZButtonProps = { size: 'huge' }       // size 必须属于 ZenlessSize
// const badClick: ZButtonEmits = { click: (e: KeyboardEvent) => {} } // click 参数应为 MouseEvent

// 7.2 Blog 实际用到的 ZDropdown / ZDropdownItem / ZTag / ZLink / ZIcon / ZPattern
const dropdownProps: ZDropdownProps = { trigger: 'click', hideOnCommand: false }
const dropdownEmits: ZDropdownEmits = {
  command: (command) => {
    const value: string | number = command
    void value
  },
  trigger: (visible) => {
    const shown: boolean = visible
    void shown
  }
}
const dropdownItemProps: ZDropdownItemProps = { command: 'jsdelivr' }
const dropdownItemSelectedProps: ZDropdownItemProps = { command: 'jsdelivr', selected: true, disabled: false }
const tagProps: ZTagProps = { size: 'small', type: 'physical', round: false, plain: true, hollow: false, closable: true }
const tagEmits: ZTagEmits = { close: (event) => void event }
const linkProps: ZLinkProps = {
  href: 'https://example.com',
  type: 'physical',
  underline: true,
  highlight: false,
  disabled: false,
  icon: 'arrow-right'
}
const iconProps: ZIconProps = { name: 'arrow-right', size: 16, color: 'physical' }
const patternProps: ZPatternProps = { type: 'stripes' }
void [dropdownProps, dropdownEmits, dropdownItemProps, dropdownItemSelectedProps, tagProps, tagEmits, linkProps, iconProps, patternProps]
// 应当报错：
// const badDropdown: ZDropdownProps = { trigger: 'manual' } // 只能是 hover | click
// const badPattern: ZPatternProps = { type: 'dots' }       // 只能是 stripes | squares | rhombus
// const badTagSize: ZTagProps = { size: 'medium' }         // 只能是 extra | large | small | mini

// 7.3 表单 / 选择 / 展示类组件
const inputProps: ZInputProps = {
  modelValue: 'abc',
  value: 'abc',
  type: 'text',
  size: 'small',
  clearable: true,
  autocomplete: 'off',
  autoSize: true,
  prefixIcon: 'search',
  suffixIcon: 'close',
  textAlign: 'left'
}
const inputEmits: ZInputEmits = {
  focus: (event) => void event,
  blur: (event) => void event,
  change: (value) => { const s: string = value; void s },
  input: (value) => void value,
  clear: (value) => void value,
  'update:modelValue': (value) => void value
}
const textareaProps: ZTextareaProps = { modelValue: '多行', rows: 4, autoSize: true }
const selectProps: ZSelectProps = { modelValue: 'a', placeholder: '请选择', clearable: true, size: 'small', emptyText: '无' }
const optionProps: ZOptionProps = { label: '选项 A', value: 'a', disabled: false }
const radioProps: ZRadioProps = { modelValue: '1', value: '1', mode: 'radio', shape: 'label', indeterminate: false }
const radioEmits: ZRadioEmits = {
  change: (value) => void value,
  'update:modelValue': (value) => void value
}
const radioGroupProps: ZRadioGroupProps = { modelValue: '1', min: 1, max: 3, mode: 'radio' }
const radioGroupEmits: ZRadioGroupEmits = {
  change: (value: RadioGroupValue) => void value,
  'update:modelValue': (value) => void value
}
const sliderProps: ZSliderProps = { min: 0, max: 100, step: 1, modelValue: 42, tooltip: true }
const modalProps: ZModalProps = {
  modelValue: true,
  title: '标题',
  width: 420,
  mask: true,
  maskClosable: false,
  closable: true,
  fullscreen: false,
  showFooter: true,
  showCancel: true,
  cancelText: '取消',
  confirmText: '确认'
}
const modalEmits: ZModalEmits = {
  open: () => {},
  close: () => {},
  cancel: () => {},
  confirm: () => {},
  'update:modelValue': (value) => { const b: boolean = value; void b }
}
const drawerProps: ZDrawerProps = { modelValue: true, title: '抽屉', width: '420px' }
const messageProps: ZMessageProps = { message: '文案', type: 'warning', isBold: true }
const progressProps: ZProgressProps = { percent: 42, type: 'circle', size: 80, color: 'physical', gradient: true }
const formProps: ZFormProps = { inline: false, labelWidth: 100, labelPosition: 'left' }
const tableProps: ZTableProps = { data: [{ id: 1 }], border: true, emptyText: '空' }
const tooltipProps: ZTooltipProps = { content: '提示', placement: 'top-left', visible: false, disabled: false }
void [
  inputProps, inputEmits, textareaProps, selectProps, optionProps, radioProps, radioEmits,
  radioGroupProps, radioGroupEmits, sliderProps, modalProps, modalEmits, drawerProps,
  messageProps, progressProps, formProps, tableProps, tooltipProps
]
// 应当报错：
// const badRadio: ZRadioProps = { mode: 'switch' }             // 只能是 radio | checkbox
// const badModal: ZModalProps = { showFooter: 'yes' }         // 必须是 boolean
// const badRadioEmits: ZRadioEmits = { change: (v: object) => {} } // 参数应为 string | number | boolean

// 7.4 包装组件复用底层 props / emits（ZCheckbox / ZCheckboxGroup / ZCheckboxButton / ZTextarea / ZDrawer）
const checkboxProps: ZCheckboxProps = { modelValue: true, value: 'a', disabled: false, indeterminate: true }
const checkboxButtonProps: ZCheckboxButtonProps = { value: 'a', size: 'small' }
const checkboxGroupProps: ZCheckboxGroupProps = { modelValue: ['a', 'b'], min: 1, max: 2 }
const checkboxEmits: ZRadioEmits = {
  change: (value) => void value,
  'update:modelValue': (value) => void value
}
const checkboxGroupEmits: ZRadioGroupEmits = {
  change: (value) => void value,
  'update:modelValue': (value) => void value
}
void [checkboxProps, checkboxButtonProps, checkboxGroupProps, checkboxEmits, checkboxGroupEmits]
// 应当报错：包装组件固定了底层 mode/shape/type，例如 ZCheckboxProps 不接受 mode。
// const badCheckbox: ZCheckboxProps = { mode: 'checkbox' }

// 7.5 事件与 v-model 的模板写法（TSX / h 调用）
const vnode = h(ZButton, {
  type: 'physical',
  size: 'large',
  onClick: (event: MouseEvent) => {
    event.preventDefault()
  }
})
const inputVNode = h(ZInput, {
  modelValue: 'abc',
  'onUpdate:modelValue': (value: string | number) => {
    void value
  }
})
const selectVNode = h(ZSelect, {
  modelValue: 'a',
  onChange: (value: string | number | boolean) => void value,
  onClear: () => {}
})
void [vnode, inputVNode, selectVNode]

/* -------------------------------------------------------------------------- */
/* 8. 与源码/维护计划的对齐说明与已知差异（类型如实描述，避免“看似通过、运行失效”） */
/* -------------------------------------------------------------------------- */
// 8.1 radio.vue 已补 label prop（[String, Number]），类型同步支持：
const radioWithLabelProps: ZRadioProps = { label: '选项', value: 'a' }
void radioWithLabelProps
// 应当报错：radio.vue 的 label 为 [String, Number]，不接受 boolean
// const badRadioLabel: ZRadioProps = { label: true }

// 8.2 link.vue 的 icon prop 已实际渲染；click 在未 disabled 时始终触发（含 href 场景），
//     类型保持 click: (event: MouseEvent) => void。
type _linkHasIcon = Expect<Equal<'icon' extends keyof ZLinkProps ? true : false, true>>

// 8.3 packages/index.js 与 packages/message/index.js 已具名导出 ZMessage；message.vue 新增 isBold prop。
const messageComponent: Component = ZMessage
void messageComponent

// 8.3.1 新功能 props：ZDropdownItem.selected、ZProgress.gradient 已纳入类型（源码由 feature-dev 实现）。
type _dropdownItemSelected = Expect<Equal<ZDropdownItemProps['selected'], boolean | undefined>>
type _progressGradient = Expect<Equal<ZProgressProps['gradient'], boolean | undefined>>

// 8.3.2 ZIcon props 保持 name/size/color；name 额外支持内置 SVG 回退字形
//       (menu / grid / monitor / users / play / code / chevron)，无需新增 props。
const iconFallbackName: ZIconProps['name'] = 'menu'
void iconFallbackName

// 8.3.3 ZScrollbar 通过 defineExpose 暴露 scrollTarget（HTMLElement | null）。
type _scrollbarExpose = Expect<Equal<InstanceType<typeof ZScrollbar>['scrollTarget'], HTMLElement | null>>

// 8.4 ZLink.type / ZProgress.type / ZModal.mode / ZButton.nativeType 等源码未做 validator，
//     类型按运行时如实保留为 string（文档约定值写在 JSDoc 中），避免误以为会被运行时校验。
const linkTypeAnyString: ZLinkProps['type'] = 'custom'
const progressTypeAnyString: ZProgressProps['type'] = 'circle'
void [linkTypeAnyString, progressTypeAnyString]

/* -------------------------------------------------------------------------- */
/* 9. 防止“声明成 any / 不存在”的兜底断言                                       */
/* -------------------------------------------------------------------------- */
type _buttonNotAny = Expect<Equal<IsAny<typeof ZButton>, false>>
type _localeNotAny = Expect<Equal<IsAny<typeof locale>, false>>
type _messageNotAny = Expect<Equal<IsAny<MessageApi>, false>>
type _useMessageFn = Expect<Equal<typeof useMessage, () => MessageApi>>

export {}
