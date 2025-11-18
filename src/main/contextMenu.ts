/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-20 14:54:11
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-20 16:20:10
 * @FilePath: \electron-app\src\main\contextMenu.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// src/main/contextMenu.ts
import { app, Menu, MenuItem, BrowserWindow, WebContents, Event, ContextMenuParams } from 'electron'

/**
 * 注册 webContents 右键菜单（支持 webview 打开控制台）
 */
function registerContextMenu(): void {
  app.on('web-contents-created', (_: Event, webContents: WebContents) => {
    // 监听右键菜单事件（context-menu）
    webContents.on('context-menu', (e: Event, params: ContextMenuParams) => {
      e.preventDefault() // 阻止默认右键菜单

      // 1. 创建自定义右键菜单
      const customMenu = new Menu()

      // 2. 添加“打开控制台”选项（核心功能）
      customMenu.append(
        new MenuItem({
          label: '打开控制台',
          click: () => {
            // 打开当前 webContents（如 webview）的开发者工具（独立窗口模式）
            webContents.openDevTools({ mode: 'detach' })
          }
        })
      )

      // 3. （可选）添加“刷新页面”选项（按需扩展）
      customMenu.append(
        new MenuItem({
          label: '刷新页面',
          click: () => {
            webContents.reload()
          }
        })
      )

      // 4. 在右键点击位置显示菜单
      customMenu.popup({
        window: BrowserWindow.fromWebContents(webContents) as BrowserWindow, // 关联当前窗口
        x: params.x,
        y: params.y
      })
    })
  })

  console.log(`[右键菜单] 右键菜单监听注册完成`)
}

export { registerContextMenu }
