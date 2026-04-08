# 🗄️ ChromaDB 安装和配置指南

## 为什么需要 ChromaDB？

ChromaDB 是一个开源的向量数据库，用于：
- 存储文档的向量表示
- 进行语义相似度检索
- 支持知识库功能

后端服务需要连接到 ChromaDB (localhost:8000) 才能正常工作。

---

## 安装 ChromaDB

### 方法一：使用 Python 安装（推荐）

#### 1. 安装 Python（如果还没有）

**CentOS/RHEL:**
```bash
sudo yum install -y python3 python3-pip
```

**Ubuntu/Debian:**
```bash
sudo apt-get install -y python3 python3-pip
```

#### 2. 安装 ChromaDB

```bash
# 安装 chromadb
pip3 install chromadb

# 或者使用国内镜像加速
pip3 install -i https://pypi.tuna.tsinghua.edu.cn/simple chromadb
```

#### 3. 验证安装

```bash
python3 -c "import chromadb; print(chromadb.__version__)"
```

---

### 方法二：使用 Docker（更简单）

#### 1. 安装 Docker

**CentOS/RHEL:**
```bash
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
```

**Ubuntu/Debian:**
```bash
sudo apt-get install -y docker.io
sudo systemctl start docker
sudo systemctl enable docker
```

#### 2. 启动 ChromaDB 容器

```bash
# 拉取镜像
sudo docker pull chromadb/chroma

# 启动容器
sudo docker run -d \
  --name chromadb \
  -p 8000:8000 \
  -v /www/wwwroot/chroma-data:/chroma/chroma \
  chromadb/chroma

# 查看状态
sudo docker ps | grep chromadb
```

---

## 启动 ChromaDB 服务

### 方法一：直接启动（Python 方式）

```bash
# 创建数据目录
mkdir -p /www/wwwroot/chroma-data

# 启动 ChromaDB 服务
chroma run --host localhost --port 8000 --path /www/wwwroot/chroma-data &

# 查看日志
tail -f nohup.out
```

### 方法二：使用 PM2 管理（推荐）

#### 1. 创建启动脚本

```bash
cat > /www/wwwroot/start-chroma.sh << 'EOF'
#!/bin/bash
chroma run --host localhost --port 8000 --path /www/wwwroot/chroma-data
EOF

chmod +x /www/wwwroot/start-chroma.sh
```

#### 2. 使用 PM2 启动

```bash
pm2 start /www/wwwroot/start-chroma.sh --name chromadb --interpreter bash

# 查看状态
pm2 status

# 保存进程列表
pm2 save
```

### 方法三：使用 Systemd 服务（最稳定）

#### 1. 创建服务文件

```bash
sudo cat > /etc/systemd/system/chromadb.service << 'EOF'
[Unit]
Description=ChromaDB Vector Database
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/www/wwwroot
ExecStart=/usr/local/bin/chroma run --host localhost --port 8000 --path /www/wwwroot/chroma-data
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
```

#### 2. 启动服务

```bash
# 重载 systemd
sudo systemctl daemon-reload

# 启动 ChromaDB
sudo systemctl start chromadb

# 设置开机自启
sudo systemctl enable chromadb

# 查看状态
sudo systemctl status chromadb

# 查看日志
sudo journalctl -u chromadb -f
```

---

## 验证 ChromaDB 是否正常运行

### 1. 检查端口

```bash
netstat -tunlp | grep 8000
```

应显示：
```
tcp  0  0  127.0.0.1:8000  0.0.0.0:*  LISTEN  <PID>/chroma
```

### 2. 测试 API

```bash
# 在服务器上测试
curl http://localhost:8000/api/v2

# 应该返回类似：
# {"nanosecond heartbeat": 1234567890}
```

### 3. 检查进程

```bash
# 使用 PM2
pm2 status

# 或使用 ps
ps aux | grep chroma
```

---

## 完整部署流程（包含 ChromaDB）

### 步骤 1: 安装依赖

