/*
 * @Author: yujiang yujiang@gmail.com
 * @Date: 2025-10-23 14:31:56
 * @LastEditors: yujiang yujiang@gmail.com
 * @LastEditTime: 2025-10-23 21:10:35
 * @FilePath: \jinjieDemo\src\renderer\src\config\menu.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
export interface MenuItem {
  key: string
  title: string
  type: 'web' | 'local'
  url?: string
  partitionName?: string
}

export const MENU_ITEMS: MenuItem[] = [
  {
    key: '900cha',
    title: '首页',
    type: 'web',
    // url: 'https://element-plus.org/zh-CN/',
    url: 'https://ip.900cha.com/',
    partitionName: 'proxy1'
  },
  {
    key: 'wangyi',
    title: '网页邮箱',
    type: 'web',
    url: 'https://mail.163.com/',
    partitionName: 'proxy1'
  },
  {
    key: 'ip_cn',
    title: 'ip.cn',
    type: 'web',
    // url: 'https://www.baidu.com/',
    url: 'https://ip.cn',
    partitionName: 'proxy2'
  },
  { key: 'proxy', title: '更新代理', type: 'local' }
]