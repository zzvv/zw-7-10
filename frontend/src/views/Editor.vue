<template>
  <div class="editor-page">
    <Toolbar @show-shortcuts="showShortcuts = true" />
    <div class="editor-body">
      <ComponentPanel />
      <Canvas ref="canvasRef" />
      <PropertyPanel />
    </div>
    <ShortcutsPanel v-model="showShortcuts" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Toolbar from '../components/Toolbar.vue'
import ComponentPanel from '../components/ComponentPanel.vue'
import Canvas from '../components/Canvas.vue'
import PropertyPanel from '../components/PropertyPanel.vue'
import ShortcutsPanel from '../components/ShortcutsPanel.vue'
import { useEditorStore } from '../stores/editor.js'
import { useKeyboard, createKeyHandler } from '../composables/useKeyboard.js'
import { ElMessage } from 'element-plus'

const store = useEditorStore()
const canvasRef = ref(null)
const showShortcuts = ref(false)

function isCanvasFocused() {
  return !!canvasRef.value?.focused
}

function canvasHandler(matcher, handler) {
  const base = createKeyHandler(matcher, handler)
  return {
    match: (ctx) => isCanvasFocused() && base.match(ctx),
    handle: base.handle
  }
}

function deleteSelected() {
  if (store.selectedIds.length === 0) return
  store.snapshot()
  for (const id of [...store.selectedIds]) {
    store.removeWidget(id)
  }
}

function moveSelected(dx, dy) {
  if (store.selectedIds.length === 0) return
  store.snapshot()
  store.moveBy(dx, dy)
}

const handlers = [
  canvasHandler(['ctrl+z', 'meta+z'], () => store.undo()),
  canvasHandler(['ctrl+shift+z', 'meta+shift+z', 'ctrl+y', 'meta+y'], () => store.redo()),
  canvasHandler(['ctrl+c', 'meta+c'], () => {
    store.copy()
    if (store.selectedIds.length) ElMessage.success('已复制 ' + store.selectedIds.length + ' 个组件')
  }),
  canvasHandler(['ctrl+v', 'meta+v'], () => {
    if (!store.hasClipboard) return
    store.paste()
    ElMessage.success('已粘贴')
  }),
  canvasHandler(['ctrl+d', 'meta+d'], () => {
    if (store.selectedIds.length === 0) return
    store.duplicate()
    ElMessage.success('已复制')
  }),
  canvasHandler(['delete', 'backspace'], deleteSelected),
  canvasHandler(['ctrl+a', 'meta+a'], () => {
    store.selectAll()
  }),
  canvasHandler(['ctrl+]', 'meta+]'], () => {
    if (store.selectedIds.length === 0) return
    store.snapshot()
    store.bringToFront()
  }),
  canvasHandler(['ctrl+[', 'meta+['], () => {
    if (store.selectedIds.length === 0) return
    store.snapshot()
    store.sendToBack()
  }),
  canvasHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowUp', () => moveSelected(0, -1)),
  canvasHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowDown', () => moveSelected(0, 1)),
  canvasHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowLeft', () => moveSelected(-1, 0)),
  canvasHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowRight', () => moveSelected(1, 0)),
  canvasHandler(ctx => ctx.shift && ctx.key === 'ArrowUp', () => moveSelected(0, -10)),
  canvasHandler(ctx => ctx.shift && ctx.key === 'ArrowDown', () => moveSelected(0, 10)),
  canvasHandler(ctx => ctx.shift && ctx.key === 'ArrowLeft', () => moveSelected(-10, 0)),
  canvasHandler(ctx => ctx.shift && ctx.key === 'ArrowRight', () => moveSelected(10, 0)),
  createKeyHandler(['ctrl+/', 'meta+/', '?'], () => {
    showShortcuts.value = true
  }),
  createKeyHandler(['escape'], () => {
    if (isCanvasFocused()) {
      store.selectWidget(null)
    }
  })
]

useKeyboard(handlers)
</script>

<style scoped>
.editor-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #0d1b2a;
  color: #e0e0e0;
}
.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}
</style>
