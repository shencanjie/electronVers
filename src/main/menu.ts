/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-21 13:30:36
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-23 19:37:45
 * @FilePath: \demo02\electron-app\src\main\menu.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// src/main/menu.ts
import { Menu, app, BrowserWindow } from 'electron'

export function createCustomMenu(mainWindow?: BrowserWindow) {
  // 定义菜单项
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: '文件',
      submenu: [
        {
          label: '新建窗口',
          click: () => {
            // 点击事件：创建新窗口（示例）
            if (mainWindow) {
              const newWindow = new BrowserWindow({
                width: 800,
                height: 600,
                webPreferences: {
                  nodeIntegration: false,
                  contextIsolation: true
                }
              })
              newWindow.loadURL(mainWindow.webContents.getURL())
            }
          },
          accelerator: 'CmdOrCtrl+N' // 快捷键：Ctrl+N 或 Cmd+N
        },
        { type: 'separator' }, // 分隔线
        {
          label: '退出',
          click: () => app.quit(),
          accelerator: 'CmdOrCtrl+Q'
        }
      ]
    },
    {
      label: '视图',
      submenu: [
        {
          label: '刷新',
          click: () => mainWindow?.webContents.reload(),
          accelerator: 'F5'
        },
        {
          label: '开发者工具',
          click: () => mainWindow?.webContents.toggleDevTools(),
          accelerator: 'CmdOrCtrl+Shift+I'
        }
      ]
    }
  ]

  // 构建菜单实例
  const menu = Menu.buildFromTemplate(template)
  console.log('设置应用菜单成功')
  return menu
}
