# 知识库功能快速启动指南

## 🚀 5分钟快速开始

### 第一步：安装环境

1. **安装 Node.js** (必需)
   - 下载: https://nodejs.org/
   - 选择 LTS 版本
   - 安装后验证: `node -v`

2. **安装 Python** (知识库功能必需)
   - 下载: https://www.python.org/downloads/
   - 选择 Python 3.8 或更高版本
   - 安装时勾选 "Add Python to PATH"
   - 安装后验证: `python --version`

3. **安装依赖**
   ```bash
   # 安装 Node.js 依赖
   npm install
   
   # 安装 ChromaDB
   pip install chromadb
   ```

### 第二步：启动服务

1. **双击运行** `start-knowledge.bat`

2. **选择选项 1** 启动 ChromaDB（会打开新窗口）

3. **在原窗口选择选项 2** 启动服务器

4. **首次运行会自动打开 .env 文件**，设置你的 OpenAI API Key:
   ```
   OPENAI_API_KEY=sk-your-api-key-here
   ```

### 第三步：使用

1. **访问知识库管理页面**
   - http://localhost:3000/knowledge.html

2. **上传文档**
   - 支持拖拽上传
   - 支持 PDF、DOCX、TXT 格式

3. **测试检索**
   - 在底部测试区域输入查询
   - 查看检索结果

## 🎯 集成到聊天

在聊天页面使用检索功能：

```javascript
// 1. 检索相关知识
const response = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        query: userMessage,
        userId: 'default',
        topK: 3
    })
});

const { data } = await response.json();

// 2. 构建增强 prompt
const context = data.results.map(r => r.content).join('\n\n');
const enhancedPrompt = `
参考资料：
${context}

用户问题：${userMessage}
`;

// 3. 发送给 AI
callAI(enhancedPrompt);
```

## 🔧 常见问题

### 1. ChromaDB 启动失败

**解决方案**:
```bash
# 方法1: 升级 chromadb
pip install --upgrade chromadb

# 方法2: 指定端口
python -m chroma run --host localhost --port 8000
```

### 2. OpenAI API 报错

**检查清单**:
- [ ] .env 文件存在
- [ ] OPENAI_API_KEY 正确设置
- [ ] API Key 有效且有余额
- [ ] 网络可访问 OpenAI API

**测试 API Key**:
```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### 3. 文件上传失败

**检查**:
- uploads 文件夹权限
- 文件大小（默认限制 10MB）
- 文件格式（支持 PDF、DOCX、TXT）

### 4. 检索结果为空

**原因**:
- 知识库中没有文档
- 查询内容与文档不相关
- OpenAI API 未配置

**解决**:
1. 先上传文档
2. 使用文档中包含的关键词测试
3. 检查 API Key 配置

## 🎯 集成到聊天

在 `app.js` 中添加知识库检索：

```javascript
async function sendMessageWithKnowledge(message) {
    // 1. 检索相关知识
    const searchResponse = await fetch('http://localhost:3000/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query: message,
            userId: 'default_user',
            topK: 3
        })
    });
    
    const searchData = await searchResponse.json();
    
    // 2. 构建增强 prompt
    let enhancedPrompt = message;
    
    if (searchData.success && searchData.data.results.length > 0) {
        const context = searchData.data.results
            .map(r => `【参考】${r.content}`)
            .join('\n\n');
        
        enhancedPrompt = `根据以下参考资料回答问题：

${context}

用户问题：${message}`;
    }
    
    // 3. 发送给 AI
    return await callAI(enhancedPrompt);
}
```

## 📚 进阶使用

### 1. 自定义切片策略

编辑 `server.js` 中的 `splitIntoChunks` 函数：

```javascript
// 按段落切片（更适合法律文档）
function splitIntoChunks(text, chunkSize = 1000, overlap = 100) {
    const paragraphs = text.split(/\n\n+/);
    const chunks = [];
    let current = '';
    
    for (const para of paragraphs) {
        if ((current + para).length <= chunkSize) {
            current += para + '\n\n';
        } else {
            if (current) chunks.push(current.trim());
            current = para + '\n\n';
        }
    }
    
    if (current) chunks.push(current.trim());
    return chunks;
}
```

### 2. 使用本地向量化（免费）

安装依赖:
```bash
npm install @xenova/transformers
```

修改 `server.js`:
```javascript
const { pipeline } = require('@xenova/transformers');

let embedder;

async function initEmbedder() {
    embedder = await pipeline(
        'feature-extraction',
        'Xenova/multilingual-e5-small'
    );
}

async function getEmbeddings(texts) {
    if (!embedder) await initEmbedder();
    
    return Promise.all(
        texts.map(async text => {
            const result = await embedder(text, {
                pooling: 'mean',
                normalize: true
            });
            return Array.from(result.data);
        })
    );
}
```

### 3. 批量上传

创建 `batch-upload.js`:
```javascript
const fs = require('fs');
const path = require('path');

async function batchUpload(directory, userId) {
    const files = fs.readdirSync(directory);
    
    for (const file of files) {
        const filePath = path.join(directory, file);
        const formData = new FormData();
        
        formData.append('file', fs.createReadStream(filePath));
        formData.append('userId', userId);
        formData.append('docName', file);
        
        await fetch('http://localhost:3000/api/upload', {
            method: 'POST',
            body: formData
        });
        
        console.log(`已上传: ${file}`);
    }
}

// 使用
batchUpload('./documents', 'user_123');
```

## 🎉 完成！

现在你已经拥有了一个功能完整的知识库系统！

**下一步**:
1. 上传你的法律文档
2. 在聊天中集成检索功能
3. 根据需求调整参数

**需要帮助**？
- 查看 README_KNOWLEDGE.md
- 检查服务器日志
- 访问 ChromaDB 管理界面: http://localhost:8000
