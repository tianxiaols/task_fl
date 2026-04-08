# 🚀 部署指南 - 前后端分离部署

## 架构说明

```
前端（静态托管）  →  后端API（云服务器）
   CDN加速            8.138.47.118:3000
```

## 📦 一、后端部署（云服务器）

### 1. 连接服务器

```bash
# Windows 使用 PowerShell 或 SSH 客户端
ssh root@8.138.47.118
```

### 2. 安装 Node.js

#### CentOS/RHEL:
```bash
# 安装 Node.js 18.x
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 验证安装
node -v  # 应显示 v18.x.x
npm -v
```

#### Ubuntu/Debian:
```bash
# 安装 Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node -v
npm -v
```

### 3. 安装 PM2（进程管理器）

```bash
sudo npm install -g pm2

# 设置开机自启
pm2 startup
```

### 4. 上传后端代码

**方法1: 使用 SCP（推荐）**

在本地电脑执行：
```bash
# 只上传必要的后端文件
scp -r package.json package-lock.json server.js embedding.js api-config.js root@8.138.47.118:/www/wwwroot/legal-ai-backend/

# 上传 node_modules（如果没有）
# 或者更好的方式：上传后在服务器上 npm install
scp package.json package-lock.json root@8.138.47.118:/www/wwwroot/legal-ai-backend/
```

**方法2: 使用 Git**
```bash
# 在服务器上
cd /www/wwwroot
git clone 你的仓库地址 legal-ai-backend
cd legal-ai-backend
```

### 5. 安装依赖

```bash
cd /www/wwwroot/legal-ai-backend
npm install --production
```

### 6. 配置环境变量

创建 `.env` 文件：
```bash
nano .env
```

添加以下内容：
```env
PORT=3000
NODE_ENV=production
```

### 7. 启动服务

```bash
# 使用 PM2 启动
pm2 start server.js --name legal-ai-backend

# 查看日志
pm2 logs legal-ai-backend

# 查看状态
pm2 status

# 保存进程列表
pm2 save
```

### 8. 配置防火墙

```bash
# 开放 3000 端口
# CentOS/RHEL
sudo firewall-cmd --zone=public --add-port=3000/tcp --permanent
sudo firewall-cmd --reload

# Ubuntu/Debian
sudo ufw allow 3000/tcp
sudo ufw reload

# 或使用云服务商控制台开放端口
```

### 9. 测试后端

```bash
# 在服务器上测试
curl http://localhost:3000/api/health

# 在本地测试
curl http://8.138.47.118:3000/api/health
```

## 🎨 二、前端部署（静态托管）

### 方案1: 腾讯云静态网站托管（推荐）

#### 优点
- ✅ 国内访问快
- ✅ CDN 加速
- ✅ 免费额度充足
- ✅ 自带 HTTPS

#### 步骤

1. **准备前端文件**
   ```bash
   # 在本地项目根目录
   # 创建构建目录
   mkdir dist
   
   # 复制前端文件到 dist
   xcopy *.html dist\
   xcopy *.css dist\
   xcopy *.js dist\
   xcopy assets dist\assets\ /E
   xcopy models dist\models\ /E
   xcopy phrase-library.json dist\
   xcopy api-config.js dist\
   xcopy tesseract-lang dist\tesseract-lang\ /E
   ```

2. **上传到腾讯云 COS**
   - 登录腾讯云控制台
   - 创建 COS 存储桶
   - 开启静态网站托管
   - 上传 `dist` 目录下的所有文件
   - 配置域名和 HTTPS

3. **配置 CDN 加速**（可选）
   - 在腾讯云控制台开通 CDN
   - 配置加速域名
   - 设置缓存规则

### 方案2: Vercel（免费）

#### 步骤

1. **安装 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **部署**
   ```bash
   # 在项目根目录
   vercel --prod
   ```

3. **配置域名**（可选）
   - 在 Vercel 控制台添加自定义域名

### 方案3: Netlify（免费）

#### 步骤

1. **创建 netlify.toml**
   ```toml
   [build]
     publish = "."
   
   [[redirects]]
     from = "/api/*"
     to = "http://8.138.47.118:3000/api/:splat"
     status = 200
   ```

2. **部署**
   - 访问 https://app.netlify.com
   - 拖拽项目文件夹到上传区域
   - 或连接 Git 仓库自动部署

