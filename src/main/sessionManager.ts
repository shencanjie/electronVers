/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-20 14:45:16
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-23 20:39:34
 * @FilePath: \electron-app\src\main\sessionManager.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { session, Session } from 'electron'
import { AppConstants } from './constants' // 假设你的扩展路径常量

/**
 * 初始化带代理认证的 webview 会话
 * @param partitionName 会话 partition 名称（不含 persist: 前缀）
 * @param proxyProtocol 代理协议（http/https/socks5 等）
 * @param proxyHost 代理 IP 或域名
 * @param proxyPort 代理端口
 * @param proxyUsername 代理认证用户名（可选）
 * @param proxyPassword 代理认证密码（可选）
 * @param ifLoadK 是否加载扩展
 * @returns 初始化后的会话
 */

export const proxyRulesMap = new Map<string, string>()
async function initWebviewSession(
  partitionName: string,
  proxyProtocol: string,
  proxyHost: string,
  proxyPort: number,
  ifLoadK: boolean,
  proxyUsername?: string,
  proxyPassword?: string
): Promise<Session> {
  try {
    // 1. 处理用户名和密码（URL 编码，避免特殊字符）
    const encodedUser = proxyUsername ? encodeURIComponent(proxyUsername) : ''
    const encodedPass = proxyPassword ? encodeURIComponent(proxyPassword) : ''
    // 拼接认证部分（格式：[user]:[pass]@，无认证则为空）
    const authPart = encodedUser || encodedPass ? `${encodedUser}:${encodedPass}@` : ''

    // 2. 生成带认证的 proxyRules
    const proxyRules = `${proxyProtocol}://${authPart}${proxyHost}:${proxyPort}`
    // 示例结果：
    // - 有认证：http://user%40test:pass%21word@192.168.5.23:7890
    // - 无认证：http://192.168.5.23:7890
    const fullPartition = `persist:${partitionName}`
    // 3. 创建持久化会话
    const targetSession: Session = session.fromPartition(`persist:${fullPartition}`)
    console.log('代理ip' + proxyRules)

    // 4. 配置代理（包含认证）
    await targetSession.setProxy({
      proxyRules,
      proxyBypassRules: '' // 不绕过任何域名（所有请求走代理）
    })
    proxyRulesMap.set(fullPartition, proxyRules)
    console.log(`[会话管理] Partition ${partitionName} 代理配置成功（含认证）：${proxyRules}`)

    // 5. 加载扩展（保持原有逻辑）
    if (ifLoadK) {
      await targetSession.extensions.loadExtension(AppConstants.EXTENSION_BASE_PATH)
      console.log(`[会话管理] Partition ${partitionName} 扩展加载成功`)
    }

    return targetSession
  } catch (err) {
    console.error(`[会话管理] Partition ${partitionName} 初始化失败：`, err)
    throw err
  }
}
export { initWebviewSession }
