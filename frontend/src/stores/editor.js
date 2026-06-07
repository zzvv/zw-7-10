import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

function genId() {
  return 'w_' + Date.now() + '_' + Math.floor(Math.random() * 1000)
}

export const useEditorStore = defineStore('editor', () => {
  const canvasWidth = ref(1920)
  const canvasHeight = ref(1080)
  const scale = ref(0.6)
  const widgets = ref([])
  const selectedIds = ref([])
  const history = ref([])
  const historyIndex = ref(-1)
  const clipboard = ref(null)

  const selectedWidgets = computed(() => widgets.value.filter(w => selectedIds.value.includes(w.id)))
  const maxZIndex = computed(() => widgets.value.length ? Math.max(...widgets.value.map(w => w.zIndex)) : 0)
  const minZIndex = computed(() => widgets.value.length ? Math.min(...widgets.value.map(w => w.zIndex)) : 0)
  const hasClipboard = computed(() => clipboard.value !== null && clipboard.value.length > 0)

  function snapshot() {
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }
    history.value.push(JSON.stringify(widgets.value))
    if (history.value.length > 50) history.value.shift()
    else historyIndex.value++
  }

  function addWidget(type, x, y, defaults = {}, skipSnapshot = false) {
    if (!skipSnapshot) snapshot()
    const w = {
      id: genId(),
      type,
      x: x || 50,
      y: y || 50,
      width: defaults.width || 300,
      height: defaults.height || 200,
      rotate: 0,
      zIndex: maxZIndex.value + 1,
      visible: true,
      locked: false,
      props: { ...defaults.props }
    }
    widgets.value.push(w)
    selectedIds.value = [w.id]
    return w
  }

  function updateWidget(id, patch) {
    const w = widgets.value.find(i => i.id === id)
    if (!w) return
    if (patch.x !== undefined) w.x = patch.x
    if (patch.y !== undefined) w.y = patch.y
    if (patch.width !== undefined) w.width = patch.width
    if (patch.height !== undefined) w.height = patch.height
    if (patch.rotate !== undefined) w.rotate = patch.rotate
    if (patch.zIndex !== undefined) w.zIndex = patch.zIndex
    if (patch.visible !== undefined) w.visible = patch.visible
    if (patch.locked !== undefined) w.locked = patch.locked
    if (patch.props) w.props = { ...w.props, ...patch.props }
  }

  function removeWidget(id) {
    snapshot()
    widgets.value = widgets.value.filter(w => w.id !== id)
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  }

  function selectWidget(id, multi = false) {
    if (multi) {
      if (selectedIds.value.includes(id)) {
        selectedIds.value = selectedIds.value.filter(i => i !== id)
      } else {
        selectedIds.value.push(id)
      }
    } else {
      selectedIds.value = id ? [id] : []
    }
  }

  function moveBy(dx, dy) {
    for (const id of selectedIds.value) {
      const w = widgets.value.find(i => i.id === id)
      if (w && !w.locked) {
        w.x += dx
        w.y += dy
      }
    }
  }

  function bringToFront(id) {
    const ids = id ? [id] : selectedIds.value
    let z = maxZIndex.value
    for (const i of ids) {
      const w = widgets.value.find(x => x.id === i)
      if (w) {
        z++
        w.zIndex = z
      }
    }
  }

  function sendToBack(id) {
    const ids = id ? [id] : selectedIds.value
    let z = minZIndex.value
    for (const i of [...ids].reverse()) {
      const w = widgets.value.find(x => x.id === i)
      if (w) {
        z--
        w.zIndex = z
      }
    }
    rebalanceZIndex()
  }

  function rebalanceZIndex() {
    const sorted = [...widgets.value].sort((a, b) => a.zIndex - b.zIndex)
    sorted.forEach((w, idx) => { w.zIndex = idx + 1 })
  }

  function selectAll() {
    selectedIds.value = widgets.value.map(w => w.id)
  }

  function copy() {
    if (selectedIds.value.length === 0) return
    clipboard.value = selectedWidgets.value.map(w => JSON.parse(JSON.stringify(w)))
  }

  function paste() {
    if (!hasClipboard.value) return
    snapshot()
    const newIds = []
    for (const w of clipboard.value) {
      const newWidget = addWidget(w.type, w.x + 20, w.y + 20, {
        width: w.width,
        height: w.height,
        props: JSON.parse(JSON.stringify(w.props))
      }, true)
      newIds.push(newWidget.id)
    }
    selectedIds.value = newIds
  }

  function duplicate() {
    copy()
    paste()
  }

  function undo() {
    if (historyIndex.value > 0) {
      historyIndex.value--
      widgets.value = JSON.parse(history.value[historyIndex.value])
      selectedIds.value = []
    }
  }

  function redo() {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      widgets.value = JSON.parse(history.value[historyIndex.value])
      selectedIds.value = []
    }
  }

  function exportJSON() {
    return JSON.stringify({ canvasWidth: canvasWidth.value, canvasHeight: canvasHeight.value, widgets: widgets.value }, null, 2)
  }

  function importJSON(json) {
    const data = typeof json === 'string' ? JSON.parse(json) : json
    if (data.canvasWidth) canvasWidth.value = data.canvasWidth
    if (data.canvasHeight) canvasHeight.value = data.canvasHeight
    widgets.value = data.widgets || []
    selectedIds.value = []
    snapshot()
  }

  function clearCanvas() {
    snapshot()
    widgets.value = []
    selectedIds.value = []
  }

  // init snapshot
  snapshot()

  return {
    canvasWidth, canvasHeight, scale, widgets, selectedIds, selectedWidgets,
    clipboard, hasClipboard,
    addWidget, updateWidget, removeWidget, selectWidget, moveBy,
    bringToFront, sendToBack, selectAll,
    copy, paste, duplicate,
    undo, redo, exportJSON, importJSON, clearCanvas, snapshot
  }
})
