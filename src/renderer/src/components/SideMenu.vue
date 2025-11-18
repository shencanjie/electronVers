<script setup lang="ts">
import { defineEmits, onMounted, ref } from 'vue'
import { MENU_ITEMS, type MenuItem } from '../config/menu'

const emit = defineEmits<{
  (e: 'open-tab', item: MenuItem): void
}>()

const menuItems = ref<MenuItem[]>([])

function onSelect(key: string) {
  const item = menuItems.value.find((i) => i.key === key)
  if (item) emit('open-tab', item)
}
onMounted(async () => {
  try {
    // // 调用 preload 暴露的方法，获取配置
    // const staticConfig = await window.electronAPI.getStaticConfig()
    menuItems.value = MENU_ITEMS || []
    // 3. 若菜单列表非空，默认选中第一项并触发 select 事件
    if (menuItems.value.length > 0) {
      const firstKey = menuItems.value[0].key
      // 主动调用 select 处理函数，触发事件
      onSelect(firstKey)
    }
  } catch (err) {
    console.error('获取配置失败：', err)
  }
})
</script>

<template>
  <div class="menu-wrap">
    <el-menu :default-active="menuItems[0].key" @select="onSelect" class="el-menu-vertical-demo">
      <el-menu-item v-for="item in MENU_ITEMS" :key="item.key" :index="item.key">
        {{ item.title }}
      </el-menu-item>
    </el-menu>
  </div>
</template>

<style scoped>
.menu-wrap {
  height: 100%;
}
.el-menu-vertical-demo:not(.el-menu--collapse) {
  height: 100%;
  border-right: none;
}
</style>