### 方案4: GitHub Pages（免费）

#### 步骤

1. **创建 GitHub 仓库**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/你的用户名/legal-ai.git
   git push -u origin main
   ```

2. **开启 GitHub Pages**
   - 进入仓库 Settings → Pages
   - Source 选择 `main` 分支
   - 保存并等待部署

## 🔧 三、配置说明

### API 配置文件 (api-config.js)

```javascript
const API_CONFIG = {
    DEV_API_BASE: 'http://localhost:3000',
    PROD_API_BASE: 'http://8.138.47.118:3000',
    
    get API_BASE() {
        if (window.location.hostname === 'localhost' || 
            window.location.hostname === '127.0.0.1') {
            return this.DEV_API_BASE;
        }
        return this.PROD_API_BASE;
    }
};
```

### 环境变量说明

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| PORT | 服务器端口 | 3000 |
| NODE_ENV | 运行环境 | development |

## 📋 四、部署检查清单

### 后端检查

- [ ] Node.js 已安装
- [ ] PM2 已安装并配置开机自启
- [ ] 后端代码已上传
- [ ] 依赖已安装 (npm install)
- [ ] 环境变量已配置
- [ ] 服务已启动 (pm2 start)
- [ ] 防火墙已开放 3000 端口
- [ ] API 可访问 (curl http://8.138.47.118:3000/api/health)

### 前端检查

- [ ] api-config.js 已配置正确的后端地址
- [ ] 所有静态文件已上传
- [ ] 静态托管服务已配置
- [ ] HTTPS 已启用（推荐）
- [ ] CDN 已配置（可选）
- [ ] 前端页面可访问

## 🛠️ 五、常见问题

### 1. 后端无法访问

```bash
# 检查服务是否运行
pm2 status

# 查看日志
pm2 logs legal-ai-backend

# 检查端口是否开放
netstat -tunlp | grep 3000

# 测试本地访问
curl http://localhost:3000/api/health
```

### 2. 前端无法调用后端

- 检查 `api-config.js` 中的 `PROD_API_BASE` 是否正确
- 检查浏览器控制台是否有 CORS 错误
- 确认后端已启用 CORS（server.js 中已有）

### 3. 文件上传失败

- 检查 `uploads` 目录是否存在
- 检查服务器磁盘空间
- 查看后端日志

## 🔄 六、更新部署

### 更新后端

```bash
# 在服务器上
cd /www/wwwroot/legal-ai-backend
git pull  # 如果使用 Git
# 或重新上传文件

npm install --production
pm2 restart legal-ai-backend
```

### 更新前端

重新上传修改后的静态文件到托管平台即可。

## 📊 七、监控与维护

### 查看后端日志

```bash
pm2 logs legal-ai-backend

# 实时查看
pm2 logs legal-ai-backend --lines 100
```

### 监控性能

```bash
pm2 monit
```

### 备份数据

```bash
# 备份 uploads 目录
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz uploads/

# 备份到本地
scp root@8.138.47.118:/www/wwwroot/legal-ai-backend/uploads-backup-*.tar.gz ./
```

## 🎯 八、推荐的完整部署流程

### 第一次部署

1. **后端部署**
   ```bash
   # 在本地
   scp -r package.json package-lock.json server.js embedding.js api-config.js root@8.138.47.118:/www/wwwroot/legal-ai-backend/
   
   # 在服务器
   ssh root@8.138.47.118
   cd /www/wwwroot/legal-ai-backend
   npm install --production
   pm2 start server.js --name legal-ai-backend
   pm2 save
   ```

2. **前端部署**
   - 选择静态托管平台（推荐腾讯云）
   - 上传所有前端文件
   - 配置域名和 HTTPS

### 后续更新

1. **更新后端**
   ```bash
   # 重新上传修改的文件
   scp server.js root@8.138.47.118:/www/wwwroot/legal-ai-backend/
   
   # 重启服务
   ssh root@8.138.47.118
   pm2 restart legal-ai-backend
   ```

2. **更新前端**
   - 直接重新上传修改的文件

## 📞 技术支持

如有问题，请检查：
1. 后端日志: `pm2 logs legal-ai-backend`
2. 浏览器控制台
3. 网络请求（浏览器开发者工具 Network 标签）
