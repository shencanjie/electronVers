/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-23 13:36:43
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-23 20:37:39
 * @FilePath: \jinjieDemo\src\main\index.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// src/main/main.js

import { registerIpcHandlers } from './ipcHandlers'
import { createMainWindow } from './windowManager'
import { initWebviewSession } from './sessionManager'
import { registerContextMenu } from './contextMenu'
import { AppConstants } from './constants'

const { app, BrowserWindow } = require('electron')



registerIpcHandlers()
/**
 * 应用初始化主流程
 */
async function initApp() {
  try {
    // 1. 注册全局事件（IPC）

    registerContextMenu()

    // 2. 等待 app 就绪
    await app.whenReady()
    await Promise.all([
      initWebviewSession(
        AppConstants.DEFAULT_PROXY_RULES.proxy1.partition,
        AppConstants.DEFAULT_PROXY_RULES.proxy1.proxyType,
        AppConstants.DEFAULT_PROXY_RULES.proxy1.host,
        AppConstants.DEFAULT_PROXY_RULES.proxy1.port,
        true
      ), // 带扩展
      initWebviewSession(
        AppConstants.DEFAULT_PROXY_RULES.proxy2.partition,
        AppConstants.DEFAULT_PROXY_RULES.proxy2.proxyType,
        AppConstants.DEFAULT_PROXY_RULES.proxy2.host,
        AppConstants.DEFAULT_PROXY_RULES.proxy2.port,
        false
      ) // 不带扩展
    ])

    // 4. 创建主窗口
    await createMainWindow()

    // 5. 处理 app 激活事件（macOS）
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow()
      }
    })

    // 6. 处理所有窗口关闭事件（macOS 除外）
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit()
      }
    })

    console.log(`[应用主流程] 应用初始化完成，已启动`)
  } catch (err) {
    console.error(`[应用主流程] 应用初始化失败：`, err)
    app.quit() // 初始化失败时退出应用
  }
}

// 启动应用
initApp()
