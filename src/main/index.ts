/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-23 13:36:43
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-11-18 13:42:41
 * @FilePath: \jinjieDemo\src\main\index.ts
 * @Description: 整合自动更新逻辑后的主进程文件
 */

// 引入Electron核心模块（使用import语法）
const { app, BrowserWindow, dialog } = require('electron')
// 引入自动更新相关依赖
import { autoUpdater } from 'electron-updater'
import isDev from 'electron-is-dev'
import log from 'electron-log' // 用于日志输出

// 引入你的原有模块
import { registerIpcHandlers } from './ipcHandlers'
import { createMainWindow } from './windowManager'
import { initWebviewSession } from './sessionManager'
import { registerContextMenu } from './contextMenu'
import { AppConstants } from './constants'

// 注册IPC处理器（保持原有逻辑）
registerIpcHandlers()

/**
 * 设置自动更新事件监听器（只需调用一次）
 */
function setupAutoUpdaterListeners() {
  // 发现可用更新
  autoUpdater.on('update-available', (info) => {
    log.info('发现可用更新:', info.version)
    dialog
      .showMessageBox({
        type: 'info',
        title: '发现更新',
        message: `检测到新版本 ${info.version}，是否立即下载？`,
        buttons: ['下载', '稍后']
      })
      .then(({ response }) => {
        if (response === 0) {
          log.info('用户选择立即下载更新')
          // 开始下载更新
          autoUpdater.downloadUpdate()
        } else {
          log.info('用户选择稍后下载更新')
        }
      })
  })

  // 无可用更新
  autoUpdater.on('update-not-available', (info) => {
    log.info('当前已是最新版本:', info.version)
    // 可选：提示用户当前是最新版本
    // dialog.showMessageBox({ title: '提示', message: '当前已是最新版本' });
  })

  // 下载进度
  autoUpdater.on('download-progress', (progressObj) => {
    const percent = Math.round(progressObj.percent)
    log.info(`下载进度：${percent}%`)
    console.log(`下载进度：${percent}%`)
    // 如需在界面显示进度，可通过IPC发送给渲染进程
    // 例如：mainWindow.webContents.send('update-progress', percent);
  })

  // 更新下载完成
  autoUpdater.on('update-downloaded', (info) => {
    log.info('更新下载完成:', info.version)
    dialog
      .showMessageBox({
        type: 'info',
        title: '更新完成',
        message: '更新已下载完成，是否立即重启应用？',
        buttons: ['立即重启', '稍后重启']
      })
      .then(({ response }) => {
        if (response === 0) {
          log.info('用户选择立即重启')
          autoUpdater.quitAndInstall() // 重启并安装更新
        } else {
          log.info('用户选择稍后重启')
        }
      })
  })

  // 更新错误
  autoUpdater.on('error', (err) => {
    log.error('更新错误:', err)
    dialog.showMessageBox({
      type: 'error',
      title: '更新失败',
      message: `检查更新时出错：${err.message}`
    })
  })

  // 检查更新开始
  autoUpdater.on('checking-for-update', () => {
    log.info('开始检查更新...')
  })
}

/**
 * 检查更新的核心函数
 */
function checkForUpdates() {
  log.info('触发更新检查')
  autoUpdater.checkForUpdates().catch((err) => {
    log.error('检查更新失败:', err)
  })
}

/**
 * 应用初始化主流程
 */
async function initApp() {
  try {
    // 1. 注册右键菜单（保持原有逻辑）
    registerContextMenu()

    // 2. 等待app就绪
    await app.whenReady()

    // 3. 初始化Webview会话（保持原有逻辑）
    await Promise.all([
      initWebviewSession(
        AppConstants.DEFAULT_PROXY_RULES.proxy1.partition,
        AppConstants.DEFAULT_PROXY_RULES.proxy1.proxyType,
        AppConstants.DEFAULT_PROXY_RULES.proxy1.host,
        AppConstants.DEFAULT_PROXY_RULES.proxy1.port,
        true
      ),
      initWebviewSession(
        AppConstants.DEFAULT_PROXY_RULES.proxy2.partition,
        AppConstants.DEFAULT_PROXY_RULES.proxy2.proxyType,
        AppConstants.DEFAULT_PROXY_RULES.proxy2.host,
        AppConstants.DEFAULT_PROXY_RULES.proxy2.port,
        false
      )
    ])

    // 4. 创建主窗口（保持原有逻辑）
    await createMainWindow()

    // 5. 非开发环境下启动更新检查（核心：在窗口创建后触发更新检查）
    if (!isDev) {
      // 配置更新日志
      autoUpdater.logger = log
      log.transports.file.level = 'info'
      
      // 配置 autoUpdater
      autoUpdater.autoDownload = false // 发现更新后不自动下载，等待用户确认
      autoUpdater.autoInstallOnAppQuit = true // 应用退出时自动安装更新
      
      // 设置事件监听器（在检查更新之前）
      setupAutoUpdaterListeners()
      
      // 启动检查更新
      checkForUpdates()
    }

    // 6. 处理macOS激活事件（保持原有逻辑）
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow()
      }
    })

    // 7. 处理窗口关闭事件（保持原有逻辑）
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit()
      }
    })

    console.log(`[应用主流程] 应用初始化完成，已启动`)
  } catch (err) {
    console.error(`[应用主流程] 应用初始化失败：`, err)
    app.quit()
  }
}

// 启动应用
initApp()