```bash
# 更新系统
sudo yum update -y  # CentOS
# 或
sudo apt-get update -y  # Ubuntu

# 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -  # CentOS
sudo yum install -y nodejs
# 或
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -  # Ubuntu
sudo apt-get install -y nodejs

# 安装 Python 和 pip
sudo yum install -y python3 python3-pip  # CentOS
# 或
sudo apt-get install -y python3 python3-pip  # Ubuntu

# 安装 PM2
sudo npm install -g pm2

# 安装 ChromaDB
pip3 install chromadb
```

### 步骤 2: 启动 ChromaDB

```bash
# 创建数据目录
mkdir -p /www/wwwroot/chroma-data

# 使用 PM2 启动
pm2 start chroma --name chromadb -- run --host localhost --port 8000 --path /www/wwwroot/chroma-data

# 或使用 systemd
sudo systemctl start chromadb
sudo systemctl enable chromadb
```

### 步骤 3: 上传后端代码

在本地电脑执行：
```powershell
# Windows PowerShell
scp package.json package-lock.json server.js embedding.js api-config.js root@8.138.47.118:/www/wwwroot/legal-ai-backend/
```

### 步骤 4: 启动后端服务

```bash
# 登录服务器
ssh root@8.138.47.118

# 进入项目目录
cd /www/wwwroot/legal-ai-backend

# 安装依赖
npm install --production

# 启动服务
pm2 start server.js --name legal-ai-backend

# 保存进程列表
pm2 save
pm2 startup
```

### 步骤 5: 验证所有服务

```bash
# 查看所有服务状态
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

## 服务启动顺序

**重要：必须按以下顺序启动服务**

1. **先启动 ChromaDB**（端口 8000）
2. **再启动 Node.js 后端**（端口 3000）

因为后端启动时会尝试连接 ChromaDB。

---

## PM2 管理多个服务

```bash
# 查看所有服务
pm2 status

# 重启所有服务
pm2 restart all

# 重启单个服务
pm2 restart chromadb
pm2 restart legal-ai-backend

# 查看日志
pm2 logs

# 查看单个服务日志
pm2 logs chromadb
pm2 logs legal-ai-backend

# 停止所有服务
pm2 stop all

# 删除所有服务
pm2 delete all

# 保存当前配置
pm2 save
```

---

## 常见问题

### 1. ChromaDB 启动失败

```bash
# 检查端口是否被占用
netstat -tunlp | grep 8000

# 检查 Python 版本
python3 --version

# 检查 ChromaDB 安装
pip3 list | grep chroma

# 重新安装
pip3 uninstall chromadb
pip3 install chromadb
```

### 2. 后端无法连接 ChromaDB

```bash
# 检查 ChromaDB 是否运行
curl http://localhost:8000/api/v2

# 检查后端日志
pm2 logs legal-ai-backend

# 重启 ChromaDB
pm2 restart chromadb
```

### 3. 内存不足

ChromaDB 和 Node.js 都会占用内存，确保服务器至少有 2GB 内存。

```bash
# 查看内存使用
free -h

# 查看各进程内存
pm2 monit
```

---

## 防火墙配置

```bash
# CentOS/RHEL
sudo firewall-cmd --zone=public --add-port=3000/tcp --permanent
sudo firewall-cmd --reload

# Ubuntu/Debian
sudo ufw allow 3000/tcp
sudo ufw reload

# 注意：8000 端口只监听 localhost，不需要对外开放
```

---

## 一键启动脚本

创建一个脚本同时启动两个服务：

```bash
cat > /www/wwwroot/start-all.sh << 'EOF'
#!/bin/bash

echo "启动 ChromaDB..."
pm2 start chroma --name chromadb -- run --host localhost --port 8000 --path /www/wwwroot/chroma-data

sleep 5

echo "启动后端服务..."
cd /www/wwwroot/legal-ai-backend
pm2 start server.js --name legal-ai-backend

echo "保存 PM2 配置..."
pm2 save

echo "所有服务已启动！"
pm2 status
EOF

chmod +x /www/wwwroot/start-all.sh
```

运行：
```bash
./www/wwwroot/start-all.sh
```
