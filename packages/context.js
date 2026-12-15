import { ref } from 'vue'
import { zhCn } from './locale/index'

const DEFAULT_CONTEXT = {
  isBold: false,
  isItalic: true,
  locale: zhCn
}

export const createZenlessContext = (options = {}) => {
  const context = {
    isBold: DEFAULT_CONTEXT.isBold,
    isItalic: DEFAULT_CONTEXT.isItalic,
    locale: DEFAULT_CONTEXT.locale
  }
  if (options && typeof options === 'object') {
    if ('isBold' in options) context.isBold = !!options.isBold
    if ('isItalic' in options) context.isItalic = !!options.isItalic
    if ('locale' in options) context.locale = options.locale
  }
  return ref(context)
}

const zenlessCtx = createZenlessContext()

export default zenlessCtx
