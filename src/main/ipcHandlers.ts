import { ipcMain } from 'electron'
import { AppConstants } from './constants'
import { proxyRulesMap } from './sessionManager'
const { session } = require('electron')

/**
 * 注册所有 IPC 事件监听
 */
function registerIpcHandlers(): void {
  console.log('拆分完毕====')

  // 扩展代理监听
  // ipcMain.handle('get-session-info', async (event, infoType) => {
  //   console.log(event)
  //   // 目标 session（可根据需求切换为 defaultSession 或自定义 partition 会话）
  //   const targetSession = session.defaultSession
  //   // 若需要获取自定义 partition 会话的信息，可改为：
  //   // const targetSession = session.fromPartition('persist:my-partition');
  //   try {
  //     switch (infoType) {
  //       // 示例 1：获取 session 中的 cookies
  //       case 'cookies':
  //         return await targetSession.cookies.get({})

  //       // 示例 2：获取代理配置registerIpcHandlers
  //       case 'proxy':
  //         return await targetSession.getProxy()

  //       // 示例 3：获取会话 ID 和 partition
  //       case 'basic':
  //         return {
  //           sessionId: targetSession.id,
  //           partition: targetSession.partition,
  //           isPersistent: targetSession.isPersistent()
  //         }

  //       // 示例 4：获取已加载的扩展信息（需扩展已加载）
  //       case 'extensions':
  //         // 注意：Electron v22+ 用 session.extensions.getAll()
  //         return targetSession.extensions ? await targetSession.extensions.getAll() : []

  //       default:
  //         return { error: `不支持的信息类型：${infoType}` }
  //     }
  //   } catch (err: unknown) {
  //     return { error: err }
  //   }
  // })

  // 更新代理清除缓存
  ipcMain.handle('clear-partition-cache', async (event, partition) => {
    const fullPartition = `persist:${partition}`
    try {
      console.log(event)
      const targetSession = session.fromPartition(fullPartition)
      // 清除该会话的所有缓存数据（包括Cookie、LocalStorage、缓存文件等）
      await targetSession.clearStorageData({
        storages: [
          'cookies', // 清除Cookie（登录状态主要依赖这个）
          'localstorage', // 清除LocalStorage
          'sessionstorage', // 清除SessionStorage
          'cachestorage', // 清除缓存存储
          'websql', // 清除WebSQL
          'indexdb' // 清除IndexDB
        ]
      })
      console.log(`分区 ${fullPartition} 的缓存已清除`)
      return { success: true }
    } catch (err: unknown) {
      console.error(`清除分区 ${fullPartition} 缓存失败:`, err)
      return { success: false, error: err }
    }
  })

  // 关键：监听渲染进程的“更新代理”请求
  ipcMain.handle('update-proxy', async (event, { partition, proxyRules }) => {
    try {
      const fullPartition = `persist:${partition}`
      // 获取对应分区的 session
      console.log(event)
      const targetSession = session.fromPartition(fullPartition)
      // 更新代理配置
      await targetSession.setProxy({
        proxyRules,
        bypassList: [] // 按需设置绕过列表
      })
      // 关键：同步更新映射表
      proxyRulesMap.set(fullPartition, proxyRules)
      console.log(`分区 ${fullPartition} 代理已更新为: ${proxyRules}`)
      return { success: true }
    } catch (err: unknown) {
      return { success: false, error: err }
    }
  })

  // 监听渲染进程的 "get-app-config" 请求，返回静态常量
  ipcMain.handle('get-static-config', () => {
    // 直接返回配置对象（也可按需过滤敏感信息）
    return AppConstants
  })

  ipcMain.handle('get-partition-proxy', async (_, partition: string) => {
    try {
      // 统一 partition 格式（与存储时一致）
      const fullPartition = `persist:${partition}`

      // 从映射表中获取代理规则
      const proxyRules = proxyRulesMap.get(fullPartition)
      if (!proxyRules) {
        return {
          success: false,
          error: `未找到 partition: ${fullPartition} 的代理规则（可能未初始化）`
        }
      }
      return {
        success: true,
        data: {
          fullPartition,
          proxyRules
        }
      }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err)
      }
    }
  })

  console.log(`[IPC 处理] 所有 IPC 事件监听注册完成`)
}

export { registerIpcHandlers }
