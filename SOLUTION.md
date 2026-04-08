# 🔧 快速解决方案

## 问题
- ChromaDB 服务器使用 v2 API
- chromadb 客户端 1.8.1 使用 v1 API
- 返回 410 Gone 错误

## ✅ 方案1：降级 ChromaDB 服务器（推荐，简单）

### 步骤1：停止当前 ChromaDB
```bash
taskkill /F /IM python.exe /T
```

### 步骤2：安装旧版本 ChromaDB（支持 v1 API）
```bash
pip install chromadb==0.4.15
```

### 步骤3：启动 ChromaDB
```bash
set ANONYMIZED_TELEMETRY=False
chroma run --host localhost --port 8000
```

### 步骤4：启动 Node.js 服务器
```bash
node server.js
```

**或使用一键脚本：**
```bash
start-chroma-v1.bat
```

---

## ✅ 方案2：升级 chromadb 客户端（需要管理员权限）

以管理员身份运行 PowerShell：

```bash
# 设置 npm 缓存到用户目录
npm config set cache "C:\Users\33437\.npm-cache" --global

# 升级 chromadb
cd d:\360MoveData\Users\33437\Desktop\ttt
npm install chromadb@^1.9.4 --registry=https://registry.npmmirror.com

# 重启服务器
node server.js
```

---

## 推荐使用方案1

方案1 更简单，无需管理员权限，只需：
```bash
pip install chromadb==0.4.15
chroma run --host localhost --port 8000
```
