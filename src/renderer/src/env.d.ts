import { AppConstants } from '../../main/constants'

// 声明 electronAPI 类型（保持不变）
interface ElectronAPI {
  // 新增：获取 partition 代理信息的类型
  getPartitionProxy: (partition: string) => Promise<{
    success: boolean
    error?: unknown
    data?: {
      proxyRules: string // 原始代理规则字符串
      fullPartition: string
    }
  }>

  updateProxy: (
    partition: string,
    proxyRules: string
  ) => Promise<{
    success: boolean
    error?: unknown
  }>
  reloadWebview: (webviewId: string) => void
  clearPartitionCache: (partition: string) => Promise<{
    success: boolean
    error?: unknown
  }>
  getSessionInfo: (infoType: string) => Promise<unknown>
  getStaticConfig: () => Promise<typeof AppConstants>
}

// 扩展 <webview> 元素的类型，声明 reload 方法
interface HTMLWebViewElement extends HTMLElement {
  // 声明 reload 方法（Electron webview 原生支持该方法）
  reload: () => void
  // 可选：其他 webview 方法（如 goBack、goForward 等，按需添加）
  // goBack: () => void;
  // goForward: () => void;
}

// 扩展 Window 接口（保持不变）
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
  // 让 TypeScript 识别 HTMLWebViewElement 扩展
  interface HTMLElementTagNameMap {
    webview: HTMLWebViewElement
  }
}

export {}
