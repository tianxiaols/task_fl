# 🚀 快速部署指南（完整版）

## 架构说明

```
┌─────────────────┐         ┌──────────────────────────────┐
│   前端静态托管    │         │        云服务器                │
│  (CDN加速)       │         │   8.138.47.118               │
│                 │         │                              │
│                 │  HTTP   │  ┌──────────────────────┐   │
│                 │ ──────> │  │  Node.js 后端 :3000  │   │
│                 │         │  └──────────┬───────────┘   │
│                 │         │             │               │
│                 │         │             │ localhost     │
│                 │         │             ▼               │
│                 │         │  ┌──────────────────────┐   │
│                 │         │  │  ChromaDB      :8000 │   │
│                 │         │  └──────────────────────┘   │
└─────────────────┘         └──────────────────────────────┘
```

## 服务说明

| 服务 | 端口 | 作用 | 是否对外开放 |
|------|------|------|-------------|
| ChromaDB | 8000 | 向量数据库，用于知识库检索 | ❌ 仅服务器内部 |
| Node.js 后端 | 3000 | API 服务 | ✅ 对外开放 |

**重要：** ChromaDB 必须先启动，后端才能正常工作！

---

## 一键部署

### Windows PowerShell

```powershell
.\deploy-backend.ps1
```

这个脚本会自动：
1. ✅ 安装 Python 和 pip
2. ✅ 安装 ChromaDB
3. ✅ 上传后端文件
4. ✅ 安装 Node.js 依赖
5. ✅ 启动 ChromaDB 服务
6. ✅ 启动 Node.js 后端
7. ✅ 设置开机自启

---

## 手动部署步骤

如果自动脚本失败，可以手动执行以下步骤：

### 步骤 1: 连接服务器

```bash
ssh root@8.138.47.118
```

### 步骤 2: 安装系统依赖

**CentOS/RHEL:**
```bash
yum install -y python3 python3-pip
```

**Ubuntu/Debian:**
```bash
apt-get update
apt-get install -y python3 python3-pip
```

### 步骤 3: 安装 ChromaDB

```bash
pip3 install chromadb
```

### 步骤 4: 启动 ChromaDB

```bash
# 创建数据目录
mkdir -p /www/wwwroot/chroma-data

# 使用 PM2 启动 ChromaDB
pm2 start chroma --name chromadb -- run --host localhost --port 8000 --path /www/wwwroot/chroma-data

# 等待启动
sleep 5

# 测试 ChromaDB
curl http://localhost:8000/api/v2
```

### 步骤 5: 上传后端文件

在本地电脑执行：
```powershell
# Windows PowerShell
scp package.json package-lock.json server.js embedding.js api-config.js root@8.138.47.118:/www/wwwroot/legal-ai-backend/
```

### 步骤 6: 安装后端依赖

```bash
# 回到服务器
cd /www/wwwroot/legal-ai-backend
npm install --production
```

### 步骤 7: 启动后端服务

```bash
# 使用 PM2 启动
pm2 start server.js --name legal-ai-backend

# 保存进程列表
pm2 save
```

### 步骤 8: 验证所有服务

```bash
# 查看服务状态
pm2 status

# 应该看到两个服务都在运行：
# ┌─────┬──────────────────┬─────────┐
# │ id  │ name             │ status  │
# ├─────┼──────────────────┼─────────┤
# │ 0   │ chromadb         │ online  │
# │ 1   │ legal-ai-backend │ online  │
# └─────┴──────────────────┴─────────┘

# 测试 ChromaDB
curl http://localhost:8000/api/v2

# 测试后端 API
curl http://localhost:3000/api/health
```

---

## 前端部署

### 打包前端文件

```powershell
.\build-frontend.ps1
```

### 上传到静态托管

选择一个平台上传 `dist` 目录：

#### 方案 A: 腾讯云（推荐）
1. 访问 https://console.cloud.tencent.com/cos
2. 创建存储桶并开启静态网站托管
3. 上传 `dist` 目录下的所有文件
4. 获取访问域名

#### 方案 B: Vercel（最简单）
```bash
npm install -g vercel
vercel --prod
```

#### 方案 C: Netlify
1. 访问 https://app.netlify.com
2. 拖拽 `dist` 文件夹到上传区域

---

## 常用管理命令

### 查看服务状态

```bash
ssh root@8.138.47.118 "pm2 status"
```

### 查看日志

```bash
# 查看所有日志
ssh root@8.138.47.118 "pm2 logs"

# 查看 ChromaDB 日志
ssh root@8.138.47.118 "pm2 logs chromadb"

# 查看后端日志
ssh root@8.138.47.118 "pm2 logs legal-ai-backend"
```

### 重启服务

```bash
# 重启所有服务
ssh root@8.138.47.118 "pm2 restart all"

# 重启单个服务
ssh root@8.138.47.118 "pm2 restart chromadb"
ssh root@8.138.47.118 "pm2 restart legal-ai-backend"
```

### 停止服务

```bash
ssh root@8.138.47.118 "pm2 stop all"
```

---

## 更新部署

### 更新后端代码

```powershell
# 在本地运行部署脚本即可
.\deploy-backend.ps1
```

### 更新前端代码

```powershell
# 重新打包
.\build-frontend.ps1

# 重新上传到静态托管平台
```

---

## 验证部署成功

### 1. 检查服务状态

```bash
ssh root@8.138.47.118 "pm2 status"
```

应显示两个服务状态为 `online`

### 2. 测试后端 API

```bash
curl http://8.138.47.118:3000/api/health
```

应返回：
```json
{"status":"ok","timestamp":"2026-04-08T..."}
```

### 3. 测试前端

访问你部署的静态网站域名，测试知识库功能：
- 上传文档
- 进行检索

---

## 服务启动顺序

**重要：必须按以下顺序启动**

```
1. ChromaDB (pm2 start chromadb)
   ↓ 等待 5 秒
2. Node.js 后端 (pm2 start legal-ai-backend)
```

如果顺序错误，后端会无法连接 ChromaDB。

---

## 故障排查

### ChromaDB 无法启动

```bash
# 检查 Python
python3 --version

# 检查 ChromaDB 安装
pip3 list | grep chroma

# 重新安装
pip3 uninstall chromadb
pip3 install chromadb
```

### 后端无法连接 ChromaDB

```bash
# 检查 ChromaDB 是否运行
curl http://localhost:8000/api/v2

# 重启 ChromaDB
pm2 restart chromadb

# 等待后再重启后端
sleep 5
pm2 restart legal-ai-backend
```

### 查看错误日志

```bash
ssh root@8.138.47.118 "pm2 logs --err"
```

---

## 文件说明

- `api-config.js` - API 地址配置
- `deploy-backend.ps1` - 一键部署脚本（Windows）
- `build-frontend.ps1` - 前端打包脚本（Windows）
- `CHROMADB-SETUP.md` - ChromaDB 详细配置指南
- `DEPLOYMENT.md` - 完整部署文档

---

## 技术支持

遇到问题？
1. 查看日志: `ssh root@8.138.47.118 "pm2 logs"`
2. 检查服务状态: `ssh root@8.138.47.118 "pm2 status"`
3. 查看浏览器控制台网络请求
