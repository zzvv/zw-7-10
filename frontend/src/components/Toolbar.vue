<template>
  <div class="toolbar">
    <div class="toolbar-left">
      <span class="logo">DataV 设计器</span>
    </div>
    <div class="toolbar-center">
      <el-button-group>
        <el-tooltip content="撤销 Ctrl+Z" placement="bottom">
          <el-button size="small" @click="store.undo" :disabled="!canUndo">
            <el-icon><Arrow-Left /></el-icon> 撤销
          </el-button>
        </el-tooltip>
        <el-tooltip content="重做 Ctrl+Shift+Z" placement="bottom">
          <el-button size="small" @click="store.redo" :disabled="!canRedo">
            <el-icon><Arrow-Right /></el-icon> 重做
          </el-button>
        </el-tooltip>
      </el-button-group>
      <el-divider direction="vertical" />
      <el-tooltip content="复制 Ctrl+C" placement="bottom">
        <el-button size="small" @click="copyWidget" :disabled="store.selectedIds.length === 0">
          <el-icon><CopyDocument /></el-icon> 复制
        </el-button>
      </el-tooltip>
      <el-tooltip content="粘贴 Ctrl+V" placement="bottom">
        <el-button size="small" @click="pasteWidget" :disabled="!store.hasClipboard">
          <el-icon><Document-Copy /></el-icon> 粘贴
        </el-button>
      </el-tooltip>
      <el-tooltip content="删除 Delete" placement="bottom">
        <el-button size="small" @click="deleteWidget" :disabled="store.selectedIds.length === 0">
          <el-icon><Delete /></el-icon> 删除
        </el-button>
      </el-tooltip>
      <el-divider direction="vertical" />
      <el-tooltip content="置顶 Ctrl+]" placement="bottom">
        <el-button size="small" @click="bringToFront" :disabled="store.selectedIds.length === 0">
          <el-icon><Top /></el-icon> 置顶
        </el-button>
      </el-tooltip>
      <el-tooltip content="置底 Ctrl+[" placement="bottom">
        <el-button size="small" @click="sendToBack" :disabled="store.selectedIds.length === 0">
          <el-icon><Bottom /></el-icon> 置底
        </el-button>
      </el-tooltip>
      <el-divider direction="vertical" />
      <el-tooltip content="全选 Ctrl+A" placement="bottom">
        <el-button size="small" @click="store.selectAll" :disabled="store.widgets.length === 0">
          <el-icon><Select /></el-icon> 全选
        </el-button>
      </el-tooltip>
      <el-button size="small" @click="clearAll">
        <el-icon><Circle-Close /></el-icon> 清空
      </el-button>
    </div>
    <div class="toolbar-right">
      <span class="scale-label">缩放</span>
      <el-slider v-model="store.scale" :min="0.25" :max="1.5" :step="0.05" style="width: 120px; margin: 0 12px" />
      <span class="scale-val">{{ Math.round(store.scale * 100) }}%</span>
      <el-divider direction="vertical" />
      <el-tooltip content="快捷键帮助 Ctrl+/" placement="bottom">
        <el-button size="small" @click="$emit('show-shortcuts')">
          <el-icon><Question-Filled /></el-icon>
        </el-button>
      </el-tooltip>
      <el-button size="small" type="primary" @click="preview">
        <el-icon><View /></el-icon> 预览
      </el-button>
      <el-button size="small" type="success" @click="exportJSON">
        <el-icon><Download /></el-icon> 导出
      </el-button>
      <el-upload
        action=""
        :auto-upload="false"
        :show-file-list="false"
        :on-change="handleImport"
        style="display:inline-block; margin-left:8px"
      >
        <el-button size="small">
          <el-icon><Upload /></el-icon> 导入
        </el-button>
      </el-upload>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useEditorStore } from '../stores/editor.js'
import {
  ArrowLeft, ArrowRight, CopyDocument, DocumentCopy, Delete,
  CircleClose, View, Download, Upload, Top, Bottom, Select, QuestionFilled
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

defineEmits(['show-shortcuts'])

const store = useEditorStore()
const router = useRouter()

const canUndo = computed(() => store.historyIndex > 0)
const canRedo = computed(() => store.historyIndex < store.history.length - 1)

function copyWidget() {
  store.copy()
  if (store.selectedIds.length) ElMessage.success('已复制 ' + store.selectedIds.length + ' 个组件')
}

function pasteWidget() {
  if (!store.hasClipboard) return
  store.paste()
  ElMessage.success('已粘贴')
}

function deleteWidget() {
  for (const id of [...store.selectedIds]) {
    store.removeWidget(id)
  }
}

function bringToFront() {
  if (store.selectedIds.length === 0) return
  store.snapshot()
  store.bringToFront()
}

function sendToBack() {
  if (store.selectedIds.length === 0) return
  store.snapshot()
  store.sendToBack()
}

function clearAll() {
  ElMessageBox.confirm('确定清空画布吗？', '提示', { type: 'warning' }).then(() => {
    store.clearCanvas()
    ElMessage.success('已清空')
  }).catch(() => {})
}

function preview() {
  localStorage.setItem('datav_preview', store.exportJSON())
  window.open('/preview', '_blank')
}

function exportJSON() {
  const blob = new Blob([store.exportJSON()], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'datav-project.json'
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

function handleImport(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      store.importJSON(e.target.result)
      ElMessage.success('导入成功')
    } catch (err) {
      ElMessage.error('导入失败：' + err.message)
    }
  }
  reader.readAsText(file.raw)
}
</script>

<style scoped>
.toolbar {
  height: 48px;
  background: #1b2838;
  border-bottom: 1px solid #2a3b4d;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}
.logo {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}
.toolbar-center, .toolbar-right {
  display: flex;
  align-items: center;
}
.scale-label { font-size: 12px; color: #8899aa; }
.scale-val { font-size: 12px; color: #ccddee; width: 40px; text-align: right; }
</style>
