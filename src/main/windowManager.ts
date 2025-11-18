/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-20 14:50:50
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-24 12:47:38
 * @FilePath: \electron-app\src\main\windowManager.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// src/main/windowManager.ts
import { BrowserWindow, Menu, WebPreferences } from 'electron'
import path from 'path'
import url from 'url'
import { createCustomMenu } from './menu'
import icon from '../../resources/icon.png?asset'

/**
 * 创建主窗口
 * @returns 主窗口实例
 */
async function createMainWindow(): Promise<BrowserWindow> {
  try {
    // 1. 定义 webPreferences 配置（显式指定类型，确保配置项类型正确）
    const webPrefs: WebPreferences = {
      nodeIntegration: false, // 禁用 Node 集成（安全最佳实践）
      contextIsolation: true, // 开启上下文隔离（安全最佳实践）
      webviewTag: true, // 允许使用 webview 标签
      sandbox: false,
      // preload 路径：相对于主进程文件（main.js）的路径，需根据实际项目调整
      preload: path.join(__dirname, '../preload/index.js')
    }

    // 2. 创建窗口实例
    const mainWindow: BrowserWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      // show: false,
      // autoHideMenuBar: true,
      backgroundColor: '#ffffff',
      // ...(process.platform === 'linux' ? { icon } : {}),
      icon: icon,
      webPreferences: webPrefs
    })

    // 3. 加载本地渲染进程页面（file 协议）
    const filePath: string = path.join(__dirname, '../renderer/index.html')
    const fileUrl: string = url.format({
      pathname: filePath,
      protocol: 'file:',
      slashes: true
    })

    // 4. 加载页面并处理结果
    await mainWindow.loadURL(fileUrl)
    console.log(`[窗口管理] 主窗口页面加载成功：${filePath}`)

    // 调用自定义菜单函数，传入主窗口实例（可选）
    const customMenu = createCustomMenu(mainWindow)
    // 设置应用菜单
    Menu.setApplicationMenu(customMenu)

    // 5. 打开调试工具（开发环境用）
    // mainWindow.webContents.openDevTools()

    return mainWindow
  } catch (err: unknown) {
    // 明确 err 为 Error 类型，确保安全访问 message 属性
    const error = err as Error
    console.error(`[窗口管理] 主窗口创建/加载失败：`, error)

    // 若加载失败，创建临时窗口显示错误
    const errorWindow: BrowserWindow = new BrowserWindow({ width: 400, height: 300 })
    errorWindow.loadURL(`data:text/html,<h1>页面加载失败</h1><p>${error.message}</p>`)

    throw error
  }
}

export { createMainWindow }
