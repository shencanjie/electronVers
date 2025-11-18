/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-15 12:15:13
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-23 16:40:23
 * @FilePath: \demo02\electron-app\src\preload\index.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
// @ts-ignore (define in dts)
window.api = api
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
    contextBridge.exposeInMainWorld('electronAPI', {
      // 发送更新代理的请求
      updateProxy: (partition, proxyRules) => {
        return ipcRenderer.invoke('update-proxy', { partition, proxyRules })
      },
      // 通知主进程重新加载指定 webview（可选，也可在渲染进程直接操作）
      reloadWebview: (webviewId) => {
        ipcRenderer.send('reload-webview', webviewId)
      },
      clearPartitionCache: (partition) => {
        // 新增：清除缓存的方法
        return ipcRenderer.invoke('clear-partition-cache', partition)
      },
      getSessionInfo: (infoType) => {
        // 向主进程发送请求，等待返回结果（同步/异步均可，这里用异步）
        return ipcRenderer.invoke('get-session-info', infoType)
      },
      // 定义获取配置的方法，内部调用 ipcRenderer 向主进程请求
      getStaticConfig: () => ipcRenderer.invoke('get-static-config'),
      // 新增：获取指定 partition 的代理信息
      getPartitionProxy: (partition: string) => {
        return ipcRenderer.invoke('get-partition-proxy', partition)
      }
    })
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
}
