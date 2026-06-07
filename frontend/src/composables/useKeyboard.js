import { onMounted, onBeforeUnmount } from 'vue'

const INPUT_TAGS = ['INPUT', 'TEXTAREA', 'SELECT']
const EDITABLE_ROLES = ['textbox', 'combobox', 'searchbox', 'spinbutton']

export function isEditableTarget(target) {
  if (!target) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  if (INPUT_TAGS.includes(tag)) {
    if (tag === 'INPUT') {
      const type = (target.type || '').toLowerCase()
      const nonEditableTypes = ['button', 'checkbox', 'radio', 'file', 'submit', 'reset', 'image']
      return !nonEditableTypes.includes(type)
    }
    return true
  }
  if (target.getAttribute && EDITABLE_ROLES.includes(target.getAttribute('role'))) {
    return true
  }
  let el = target
  while (el && el.parentElement) {
    if (el.isContentEditable) return true
    el = el.parentElement
  }
  return false
}

export function useKeyboard(handlers, options = {}) {
  const { enabled = () => true } = options

  function onKeyDown(e) {
    if (!enabled()) return
    if (isEditableTarget(e.target)) return

    const key = e.key
    const ctrl = e.ctrlKey || e.metaKey
    const shift = e.shiftKey
    const alt = e.altKey

    const ctx = { e, target: e.target, key, ctrl, shift, alt }

    const mods = []
    if (ctrl) mods.push('ctrl')
    if (shift) mods.push('shift')
    if (alt) mods.push('alt')
    mods.push(key.toLowerCase())
    ctx.combo = mods.join('+')

    for (const h of handlers) {
      if (h.match(ctx)) {
        e.preventDefault()
        e.stopPropagation()
        h.handle(ctx)
        return
      }
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown, true)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeyDown, true)
  })
}

export function createKeyHandler(matcher, handler) {
  const match = typeof matcher === 'function'
    ? matcher
    : (ctx) => {
        const combo = (Array.isArray(matcher) ? matcher : [matcher]).map(m => m.toLowerCase())
        return combo.includes(ctx.combo) || combo.includes(ctx.key.toLowerCase())
      }
  return { match, handle: handler }
}
