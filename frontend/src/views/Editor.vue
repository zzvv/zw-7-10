<template>
  <div class="editor-page">
    <Toolbar @show-shortcuts="showShortcuts = true" />
    <div class="editor-body">
      <ComponentPanel />
      <Canvas />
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
const showShortcuts = ref(false)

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
  createKeyHandler(['ctrl+z', 'meta+z'], () => store.undo()),
  createKeyHandler(['ctrl+shift+z', 'meta+shift+z', 'ctrl+y', 'meta+y'], () => store.redo()),
  createKeyHandler(['ctrl+c', 'meta+c'], () => {
    store.copy()
    if (store.selectedIds.length) ElMessage.success('已复制 ' + store.selectedIds.length + ' 个组件')
  }),
  createKeyHandler(['ctrl+v', 'meta+v'], () => {
    if (!store.hasClipboard) return
    store.paste()
    ElMessage.success('已粘贴')
  }),
  createKeyHandler(['ctrl+d', 'meta+d'], () => {
    if (store.selectedIds.length === 0) return
    store.duplicate()
    ElMessage.success('已复制')
  }),
  createKeyHandler(['delete', 'backspace'], deleteSelected),
  createKeyHandler(['ctrl+a', 'meta+a'], () => {
    store.selectAll()
  }),
  createKeyHandler(['ctrl+]', 'meta+]'], () => {
    if (store.selectedIds.length === 0) return
    store.snapshot()
    store.bringToFront()
  }),
  createKeyHandler(['ctrl+[', 'meta+['], () => {
    if (store.selectedIds.length === 0) return
    store.snapshot()
    store.sendToBack()
  }),
  createKeyHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowUp', () => moveSelected(0, -1)),
  createKeyHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowDown', () => moveSelected(0, 1)),
  createKeyHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowLeft', () => moveSelected(-1, 0)),
  createKeyHandler(ctx => !ctx.ctrl && !ctx.alt && ctx.key === 'ArrowRight', () => moveSelected(1, 0)),
  createKeyHandler(ctx => ctx.shift && ctx.key === 'ArrowUp', () => moveSelected(0, -10)),
  createKeyHandler(ctx => ctx.shift && ctx.key === 'ArrowDown', () => moveSelected(0, 10)),
  createKeyHandler(ctx => ctx.shift && ctx.key === 'ArrowLeft', () => moveSelected(-10, 0)),
  createKeyHandler(ctx => ctx.shift && ctx.key === 'ArrowRight', () => moveSelected(10, 0)),
  createKeyHandler(['ctrl+/', 'meta+/', '?'], () => {
    showShortcuts.value = true
  }),
  createKeyHandler(['escape'], () => {
    store.selectWidget(null)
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
