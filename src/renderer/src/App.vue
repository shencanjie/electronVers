<script setup lang="ts">
import { onMounted, ref } from 'vue'
import SideMenu from './components/SideMenu.vue'
import ProxyManager from './components/ProxyManager.vue'
import { type MenuItem } from './config/menu'

interface TabItem {
  id: string
  title: string
  type: 'web' | 'local'
  partitionName?: string
  url?: string
}

const tabs = ref<TabItem[]>([])
const activeId = ref('')

function ensureTab(item: MenuItem) {
  const existing = tabs.value.find((t) => t.id === item.key)
  if (!existing) {
    tabs.value.push({
      id: item.key,
      title: item.title,
      type: item.type,
      url: item.url,
      partitionName: item.partitionName
    })
  }
  console.log('tabs', tabs)
  activeId.value = item.key
}

function removeTab(id: string) {
  const idx = tabs.value.findIndex((t) => t.id === id)
  if (idx !== -1) {
    tabs.value.splice(idx, 1)
    if (activeId.value === id) {
      activeId.value = tabs.value[idx - 1]?.id || tabs.value[0]?.id || ''
    }
  }
}

onMounted(async () => {
  try {
    console.log('tabs', tabs)
    // 默认先打开首页
  } catch (err) {
    console.error('获取配置失败：', err)
  }
})
</script>

<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <SideMenu @open-tab="ensureTab" />
    </el-aside>
    <el-main class="main">
      <el-tabs
        v-model="activeId"
        type="card"
        closable
        @tab-remove="removeTab"
        class="tabs"
        style="height: 100%"
      >
        <el-tab-pane v-for="tab in tabs" :key="tab.id" :label="tab.title" :name="tab.id">
          <div class="webview-wrap" v-if="tab.type === 'web'">
            <webview
              :src="tab.url"
              :partition="`persist:${tab.partitionName}`"
              allowpopups
              style="width: 100%; height: 100%"
            ></webview>
          </div>
          <div class="local-wrap" v-else>
            <ProxyManager />
          </div>
        </el-tab-pane>
      </el-tabs>
      <div v-if="tabs.length === 0" class="empty">
        <el-empty description="选择左侧菜单以打开页面" />
      </div>
    </el-main>
  </el-container>
</template>

<style scoped>
.layout {
  height: 100vh;
  overflow: hidden;
}
.aside {
  border-right: 1px solid var(--el-border-color);
}
.main {
  padding: 12px;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0; /* 允许子元素在flex容器内正确收缩 */
}
.tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0; /* 避免内部产生滚动条 */
  width: 100%;
}
:deep(.el-tabs--card) {
  height: 100%;
  width: 100%;
}
:deep(.el-tabs__content) {
  flex: 1;
  display: flex;
  height: 100%;
  overflow: hidden; /* 禁止内容层滚动，交给内部区域处理 */
  min-height: 0;
  width: 100%;
}
:deep(.el-tab-pane) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0; /* 去掉默认内边距，避免缩小内容高度 */
  overflow: hidden;
  min-height: 0;
  width: 100%;
}
.webview-wrap {
  width: 100%;
  flex: 1;
  min-height: 0;
}
.local-wrap {
  width: 100%;
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}
.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
