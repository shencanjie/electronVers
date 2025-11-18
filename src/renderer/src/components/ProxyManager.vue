<script setup lang="ts">
import { ref, computed } from 'vue'
// import { ElMessage } from 'element-plus'
import { MENU_ITEMS } from '../config/menu'

const partition = 'proxy1'
const proxyIp = ref('')
const selectedKey = ref('请选择页面')

const webItems = computed(() => MENU_ITEMS.filter((i) => i.type === 'web'))
const selectedItem = computed(() => webItems.value.find((i) => i.key === selectedKey.value))

async function applyProxy() {
  if (!proxyIp) return alert('请输入代理地址')
  if (!window.electronAPI) {
    console.error('electronAPI 未定义，预加载脚本可能未加载')
    return
  }
  if (!selectedItem.value?.partitionName) {
    console.error('未选中有效的分区，或分区名称不存在')
    return
  }
  if (!selectedItem.value?.key) {
    console.error('key为空')
    return
  }
  // 1. 调用主进程接口更新代理
  const result = await window.electronAPI.updateProxy(
    selectedItem.value.partitionName,
    proxyIp.value
  )
  if (!result.success) {
    return alert(`更新失败: ${result.error}`)
  }
  // 步骤2：清除该webview对应的缓存（关键：初始化登录状态等）
  const clearResult = await window.electronAPI.clearPartitionCache(selectedItem.value.partitionName)
  if (!clearResult.success) {
    alert(`清除缓存失败: ${clearResult.error}`)
    return
  }
  // 2. 重新加载 webview 使新代理生效
  const webview = document.getElementById(selectedItem.value.key)
  if (webview) {
    // webview.reload() // 重新加载后使用新代理
    alert(`代理已更新，webview 已重新加载`)
  }
}
const handleSelectChange = async () => {
  try {
    const result = await window.electronAPI.getPartitionProxy(
      selectedItem.value?.partitionName as string
    )
    if (result.success) {
      proxyIp.value = result.data?.proxyRules as string
      console.log('代理规则：', result.data?.proxyRules) // 如 "http=192.168.5.23:7890"
      console.log('代理key：', result.data?.fullPartition)
    } else {
      console.error('获取失败：', result.error)
    }
  } catch (err) {
    console.error('调用 API 失败：', err)
  }
}
</script>

<template>
  <div class="proxy-layout">
    <el-card shadow="never" class="toolbar">
      <div class="toolbar-row one-line">
        <div class="info">当前代理</div>
        <el-input v-model="proxyIp" placeholder="http://IP:PORT" class="proxy-input" clearable />
        <el-button type="primary" @click="applyProxy">更新代理并生效</el-button>
        <el-select
          v-model="selectedKey"
          @change="handleSelectChange"
          placeholder="选择要预览的页面"
          class="site-select"
        >
          <el-option
            v-for="item in webItems"
            :key="item.key"
            :label="item.title"
            :value="item.key"
          />
        </el-select>
      </div>
    </el-card>

    <div class="preview">
      <webview
        :id="selectedItem.key"
        v-if="selectedItem"
        :src="selectedItem.url"
        :partition="`persist:${partition}`"
        allowpopups
        style="width: 100%; height: 100%"
      />
      <el-empty v-else description="未选择页面" />
    </div>
  </div>
</template>

<style scoped>
.proxy-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}
.toolbar {
  margin-bottom: 12px;
}
.toolbar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.one-line {
  flex-wrap: nowrap; /* 表单元素排成一行 */
}
.info {
  color: var(--el-text-color-secondary);
}
.proxy-input {
  max-width: 320px;
}
.site-select {
  max-width: 260px;
}
.preview {
  flex: 1;
  width: 100%;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  overflow: hidden;
}
</style>