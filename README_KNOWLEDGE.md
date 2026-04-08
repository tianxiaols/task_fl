# 法律AI助手 - 知识库功能

一个轻量级的RAG（检索增强生成）系统，让用户可以自建知识库。

## 功能特性

- ✅ 文档上传（支持 PDF、DOCX、TXT）
- ✅ 自动文本切片
- ✅ 向量化存储（ChromaDB）
- ✅ 语义检索
- ✅ 用户隔离（user_id）
- ✅ 文档管理（查看、删除）

## 技术栈

### 后端
- **Node.js** + **Express**: 轻量级Web服务器
- **ChromaDB**: 向量数据库（本地部署）
- **OpenAI API**: 文本向量化
- **Multer**: 文件上传处理
- **PDF-parse**: PDF解析
- **Mammoth**: DOCX解析

### 前端
- 原生 HTML/CSS/JavaScript
- 拖拽上传
- 实时检索测试

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动 ChromaDB

```bash
# 方法1: 使用 pip 安装
pip install chromadb
chroma run --host localhost --port 8000

# 方法2: 使用 Docker
docker run -p 8000:8000 chromadb/chroma
```

### 3. 启动服务器

```bash
node server.js
```

访问 http://localhost:3000/knowledge.html 即可使用！

## API 文档

### 上传文档

```
POST /api/upload
Content-Type: multipart/form-data

参数:
- file: 文件
- userId: 用户ID
- docName: 文档名称

响应:
{
  "success": true,
  "message": "文档上传成功",
  "data": {
    "fileName": "example.pdf",
    "chunksCount": 10,
    "userId": "user_123"
  }
}
```

### 检索文档

```
POST /api/search
Content-Type: application/json

参数:
{
  "query": "查询内容",
  "userId": "user_123",
  "topK": 3
}

响应:
{
  "success": true,
  "data": {
    "query": "查询内容",
    "results": [
      {
        "content": "文本片段",
        "metadata": {
          "userId": "user_123",
          "docName": "example.pdf",
          "chunkIndex": 0
        },
        "distance": 0.15
      }
    ]
  }
}
```

### 获取知识库列表

```
GET /api/knowledge/:userId

响应:
{
  "success": true,
  "data": [
    {
      "docName": "example.pdf",
      "uploadTime": "2024-01-01T00:00:00.000Z",
      "chunksCount": 10
    }
  ]
}
```

### 删除文档

```
DELETE /api/knowledge/:userId/:docName

响应:
{
  "success": true,
  "message": "文档已删除"
}
```

## 工作流程

1. **上传阶段**:
   - 用户上传文件
   - 解析文件内容
   - 文本切片（默认500字符，重叠50字符）
   - OpenAI向量化
   - 存入ChromaDB（带user_id元数据）

2. **检索阶段**:
   - 用户输入查询
   - 查询文本向量化
   - ChromaDB相似度搜索
   - 返回top-k相关片段
   - 构建prompt发送给AI

## 集成到现有系统

### 在聊天中使用检索

```javascript
async function sendMessageWithKnowledge(message, userId) {
    // 1. 检索相关知识
    const searchResponse = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query: message,
            userId: userId,
            topK: 3
        })
    });
    
    const searchData = await searchResponse.json();
    
    // 2. 构建增强prompt
    let enhancedPrompt = message;
    
    if (searchData.success && searchData.data.results.length > 0) {
        const context = searchData.data.results
            .map(r => r.content)
            .join('\n\n');
        
        enhancedPrompt = `根据以下参考资料回答问题：

${context}

用户问题：${message}`;
    }
    
    // 3. 发送给AI
    const aiResponse = await callAI(enhancedPrompt);
    
    return aiResponse;
}
```

## 成本估算

### OpenAI Embedding API

- 模型: `text-embedding-3-small`
- 价格: $0.02 / 1M tokens
- 中文估算: 约 1500 字符 ≈ 1000 tokens

**示例成本**:
- 上传 100 个文档，每个 10 页 ≈ $0.02
- 每天检索 1000 次 ≈ $0.01

## 性能优化

### 文本切片策略

```javascript
// 按段落切片（更适合法律文档）
function splitByParagraph(text, maxChunkSize = 500) {
    const paragraphs = text.split(/\n\n+/);
    const chunks = [];
    let current = '';
    
    for (const para of paragraphs) {
        if ((current + para).length <= maxChunkSize) {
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

### 本地向量化（离线方案）

如果不想依赖OpenAI，可以使用本地模型：

```javascript
const { pipeline } = require('@xenova/transformers');

// 加载模型（首次需要下载）
const embedder = await pipeline(
    'feature-extraction',
    'Xenova/multilingual-e5-small'
);

// 向量化
function getLocalEmbeddings(texts) {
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

## 故障排除

### ChromaDB 连接失败

```bash
# 检查ChromaDB是否运行
curl http://localhost:8000/api/v1/heartbeat

# 重启ChromaDB
chroma run --host localhost --port 8000
```

### OpenAI API 错误

- 检查 `.env` 文件中的 `OPENAI_API_KEY`
- 确认API额度充足
- 查看服务器日志

### 文件上传失败

- 检查 `uploads/` 目录权限
- 确认文件格式支持
- 查看服务器日志

## 下一步

1. **集成到主聊天**: 在 `app.js` 中添加知识库检索
2. **优化切片**: 根据文档类型调整切片策略
3. **添加更多格式**: 支持 Excel、PPT 等
4. **本地向量化**: 使用 Transformers.js 降低成本

## 许可证

MIT
