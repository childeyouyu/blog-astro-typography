# deploy.ps1
Write-Host "🚀 开始部署博客..." -ForegroundColor Green

# 1. 构建项目
Write-Host "📦 构建项目..." -ForegroundColor Yellow
npm run build

# 2. 检查构建是否成功
if (-not (Test-Path "dist")) {
    Write-Host "❌ 构建失败，dist 目录不存在" -ForegroundColor Red
    exit 1
}

# 3. 上传到服务器（使用 rsync 或 scp）
Write-Host "📤 上传文件到服务器..." -ForegroundColor Yellow

# 方法1：使用 scp（Windows 自带）
# 注意：需要将 root@47.98.137.35 替换为你的服务器信息
scp -r dist/* root@47.98.137.35:/var/www/astro-blog/

# 如果使用密钥文件
# scp -i C:\Users\你的用户名\.ssh\id_rsa -r dist/* root@47.98.137.35:/var/www/astro-blog/

Write-Host "✅ 文件上传完成" -ForegroundColor Green

# 4. 在服务器上设置权限
Write-Host "🔧 设置服务器权限..." -ForegroundColor Yellow
ssh root@47.98.137.35 "chmod -R 755 /var/www/astro-blog && chown -R www-data:www-data /var/www/astro-blog"

# 5. 重载 Nginx
Write-Host "🔄 重载 Nginx..." -ForegroundColor Yellow
ssh root@47.98.137.35 "systemctl reload nginx"

Write-Host "✅ 部署完成！" -ForegroundColor Green
Write-Host "🌐 访问: https://blog-youyu.fun" -ForegroundColor Cyan