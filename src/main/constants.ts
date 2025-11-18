/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-20 14:44:13
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-23 16:37:37
 * @FilePath: \electron-app\src\main\constants.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// src/main/constants.ts
import path from 'path'
import os from 'os'

// 扩展路径配置（桌面 -> test-extension02 文件夹）
const EXTENSION_BASE_PATH = path.join(
  os.homedir(), // 用户主目录（如 Windows 的 C:\Users\XXX，Mac 的 /Users/XXX）
  'Desktop',
  'test-extension-copy'
)

const PROXY_TYPE = {
  HTTP: 'http', // HTTP 代理
  HTTPS: 'https', // HTTPS 代理
  SOCKS5: 'socks5', // SOCKS5 代理
  DIRECT: 'direct' // 不使用代理（直连）
}
const DEFAULT_PROXY_RULES = {
  proxy1: {
    partition: 'proxy1',
    proxyType: PROXY_TYPE.HTTP,
    host: '192.168.5.23',
    port: 7890
  },
  proxy2: {
    partition: 'proxy2',
    proxyType: PROXY_TYPE.HTTP,
    host: '192.168.5.25',
    port: 7890
  }
}

interface MenuItem {
  key: string
  title: string
  type: 'web' | 'local'
  url?: string
}
const MENU_ITEMS: MenuItem[] = [
  {
    key: 'home',
    title: '首页（Element Plus）',
    type: 'web',
    url: 'https://element-plus.org/zh-CN/'
  },
  { key: 'vue', title: 'Vue 文档', type: 'web', url: 'https://cn.vuejs.org/' },
  { key: 'baidu', title: '百度', type: 'web', url: 'https://www.baidu.com/' },
  { key: 'proxy', title: '更新代理', type: 'local' }
]
const AppConstants = {
  EXTENSION_BASE_PATH,
  DEFAULT_PROXY_RULES,
  MENU_ITEMS
}

export { AppConstants }
