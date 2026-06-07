<template>
  <el-dialog
    v-model="visible"
    title="键盘快捷键"
    width="520px"
    :close-on-click-modal="true"
    append-to-body
    class="shortcuts-dialog"
  >
    <div class="shortcuts-container">
      <div v-for="group in shortcutGroups" :key="group.title" class="shortcut-group">
        <div class="group-title">{{ group.title }}</div>
        <div class="shortcut-list">
          <div v-for="item in group.items" :key="item.desc" class="shortcut-row">
            <span class="shortcut-desc">{{ item.desc }}</span>
            <span class="shortcut-keys">
              <kbd v-for="(k, i) in item.keys" :key="i" class="kbd">{{ k }}</kbd>
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="tip">
      提示：画布操作类快捷键需先点击画布获得焦点；当输入框聚焦时快捷键也会自动禁用，避免误触发
    </div>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: Boolean
})
const emit = defineEmits(['update:modelValue'])

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

const shortcutGroups = [
  {
    title: '编辑操作',
    items: [
      { desc: '撤销', keys: ['Ctrl', 'Z'] },
      { desc: '重做', keys: ['Ctrl', 'Shift', 'Z'] },
      { desc: '复制选中组件', keys: ['Ctrl', 'C'] },
      { desc: '粘贴组件', keys: ['Ctrl', 'V'] },
      { desc: '快速复制（原地复制粘贴）', keys: ['Ctrl', 'D'] },
      { desc: '删除选中组件', keys: ['Delete'] },
      { desc: '全选组件', keys: ['Ctrl', 'A'] },
      { desc: '取消选择', keys: ['Esc'] }
    ]
  },
  {
    title: '层级操作',
    items: [
      { desc: '置顶', keys: ['Ctrl', ']'] },
      { desc: '置底', keys: ['Ctrl', '['] }
    ]
  },
  {
    title: '移动操作',
    items: [
      { desc: '向上移动 1px', keys: ['↑'] },
      { desc: '向下移动 1px', keys: ['↓'] },
      { desc: '向左移动 1px', keys: ['←'] },
      { desc: '向右移动 1px', keys: ['→'] },
      { desc: '向上移动 10px', keys: ['Shift', '↑'] },
      { desc: '向下移动 10px', keys: ['Shift', '↓'] },
      { desc: '向左移动 10px', keys: ['Shift', '←'] },
      { desc: '向右移动 10px', keys: ['Shift', '→'] }
    ]
  },
  {
    title: '其他',
    items: [
      { desc: '显示/隐藏快捷键面板', keys: ['Ctrl', '/'] }
    ]
  }
]
</script>

<style scoped>
.shortcuts-dialog :deep(.el-dialog__body) {
  padding: 8px 20px 20px;
}
.shortcuts-container {
  max-height: 480px;
  overflow-y: auto;
}
.shortcut-group {
  margin-bottom: 16px;
}
.group-title {
  font-size: 13px;
  font-weight: bold;
  color: #409eff;
  padding: 6px 0;
  border-bottom: 1px solid #2a3b4d;
  margin-bottom: 8px;
}
.shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.shortcut-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  font-size: 13px;
}
.shortcut-desc {
  color: #ccddee;
}
.shortcut-keys {
  display: flex;
  gap: 4px;
}
.kbd {
  display: inline-block;
  padding: 2px 8px;
  font-family: Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  line-height: 1.5;
  color: #e0e0e0;
  background: #2a3b4d;
  border: 1px solid #3d5166;
  border-radius: 4px;
  box-shadow: 0 1px 0 #1b2838;
  min-width: 20px;
  text-align: center;
}
.tip {
  font-size: 12px;
  color: #8899aa;
  padding-top: 8px;
  border-top: 1px solid #2a3b4d;
  text-align: center;
}
</style>
