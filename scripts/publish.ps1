# Electron 应用发布脚本
# 用于打包并发布应用到 GitHub Release

param(
    [string]$Token = "",
    [string]$NewVersion = ""
)

# 颜色输出函数
function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

Write-ColorOutput Yellow "=========================================="
Write-ColorOutput Yellow "  Electron 应用发布工具"
Write-ColorOutput Yellow "=========================================="
Write-Output ""

# 1. 检查 GitHub Token
if ($Token -eq "") {
    if ($env:GH_TOKEN -eq $null -or $env:GH_TOKEN -eq "") {
        Write-ColorOutput Red "错误: 未设置 GitHub Token！"
        Write-Output ""
        Write-Output "请使用以下方式之一设置 Token："
        Write-Output "1. 命令行参数: .\publish.ps1 -Token 'your_token'"
        Write-Output "2. 环境变量: `$env:GH_TOKEN='your_token'"
        Write-Output ""
        Write-Output "获取 Token: https://github.com/settings/tokens"
        exit 1
    }
    Write-ColorOutput Green "✓ 检测到环境变量中的 GitHub Token"
} else {
    $env:GH_TOKEN = $Token
    Write-ColorOutput Green "✓ 使用命令行提供的 GitHub Token"
}

# 2. 读取当前版本号
$packageJsonPath = Join-Path $PSScriptRoot "..\package.json"
if (-Not (Test-Path $packageJsonPath)) {
    Write-ColorOutput Red "错误: 找不到 package.json 文件"
    exit 1
}

$packageJson = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
$currentVersion = $packageJson.version

Write-Output ""
Write-ColorOutput Cyan "当前版本: $currentVersion"
Write-Output ""

# 3. 输入新版本号
if ($NewVersion -eq "") {
    $NewVersion = Read-Host "请输入新版本号 (直接回车保持当前版本)"
    if ($NewVersion -eq "") {
        $NewVersion = $currentVersion
        Write-ColorOutput Yellow "使用当前版本号: $NewVersion"
    }
}

# 验证版本号格式
if ($NewVersion -notmatch '^\d+\.\d+\.\d+$') {
    Write-ColorOutput Red "错误: 版本号格式不正确！应为 x.y.z 格式 (例如: 1.0.5)"
    exit 1
}

# 4. 更新版本号
if ($NewVersion -ne $currentVersion) {
    Write-ColorOutput Yellow "更新版本号: $currentVersion -> $NewVersion"
    $packageJson.version = $NewVersion
    $packageJson | ConvertTo-Json -Depth 100 | Set-Content $packageJsonPath -Encoding UTF8
    Write-ColorOutput Green "✓ 版本号已更新"
} else {
    Write-ColorOutput Yellow "版本号未变更"
}

Write-Output ""
Write-ColorOutput Cyan "=========================================="
Write-ColorOutput Cyan "  开始构建和发布"
Write-ColorOutput Cyan "=========================================="
Write-Output ""

# 5. 确认发布
Write-ColorOutput Yellow "即将发布版本 $NewVersion 到 GitHub"
Write-Output "GitHub 仓库: shencanjie/electronVers"
Write-Output ""
$confirm = Read-Host "确认发布? (y/n)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-ColorOutput Red "已取消发布"
    exit 0
}

# 6. 开始构建
Write-Output ""
Write-ColorOutput Green "开始构建应用..."
Write-Output ""

Set-Location (Join-Path $PSScriptRoot "..")

# 运行构建命令
npm run build:win -- --publish always

if ($LASTEXITCODE -ne 0) {
    Write-Output ""
    Write-ColorOutput Red "✗ 构建失败！"
    exit 1
}

# 7. 完成
Write-Output ""
Write-ColorOutput Green "=========================================="
Write-ColorOutput Green "  发布成功！"
Write-ColorOutput Green "=========================================="
Write-Output ""
Write-Output "版本: $NewVersion"
Write-Output "查看 Release: https://github.com/shencanjie/electronVers/releases/tag/v$NewVersion"
Write-Output ""
Write-ColorOutput Cyan "提示:"
Write-Output "1. 访问上述链接确认 Release 已创建"
Write-Output "2. 确认包含以下文件："
Write-Output "   - jinjiedemo-$NewVersion-setup.exe"
Write-Output "   - latest.yml"
Write-Output "3. 使用旧版本应用测试自动更新功能"
Write-Output ""

# 8. 询问是否打开 Release 页面
$openBrowser = Read-Host "是否在浏览器中打开 Release 页面? (y/n)"
if ($openBrowser -eq "y" -or $openBrowser -eq "Y") {
    Start-Process "https://github.com/shencanjie/electronVers/releases/tag/v$NewVersion"
}
