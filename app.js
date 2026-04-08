// ==================== 全局配置 ====================
const CONFIG = {
    API_URL: 'https://yuanqi.tencent.com/openapi/v1/agent/chat/completions',
    API_KEY: 'eopCjCIR6nMXtrOTTgOdbdUYO8k1tIoi',
    AGENT_ID: '2038806044980806720'
};

// 全局状态
let currentChatId = null;
let conversations = [];
let uploadedFiles = []; // 存储上传的文件信息 {type: 'image'|'file', data: ..., text: ...}

// 3D 场景相关全局变量
let court3DScene = null;
let court3DCamera = null;
let court3DRenderer = null;
let court3DControls = null;
let court3DRaycaster = null;
let court3DMouse = null;
let court3DCharacters = [];
let currentCourtStatements = [];

// DOM 元素
const elements = {
    newChatBtn: document.getElementById('newChatBtn'),
    menuToggle: document.getElementById('menuToggle'),
    chatHistory: document.getElementById('chatHistory'),
    welcomeSection: document.getElementById('welcomeSection'),
    chatSection: document.getElementById('chatSection'),
    messagesContainer: document.getElementById('messagesContainer'),
    messageInput: document.getElementById('messageInput'),
    sendBtn: document.getElementById('sendBtn'),
    sidebar: document.querySelector('.sidebar'),
    imageInput: document.getElementById('imageInput'),
    fileInput: document.getElementById('fileInput'),
    previewContainer: document.getElementById('previewContainer'),
    processingStatus: document.getElementById('processingStatus'),
    editorSidebar: document.getElementById('editorSidebar'),
    editorContent: document.getElementById('editorContent'),
    closeEditorBtn: document.getElementById('closeEditorBtn'),
    clearEditorBtn: document.getElementById('clearEditorBtn'),
    saveDocBtn: document.getElementById('saveDocBtn'),
    savePdfBtn: document.getElementById('savePdfBtn'),
    analysisSidebar: document.getElementById('analysisSidebar'),
    analysisContent: document.getElementById('analysisContent'),
    closeAnalysisBtn: document.getElementById('closeAnalysisBtn'),
    winRateChart: document.getElementById('winRateChart'),
    radarChart: document.getElementById('radarChart'),
    riskList: document.getElementById('riskList'),
    suggestionList: document.getElementById('suggestionList'),
    graphModal: document.getElementById('graphModal'),
    knowledgeGraph: document.getElementById('knowledgeGraph'),
    closeGraphBtn: document.getElementById('closeGraphBtn'),
    // 书架相关
    bookshelfSection: document.getElementById('bookshelfSection'),
    bookshelfGrid: document.getElementById('bookshelfGrid'),
    bookUploadInput: document.getElementById('bookUploadInput'),
    bookReaderSection: document.getElementById('bookReaderSection'),
    currentBookTitle: document.getElementById('currentBookTitle'),
    bookContent: document.getElementById('bookContent'),
    analysisBubbles: document.getElementById('analysisBubbles')
};

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
    initEventListeners();
    loadConversations();
    autoResizeTextarea();

    // 配置PDF.js
    if (typeof pdfjsLib !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
    }
});

// 事件监听
function initEventListeners() {
    elements.newChatBtn.addEventListener('click', createNewChat);
    elements.menuToggle.addEventListener('click', toggleSidebar);
    elements.sendBtn.addEventListener('click', sendMessage);
    elements.imageInput.addEventListener('change', handleImageUpload);
    elements.fileInput.addEventListener('change', handleFileUpload);
    
    // 律师团队按钮
    const lawyerTeamBtn = document.getElementById('lawyerTeamBtn');
    if (lawyerTeamBtn) {
        lawyerTeamBtn.addEventListener('click', () => {
            window.location.href = 'lawyer-team.html';
        });
    }

    // 文档编辑器
    if (elements.closeEditorBtn) {
        elements.closeEditorBtn.addEventListener('click', closeEditor);
    }
    if (elements.clearEditorBtn) {
        elements.clearEditorBtn.addEventListener('click', clearEditor);
    }
    if (elements.saveDocBtn) {
        elements.saveDocBtn.addEventListener('click', saveAsDoc);
    }
    if (elements.savePdfBtn) {
        elements.savePdfBtn.addEventListener('click', saveAsPdf);
    }

    // 分析结果侧边栏
    if (elements.closeAnalysisBtn) {
        elements.closeAnalysisBtn.addEventListener('click', closeAnalysis);
    }

    // 知识图谱弹窗
    if (elements.closeGraphBtn) {
        elements.closeGraphBtn.addEventListener('click', closeKnowledgeGraph);
    }

    // 3D法庭场景弹窗
    const closeCourt3DBtn = document.getElementById('closeCourt3DBtn');
    if (closeCourt3DBtn) {
        closeCourt3DBtn.addEventListener('click', closeCourt3DModal);
    }

    // 点击遮罩关闭弹窗
    if (elements.graphModal) {
        elements.graphModal.addEventListener('click', (e) => {
            if (e.target === elements.graphModal) {
                closeKnowledgeGraph();
            }
        });
    }

    // ESC键关闭弹窗和侧边栏
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeKnowledgeGraph();
            closeAnalysis();
            closeEditor();
            closeCourt3DModal();
        }
    });

    // 文本框自动调整大小
    elements.messageInput.addEventListener('input', autoResizeTextarea);

    // 回车发送
    elements.messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

// 自动调整文本框高度
function autoResizeTextarea() {
    const textarea = elements.messageInput;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

// 切换侧边栏
function toggleSidebar() {
    elements.sidebar.classList.toggle('collapsed');
    elements.sidebar.classList.toggle('active');
}

// 创建新对话
function createNewChat() {
    currentChatId = Date.now().toString();
    const newConversation = {
        id: currentChatId,
        title: '新对话',
        messages: [],
        createdAt: new Date().toISOString()
    };
    conversations.unshift(newConversation);
    saveConversations();
    renderChatHistory();
    showChatSection();
    clearMessages();
    clearFiles();
}

// 显示对话区域
function showChatSection() {
    elements.welcomeSection.style.display = 'none';
    elements.chatSection.style.display = 'block';
}

// 清空消息
function clearMessages() {
    elements.messagesContainer.innerHTML = '';
}

// 清空文件
function clearFiles() {
    uploadedFiles = [];
    renderPreviews();
}

// 渲染历史对话列表
function renderChatHistory() {
    elements.chatHistory.innerHTML = conversations.map(conv => `
        <div class="history-item ${conv.id === currentChatId ? 'active' : ''}" 
             onclick="loadConversation('${conv.id}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
            <span class="history-title">${conv.title}</span>
        </div>
    `).join('');
}

// 加载对话
function loadConversation(chatId) {
    currentChatId = chatId;
    const conversation = conversations.find(c => c.id === chatId);
    if (conversation) {
        showChatSection();
        clearMessages();
        conversation.messages.forEach(msg => {
            addMessage(msg.role, msg.content, false);
        });
        renderChatHistory();
    }
}

// 保存对话到本地存储
function saveConversations() {
    localStorage.setItem('legalAssistantConversations', JSON.stringify(conversations));
}

// 从本地存储加载对话
function loadConversations() {
    const saved = localStorage.getItem('legalAssistantConversations');
    if (saved) {
        conversations = JSON.parse(saved);
        renderChatHistory();
    }
}

// ==================== 文件上传处理 ====================

/**
 * 处理图片上传
 */
async function handleImageUpload(e) {
    const files = Array.from(e.target.files);

    for (const file of files) {
        const reader = new FileReader();
        reader.onload = async (event) => {
            const dataUrl = event.target.result;

            // 添加到上传列表
            const fileObj = {
                type: 'image',
                name: file.name,
                data: dataUrl,
                text: '' // 稍后提取
            };
            uploadedFiles.push(fileObj);
            renderPreviews();

            // 询问用户是否需要OCR识别
            const needOCR = confirm(
                '是否需要识别图片中的文字？\n\n' +
                '⚠️ OCR识别说明：\n' +
                '• 首次使用需下载语言包（约30MB）\n' +
                '• 识别过程需要10-30秒\n' +
                '• 中文识别准确率约70-80%\n\n' +
                '✅ 确定：开始OCR识别\n' +
                '❌ 取消：跳过识别，手动输入（推荐）'
            );

            if (needOCR) {
                // 开始OCR识别
                setProcessingStatus('正在识别图片文字...');
                try {
                    const text = await extractTextFromImage(dataUrl);
                    fileObj.text = text;
                    renderPreviews();
                    
                    // 自动在编辑器中打开识别的文字
                    openTextInEditor(file.name, text);
                } catch (error) {
                    console.error('OCR失败:', error);
                    fileObj.text = '[识别失败，请手动输入]';
                    renderPreviews();
                    
                    // 打开编辑器让用户手动输入
                    openTextInEditor(file.name, '');
                    setProcessingStatus('图片识别失败，请在编辑器中手动输入');
                    setTimeout(() => setProcessingStatus(''), 3000);
                }
            } else {
                // 跳过OCR，直接在编辑器中打开空内容
                fileObj.text = '[请手动输入文字内容]';
                renderPreviews();
                openTextInEditor(file.name, '');
                setProcessingStatus('✓ 已跳过文字识别，请在编辑器中手动输入');
                setTimeout(() => setProcessingStatus(''), 2000);
            }
        };
        reader.readAsDataURL(file);
    }
    e.target.value = '';
}

/**
 * 图片预处理 - 增强OCR识别效果
 * 仅进行适度缩放，不进行灰度化/二值化等可能降低识别率的处理
 */
function preprocessImage(dataUrl) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // 如果图片太小，适度放大（提高清晰度）
            // 但不要过度放大，否则会增加处理时间且可能引入噪点
            let scale = 1;
            const minSize = 1000;
            const maxSize = 3000;
            
            if (img.width < minSize || img.height < minSize) {
                scale = minSize / Math.min(img.width, img.height);
            } else if (img.width > maxSize || img.height > maxSize) {
                // 如果图片太大，适度缩小
                scale = maxSize / Math.max(img.width, img.height);
            }
            
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            
            // 高质量缩放
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            
            // 不再进行灰度化、对比度增强、二值化等处理
            // Tesseract内部会进行适当的预处理
            
            resolve(canvas.toDataURL('image/png'));
        };
        img.src = dataUrl;
    });
}

/**
 * 从图片提取文字（使用Tesseract.js）
 */
async function extractTextFromImage(dataUrl) {
    try {
        const startTime = Date.now();
        const localLangPath = './tesseract-lang/';
        
        // 检查是否通过HTTP服务器访问
        const isHttpServer = window.location.protocol === 'http:' || window.location.protocol === 'https:';
        
        if (!isHttpServer) {
            alert(
                '⚠️ OCR功能需要启动本地服务器\n\n' +
                '请按以下步骤操作：\n' +
                '1. 双击运行 start-server.bat\n' +
                '2. 在浏览器访问 http://localhost:8080'
            );
            return '[OCR不可用：请启动本地服务器]';
        }

        // 检测本地语言包
        setProcessingStatus('检测语言包...');
        let langPath = null;
        
        try {
            const response = await fetch(localLangPath + 'chi_sim.traineddata.gz', { method: 'HEAD' });
            if (response.ok) {
                langPath = localLangPath;
                console.log('✓ 检测到本地语言包');
            }
        } catch (e) {
            console.log('本地语言包不可用:', e.message);
        }

        if (langPath) {
            setProcessingStatus('✓ 使用本地语言包');
        } else {
            setProcessingStatus('从网络下载语言包...');
        }

        // 图片预处理
        setProcessingStatus('预处理图片...');
        const processedImage = await preprocessImage(dataUrl);
        console.log('[OCR] 图片预处理完成');

        console.log('[OCR] 开始识别...');
        
        // 使用 Tesseract.recognize 直接识别
        const result = await Tesseract.recognize(processedImage, 'chi_sim+eng', {
            langPath: langPath || undefined,
            logger: m => {
                const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
                console.log('[OCR]', m.status, Math.round((m.progress || 0) * 100) + '%');
                
                if (m.status === 'recognizing text') {
                    setProcessingStatus(`识别中... ${Math.round(m.progress * 100)}%`);
                } else if (m.status === 'loading language traineddata') {
                    setProcessingStatus(`加载语言包... ${Math.round((m.progress || 0) * 100)}%`);
                } else if (m.status === 'initializing api') {
                    setProcessingStatus(`初始化... (${elapsed}秒)`);
                } else if (m.status === 'loading tesseract core') {
                    setProcessingStatus(`加载核心...`);
                }
            },
            // Tesseract 参数优化
            tessedit_char_whitelist: '',
            preserve_interword_spaces: '1'
        });

        let text = result.data.text || '';
        
        // 后处理：清理识别结果
        text = text
            // 移除多余空白
            .replace(/[ \t]+/g, ' ')
            .replace(/\n{3,}/g, '\n\n')
            // 移除常见的OCR错误字符
            .replace(/[|l]{2,}/g, '||')
            .replace(/[oO0](?=\s)/g, 'o')
            // 修复中文标点
            .replace(/,/g, '，')
            .replace(/\./g, '。')
            .replace(/!/g, '！')
            .replace(/\?/g, '？')
            .replace(/:/g, '：')
            .replace(/;/g, '；')
            .replace(/\(/g, '（')
            .replace(/\)/g, '）')
            // 移除孤立的单字符乱码
            .replace(/\s[^\u4e00-\u9fa5a-zA-Z0-9]\s/g, ' ');
        
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);
        
        console.log('[OCR] 完成，文本长度:', text?.length || 0);
        
        if (text && text.trim()) {
            setProcessingStatus(`✓ 识别完成 (${duration}秒)`);
            setTimeout(() => setProcessingStatus(''), 3000);
            return text.trim();
        } else {
            setProcessingStatus('未识别到文字');
            setTimeout(() => setProcessingStatus(''), 2000);
            return '[图片中未识别到文字]';
        }
    } catch (error) {
        console.error('[OCR] 错误:', error);
        const errorMsg = error?.message || '未知错误';
        setProcessingStatus(`OCR失败: ${errorMsg}`);
        setTimeout(() => setProcessingStatus(''), 5000);
        
        return `[OCR失败]\n错误: ${errorMsg}\n\n请检查浏览器控制台(F12)获取详细信息`;
    }
}

/**
 * 处理文件上传
 */
async function handleFileUpload(e) {
    const files = Array.from(e.target.files);

    for (const file of files) {
        setProcessingStatus(`正在读取文件: ${file.name}...`);

        try {
            let text = '';

            // 根据文件类型处理
            if (file.name.endsWith('.txt')) {
                text = await readFileAsText(file);
            } else if (file.name.endsWith('.pdf')) {
                text = await extractTextFromPDF(file);
            } else if (file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
                const arrayBuffer = await file.arrayBuffer();
                const result = await mammoth.extractRawText({ arrayBuffer });
                text = result.value;
            } else {
                text = await readFileAsText(file);
            }

            uploadedFiles.push({
                type: 'file',
                name: file.name,
                data: null,
                text: text
            });

            renderPreviews();
            setProcessingStatus('文件读取完成');
            setTimeout(() => setProcessingStatus(''), 2000);

            // 自动在编辑器中打开识别的文字
            openTextInEditor(file.name, text);

        } catch (error) {
            console.error('文件读取失败:', error);
            setProcessingStatus('文件读取失败');
            setTimeout(() => setProcessingStatus(''), 2000);
        }
    }
    e.target.value = '';
}

/**
 * 读取文本文件
 */
function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

/**
 * 从PDF提取文字
 */
async function extractTextFromPDF(file) {
    try {
        setProcessingStatus(`正在解析PDF: ${file.name}...`);
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
        }
        setProcessingStatus('');
        return fullText.trim() || '[PDF中未提取到文字]';
    } catch (error) {
        console.error('PDF解析失败:', error);
        setProcessingStatus('');
        return '[PDF解析失败]';
    }
}

/**
 * 渲染预览
 */
function renderPreviews() {
    elements.previewContainer.innerHTML = uploadedFiles.map((file, index) => {
        if (file.type === 'image') {
            return `
                <div class="preview-item image">
                    <img src="${file.data}" alt="${file.name}">
                    <button class="remove-btn" onclick="removeFile(${index})">×</button>
                </div>
            `;
        } else {
            return `
                <div class="preview-item">
                    <span class="file-icon">📄</span>
                    <span class="file-name">${file.name}</span>
                    <button class="remove-btn" onclick="removeFile(${index})">×</button>
                </div>
            `;
        }
    }).join('');
}

/**
 * 删除文件
 */
function removeFile(index) {
    uploadedFiles.splice(index, 1);
    renderPreviews();
}

/**
 * 设置处理状态
 */
function setProcessingStatus(status) {
    elements.processingStatus.textContent = status;
}

// ==================== AI调用 ====================

/**
 * 流式调用AI
 */
async function callAIStream(userMessage, onChunk) {
    const headers = {
        'X-Source': 'openapi',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.API_KEY}`
    };

    const payload = {
        assistant_id: CONFIG.AGENT_ID,
        user_id: `web_user_${Date.now()}`,
        stream: true,
        messages: [
            {
                role: 'user',
                content: [{ type: 'text', text: userMessage }]
            }
        ]
    };

    try {
        const response = await fetch(CONFIG.API_URL, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP错误: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') continue;

                    try {
                        const json = JSON.parse(data);
                        const content = json.choices?.[0]?.delta?.content || '';
                        if (content) {
                            fullContent += content;
                            onChunk(content, fullContent);
                        }
                    } catch (e) {
                        // 忽略解析错误
                    }
                }
            }
        }

        return fullContent;

    } catch (error) {
        console.error('API调用失败:', error);
        throw error;
    }
}

async function callAI(userMessage) {
    const headers = {
        'X-Source': 'openapi',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.API_KEY}`
    };

    const payload = {
        assistant_id: CONFIG.AGENT_ID,
        user_id: `web_user_${Date.now()}`,
        stream: false,  // 非流式模式
        messages: [
            {
                role: 'user',
                content: [{ type: 'text', text: userMessage }]
            }
        ]
    };

    try {
        const controller = new AbortController();
        // 增加超时时间到5分钟，确保AI有足够时间生成完整响应
        const timeoutId = setTimeout(() => controller.abort(), 300000);

        const response = await fetch(CONFIG.API_URL, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        // 确保响应完全读取
        const responseText = await response.text();
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP错误: ${response.status}`);
        }

        // 解析JSON响应
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (e) {
            console.error('响应JSON解析失败:', e);
            console.log('原始响应:', responseText.substring(0, 500));
            throw new Error('API响应格式错误');
        }

        let reply = data.choices?.[0]?.message?.content || '';
        if (!reply) {
            reply = data.content || '';
        }

        return reply;

    } catch (error) {
        console.error('API调用失败:', error);
        throw error;
    }
}

/**
 * 模拟开庭主函数
 */
async function simulateCourt(caseJsonStr) {
    let caseData;
    try {
        caseData = JSON.parse(caseJsonStr);
    } catch (e) {
        return "错误：案件信息不是有效的JSON格式。";
    }

    const caseDesc = caseData.case_desc || "";
    const claim = caseData.claim || "";
    const evidence = caseData.evidence || "";
    const maxRounds = caseData.max_rounds || 3;

    let debateHistory = "";
    let isFinished = false;
    let currentRound = 0;
    let roundsLog = [];

        appendProgressMessage("start", `模拟开庭启动，最多 ${maxRounds} 轮`);

    // 打开3D法庭场景
    openCourt3DModal();

    while (currentRound < maxRounds && !isFinished) {
        currentRound++;
        appendProgressMessage("round_start", `第 ${currentRound} 轮开始`);

        // 原告律师陈述
        const plaintiffPrompt = `你正在模拟一场法庭辩论。你的角色是【原告律师】。
案件基本情况：${caseDesc}
原告的诉讼请求：${claim}
原告掌握的证据：${evidence}

之前的辩论记录：
${debateHistory || "（暂无）"}

请根据以上信息，撰写本轮原告律师的陈述。要求：
- 清晰陈述事实和诉讼请求
- 引用关键证据
- 如有被告上一轮的反驳，请针对性回应
- 语气专业、有说服力
- 字数控制在300字以内

只输出陈述内容，不要输出其他解释。`;

        let plaintiffStatement;
        try {
            plaintiffStatement = await callAI(plaintiffPrompt);
        } catch (e) {
            return `原告律师调用失败：${e.message}`;
        }

        appendProgressMessage("plaintiff", plaintiffStatement);
        let roundLog = `【第${currentRound}轮辩论】\n原告律师：${plaintiffStatement}\n\n`;

        // 在3D场景中显示原告发言
        showSpeechBubble3D('plaintiff', plaintiffStatement);

        // 被告律师答辩
        const defendantPrompt = `你正在模拟一场法庭辩论。你的角色是【被告律师】。
案件基本情况：${caseDesc}
原告的诉讼请求：${claim}
原告提供的证据：${evidence}

原告在本轮陈述中说：
${plaintiffStatement}

之前的辩论记录：
${debateHistory || "（暂无）"}

请撰写被告律师的答辩意见。要求：
- 针对原告的陈述进行反驳
- 提出被告的抗辩理由
- 语气理性、逻辑严密
- 字数控制在300字以内

只输出答辩内容，不要输出其他解释。`;

        let defendantStatement;
        try {
            defendantStatement = await callAI(defendantPrompt);
        } catch (e) {
            return `被告律师调用失败：${e.message}`;
        }

        appendProgressMessage("defendant", defendantStatement);
        roundLog += `被告律师：${defendantStatement}\n\n`;

        // 在3D场景中显示被告发言
        showSpeechBubble3D('defendant', defendantStatement);

        // 法官评估
        const judgePrompt = `你是一位经验丰富的法官。请评估当前的辩论情况，判断是否已经可以做出裁决。

案件基本情况：${caseDesc}
原告请求：${claim}
证据：${evidence}

本轮辩论记录：
原告陈述：${plaintiffStatement}
被告答辩：${defendantStatement}

之前的辩论历史：
${debateHistory || "（暂无）"}

请输出一个JSON对象，只输出JSON，不要有其他内容。格式如下：
{
    "should_end": true/false,
    "reason": "简短理由"
}`;

        let judgeEval;
        try {
            judgeEval = await callAI(judgePrompt);
        } catch (e) {
            console.log("法官评估失败，继续辩论");
        }

        if (judgeEval) {
            try {
                const start = judgeEval.indexOf('{');
                const end = judgeEval.lastIndexOf('}') + 1;
                if (start !== -1 && end !== 0) {
                    const judgeData = JSON.parse(judgeEval.substring(start, end));
                    if (judgeData.should_end) {
                        isFinished = true;
                        const reason = judgeData.reason || "辩论充分，可以裁决";
                        appendProgressMessage("judge_end", reason);
                        roundLog += `法官决定：${reason}\n\n`;
                        
                        // 在3D场景中显示法官发言
                        showSpeechBubble3D('judge', reason);
                    }
                }
            } catch (e) {
                console.log("法官评估解析失败");
            }
        }

        debateHistory += roundLog;
        roundsLog.push(roundLog);

        appendProgressMessage("round_end", `第 ${currentRound} 轮结束`);

        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // 生成最终判决
    appendProgressMessage("finalizing", "正在生成最终判决...");

    const finalPrompt = `你是本案的主审法官。请基于完整的辩论记录，做出正式判决。

案件基本情况：${caseDesc}
原告请求：${claim}
证据：${evidence}

完整辩论记录：
${debateHistory}

请输出一份结构清晰的判决书，包括以下部分：
1. 案由与事实认定
2. 双方争议焦点
3. 本院认为（法律推理）
4. 判决结果
5. 诉讼费承担

要求：使用中文，段落分明，不要使用Markdown符号，用纯文本。`;

    let finalJudgment;
    try {
        finalJudgment = await callAI(finalPrompt);
    } catch (e) {
        finalJudgment = `最终判决生成失败：${e.message}`;
    }

    let report = `=== 模拟开庭报告 ===\n\n`;
    report += `案件信息：${caseDesc}\n`;
    report += `原告请求：${claim}\n`;
    report += `证据：${evidence}\n`;
    report += `辩论轮次：${currentRound} 轮\n\n`;
    report += `=== 辩论记录 ===\n`;
    roundsLog.forEach(log => report += log + '\n');
    report += `=== 最终判决 ===\n`;
    report += finalJudgment;

    return report;
}

/**
 * 追加进度消息
 */
function appendProgressMessage(step, content) {
    let prefix = '';
    let color = '';

    switch(step) {
        case 'plaintiff':
            prefix = '[原告律师] ';
            color = '#a78bfa';
            break;
        case 'defendant':
            prefix = '[被告律师] ';
            color = '#f59e0b';
            break;
        case 'judge_end':
            prefix = '[法官] ';
            color = '#34d399';
            break;
        case 'finalizing':
            prefix = '';
            color = '#94a3b8';
            break;
        default:
            prefix = `[${step}] `;
            color = '#94a3b8';
    }

    addMessage('assistant', prefix + content, true, color);
}




function addJuryButton(jurors) {
    const lastMessage = elements.messagesContainer.lastElementChild;
    if (!lastMessage) return;

    const buttonHtml = `
        <div class="jury-action" style="margin-top: 12px; padding-left: 44px;">
            <button class="jury-view-btn" id="viewJuryBtn">
                👥 查看陪审情况 (${jurors.length}人)
            </button>
        </div>
    `;
    lastMessage.insertAdjacentHTML('beforeend', buttonHtml);

    const btn = document.getElementById('viewJuryBtn');
    if (btn) {
        btn.addEventListener('click', () => openJuryModal(jurors));
    }
}


function openJuryModal(jurors) {
    const modal = document.getElementById('juryModal');
    const juryBox = document.getElementById('juryBox');
    const detailContainer = document.getElementById('juryDetail');
    if (!modal || !juryBox || !detailContainer) return;

    // 生成陪审员座位（每个座位有图标和投票标记）
    juryBox.innerHTML = jurors.map(juror => {
        const voteClass = juror.vote === '有罪' ? 'guilty' : 'not-guilty';
        const voteText = juror.vote === '有罪' ? '有罪' : '无罪';
        // 使用简单的人物图标（可以根据年龄/性别变化，这里统一用👤）
        return `
            <div class="juror-seat" data-id="${juror.id}">
                <div class="juror-icon">🧑‍⚖️</div>
                <div class="juror-vote-badge ${voteClass}">${voteText}</div>
                <div class="juror-number">#${juror.id}</div>
            </div>
        `;
    }).join('');

    // 绑定点击事件（事件委托）
    juryBox.addEventListener('click', (e) => {
        const seat = e.target.closest('.juror-seat');
        if (!seat) return;
        const id = parseInt(seat.dataset.id);
        const juror = jurors.find(j => j.id === id);
        if (juror) {
            showJurorDetail(juror);
            // 高亮当前选中的座位
            document.querySelectorAll('.juror-seat').forEach(s => s.classList.remove('active'));
            seat.classList.add('active');
        }
    });

    // 默认选中第一位
    if (jurors.length > 0) {
        showJurorDetail(jurors[0]);
        const firstSeat = juryBox.querySelector('.juror-seat');
        if (firstSeat) firstSeat.classList.add('active');
    }

    modal.classList.add('active');

    // 关闭逻辑
    const closeBtn = document.getElementById('closeJuryBtn');
    if (closeBtn) {
        closeBtn.onclick = () => modal.classList.remove('active');
    }
    modal.onclick = (e) => {
        if (e.target === modal) modal.classList.remove('active');
    };
}

function showJurorDetail(juror) {
    const detailContainer = document.getElementById('juryDetail');
    if (!detailContainer) return;
    const voteClass = juror.vote === '有罪' ? 'guilty' : 'not-guilty';
    const voteText = juror.vote === '有罪' ? '⚖️ 有罪' : '✋ 无罪';
    detailContainer.innerHTML = `
        <div class="jury-detail-card">
            <div class="detail-header">
                <h3>陪审员 ${juror.id}</h3>
                <div class="detail-vote ${voteClass}">${voteText}</div>
            </div>
            <div class="detail-background">
                <strong>背景</strong><br>${escapeHtml(juror.background)}
            </div>
            <div class="detail-reason">
                <strong>投票理由</strong><br>${escapeHtml(juror.reason)}
            </div>
        </div>
    `;
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}



// 全局函数供 onclick 调用
window.toggleJuryReason = function(card) {
    card.classList.toggle('active');
};


// ==================== 发送消息 ====================
async function sendMessage() {
    const content = elements.messageInput.value.trim();

    // 组合用户输入和文件内容
    let fullInput = '';

    // 添加文件内容
    if (uploadedFiles.length > 0) {
        uploadedFiles.forEach((file, index) => {
            if (file.text) {
                fullInput += `文件${index + 1}（${file.name}）：${file.text}\n\n`;
            }
        });
    }

    // 添加用户输入
    if (content) {
        fullInput += `用户问题：${content},使用工作流`;
    }

    if (!fullInput.trim()) return;

    if (!currentChatId) {
        createNewChat();
    }

    // 显示用户消息
    const displayContent = content || `上传了${uploadedFiles.length}个文件`;
    addMessage('user', displayContent);

    // 清空输入
    elements.messageInput.value = '';
    uploadedFiles = [];
    renderPreviews();
    autoResizeTextarea();

    elements.sendBtn.disabled = true;

    try {
        // 普通单次回复模式
        // 创建消息时显示"思考中"
        const messageId = addMessage('assistant', 'loading', false);
        let fullReply = '';

        // 调用 AI（流式）- 实时显示（清理HTML标签）
        await callAIStream(fullInput, (chunk, accumulated) => {
            fullReply = accumulated;
            // 流式更新消息内容 - 清理HTML标签和白底
            const cleanReply = cleanHtmlTags(fullReply);
            updateMessageContent(messageId, cleanReply + '▌', true);
        });

        // 流式完成，移除光标
        const cleanReply = cleanHtmlTags(fullReply);
        updateMessageContent(messageId, cleanReply, true);

        // ===== 流式显示完成，现在开始解析和处理 =====
        console.log('===== 流式显示完成，开始解析 =====');
        console.log('清理后长度:', cleanReply.length);

        // ========== 新增：提取所有JSON对象 ==========
        function extractAllJsonObjects(str) {
            const results = [];
            let start = 0;
            while (true) {
                let braceCount = 0;
                let jsonStart = str.indexOf('{', start);
                if (jsonStart === -1) break;
                for (let i = jsonStart; i < str.length; i++) {
                    if (str[i] === '{') braceCount++;
                    else if (str[i] === '}') {
                        braceCount--;
                        if (braceCount === 0) {
                            const jsonStr = str.substring(jsonStart, i + 1);
                            try {
                                const parsed = JSON.parse(jsonStr);
                                console.log('提取到JSON:', parsed);
                                results.push(parsed);
                            } catch (e) {
                                console.error('JSON解析失败:', e);
                            }
                            start = i + 1;
                            break;
                        }
                    }
                }
                if (braceCount !== 0) break;
            }
            return results;
        }

        const jsonObjects = extractAllJsonObjects(cleanReply);
        let allJurors = [];
        let summaryText = '';

        console.log('===== JSON对象提取结果 =====');
        console.log('提取到的JSON数量:', jsonObjects.length);
        console.log('JSON对象详情:', jsonObjects);

        if (jsonObjects.length > 0) {
            // 合并所有 jurors（只有当包含jurors字段时才当作陪审团处理）
            for (const obj of jsonObjects) {
                if (obj.jurors && Array.isArray(obj.jurors)) {
                    allJurors.push(...obj.jurors);
                }
            }

            console.log('陪审员数量:', allJurors.length);

            // 只有当确实有陪审员数据时，才当作陪审团处理
            if (allJurors.length > 0) {
                console.log('>>> 当作陪审团处理');
                // 提取总结文本：最后一个JSON之后的内容
                const lastJsonEnd = cleanReply.lastIndexOf('}') + 1;
                if (lastJsonEnd > 0 && lastJsonEnd < cleanReply.length) {
                    summaryText = cleanReply.substring(lastJsonEnd).trim();
                }

                // 如果没有独立的总结文本，则从JSON的summary中组合（备选）
                if (!summaryText && jsonObjects.length > 0) {
                    summaryText = jsonObjects
                        .map(obj => obj.summary?.trend_analysis || obj.summary)
                        .filter(s => s)
                        .join('\n\n');
                }

                // 更新消息显示总结
                if (summaryText) {
                    updateMessageContent(messageId, summaryText);
                } else {
                    updateMessageContent(messageId, `陪审团评议完成，共 ${allJurors.length} 位陪审员参与。`);
                }

                // 添加查看按钮
                addJuryButton(allJurors);

                updateConversationTitle(content);
                return; // 直接返回，不再执行后续的单个JSON处理
            }
            
            console.log('>>> 没有陪审员数据，继续执行单个JSON处理');
            // 如果没有jurors字段，继续执行后续的单个JSON处理逻辑
        }

        // ========== 原有的单个JSON处理（模拟开庭、分析报告、时间轴、知识图谱） ==========
        let jsonStartIndex = -1;
        let jsonEndIndex = -1;
        let preJsonText = '';
        let jsonData = null;

        try {
            jsonStartIndex = cleanReply.indexOf('{');
            jsonEndIndex = cleanReply.lastIndexOf('}') + 1;
            console.log('>>> JSON位置:', jsonStartIndex, '-', jsonEndIndex);
            
            if (jsonStartIndex !== -1 && jsonEndIndex > jsonStartIndex) {
                if (jsonStartIndex > 0) {
                    preJsonText = cleanReply.substring(0, jsonStartIndex).trim();
                    console.log('>>> preJsonText长度:', preJsonText.length);
                }
                const jsonStr = cleanReply.substring(jsonStartIndex, jsonEndIndex);
                const cleanJsonStr = jsonStr.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
                jsonData = JSON.parse(cleanJsonStr);
                console.log('解析成功:', jsonData);
            }
        } catch (e) {
            console.error('JSON解析失败:', e);
            console.log('尝试解析的JSON字符串:', cleanReply.substring(jsonStartIndex, jsonEndIndex));
            
            // JSON解析失败，显示原始响应
            addMessage('assistant', cleanReply, true);
            updateConversationTitle(content);
            return;
        }

        if (jsonData) {
            console.log('===== 解析的JSON数据 =====');
            console.log(jsonData);
            
            // 反事实推理可视化
            if (jsonData.original_facts && jsonData.counterfactual_assumption && jsonData.causal_path) {
                console.log('>>> 检测到反事实推理JSON');
                
                // 提取JSON前后的文本
                const postJsonText = cleanReply.substring(jsonEndIndex).trim();
                let displayText = preJsonText;
                if (postJsonText) {
                    displayText += '\n\n' + postJsonText;
                }
                
                // 显示文本说明
                if (displayText.trim()) {
                    updateMessageContent(messageId, displayText);
                }
                
                // 生成反事实推理可视化
                renderCounterfactualAnalysis(jsonData, messageId);
                
                updateConversationTitle(content);
                return;
            }
            
            // 模拟开庭
            if (jsonData.case_desc || jsonData.claim || jsonData.evidence) {
                console.log('>>> 检测到模拟开庭JSON');
                // 保留原消息，启动模拟开庭
                const report = await simulateCourt(cleanReply.substring(jsonStartIndex, jsonEndIndex));
                addMessage('assistant', '📄 完整庭审报告\n\n' + report);
                updateConversationTitle(content);
                return;
            }

            // 分析报告
            if (jsonData.win_rate && jsonData.dimensions && jsonData.key_risks && jsonData.suggestions) {
                console.log('>>> 检测到分析报告JSON');
                
                // 提取JSON前后的文本
                const postJsonText = cleanReply.substring(jsonEndIndex).trim();
                let displayText = preJsonText;
                if (postJsonText) {
                    displayText += '\n\n---\n\n' + postJsonText;
                }
                
                // 更新消息，只显示文本（移除JSON）
                if (displayText.trim()) {
                    updateMessageContent(messageId, displayText);
                }
                
                // 添加图表
                addMessage('assistant', '📊 正在生成可视化图表...', true);
                renderAnalysisCharts(jsonData);
                updateConversationTitle(content);
                return;
            }

            // 时间轴
            if (jsonData.timeline && Array.isArray(jsonData.timeline)) {
                // 更新消息，移除JSON部分
                if (preJsonText) {
                    updateMessageContent(messageId, preJsonText + '\n\n📅 时间轴已生成');
                } else {
                    updateMessageContent(messageId, '📅 时间轴已生成');
                }
                setTimeout(() => renderTimeline(jsonData.timeline), 100);
                updateConversationTitle(content);
                return;
            }

            // 知识图谱
            if (jsonData.rules && jsonData.relations && Array.isArray(jsonData.rules) && Array.isArray(jsonData.relations)) {
                console.log('===== 知识图谱JSON数据 =====');
                // 更新消息，移除JSON部分
                if (preJsonText) {
                    updateMessageContent(messageId, preJsonText + '\n\n📊 知识图谱已生成');
                } else {
                    updateMessageContent(messageId, '📊 知识图谱已生成');
                }
                renderKnowledgeGraph(jsonData);
                updateConversationTitle(content);
                return;
            }

            // JSON类型不匹配，保留原消息
            console.log('>>> JSON类型不匹配任何已知格式');
        }

        // 普通文本回复 - 更新消息内容（清理HTML标签）
        console.log('>>> 当作普通文本处理');
        updateMessageContent(messageId, cleanReply);
        updateConversationTitle(content);

    } catch (error) {
        console.error('发送消息失败:', error);
        addMessage('assistant', `抱歉，服务暂时不可用：${error.message}`);
    } finally {
        elements.sendBtn.disabled = false;
    }
}

// ==================== 消息渲染 ====================

function addMessage(role, content, animate = true, color = null) {
    const messageId = Date.now();
    const roleText = role === 'user' ? '用户' : 'AI';
    const avatarClass = role === 'user' ? 'user' : 'assistant';
    const avatarContent = role === 'user' ? 'U' : '⚖️';

    let contentHtml = '';
    if (content === 'loading') {
        contentHtml = `
            <div class="loading">
                <div class="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <span>思考中...</span>
            </div>
        `;
    } else {
        contentHtml = formatContent(content, color);
    }

    // 添加编辑按钮（仅AI消息）
    const actionsHtml = role === 'assistant' && content !== 'loading' ? `
        <div class="message-actions">
            <button class="msg-action-btn" onclick="copyToEditor(${messageId})">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                编辑
            </button>
            <button class="msg-action-btn" onclick="copyMessage(${messageId})">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                </svg>
                复制
            </button>
        </div>
    ` : '';

    const messageHtml = `
        <div class="message" id="msg-${messageId}" ${animate ? '' : 'style="animation: none;"'}>
            <div class="message-header">
                <div class="message-avatar ${avatarClass}">${avatarContent}</div>
                <span class="message-role">${roleText}</span>
            </div>
            <div class="message-content">${contentHtml}</div>
            ${actionsHtml}
        </div>
    `;

    elements.messagesContainer.insertAdjacentHTML('beforeend', messageHtml);
    scrollToBottom();

    if (content !== 'loading') {
        const conversation = conversations.find(c => c.id === currentChatId);
        if (conversation) {
            conversation.messages.push({ role, content, messageId });
            saveConversations();
        }
    }

    return messageId;
}

function removeMessage(messageId) {
    const messageEl = document.getElementById(`msg-${messageId}`);
    if (messageEl) {
        messageEl.remove();
    }
}

/**
 * 更新消息内容（用于流式响应）
 */
function updateMessageContent(messageId, content, showActions = false) {
    const messageEl = document.getElementById(`msg-${messageId}`);
    if (!messageEl) return;

    const contentEl = messageEl.querySelector('.message-content');
    if (contentEl) {
        contentEl.innerHTML = formatContent(content);
        scrollToBottom();
    }

    // 添加编辑/复制按钮（如果需要且内容不为空）
    if (showActions && content && content.trim() && !messageEl.querySelector('.message-actions')) {
        const actionsHtml = `
            <div class="message-actions">
                <button class="msg-action-btn" onclick="copyToEditor(${messageId})">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    编辑
                </button>
                <button class="msg-action-btn" onclick="copyMessage(${messageId})">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                    </svg>
                    复制
                </button>
            </div>
        `;
        messageEl.insertAdjacentHTML('beforeend', actionsHtml);
    }

    // 更新对话记录
    const conversation = conversations.find(c => c.id === currentChatId);
    if (conversation) {
        const msgIndex = conversation.messages.findIndex(m => m.messageId === messageId);
        if (msgIndex !== -1) {
            conversation.messages[msgIndex].content = content;
            saveConversations();
        } else {
            // 如果消息不存在，添加到对话记录
            conversation.messages.push({ role: 'assistant', content, messageId });
            saveConversations();
        }
    }
}

/**
 * 清理HTML标签和特殊格式
 */
function cleanHtmlTags(text) {
    if (!text) return '';
    
    // 移除外层的span标签和slot标签
    let cleaned = text
        // 移除span标签（保留内容）
        .replace(/<span[^>]*>/gi, '')
        .replace(/<\/span>/gi, '')
        // 移除slot标签
        .replace(/<span[^>]*data-w-e-type="slot"[^>]*>/gi, '')
        // 移除所有HTML标签（保留内容）
        .replace(/<[^>]+>/g, '')
        // 清理多余的空白
        .replace(/&nbsp;/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        // 清理连续空行
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    
    return cleaned;
}

function formatContent(content, color = null) {
    if (!content) return '';
    
    // 使用 marked 渲染 Markdown
    let formatted;
    if (typeof marked !== 'undefined') {
        marked.setOptions({
            breaks: true,
            gfm: true
        });
        formatted = marked.parse(content);
    } else {
        // 降级处理：基本格式
        formatted = content
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/```([\s\S]+?)```/g, '<pre><code>$1</code></pre>')
            .replace(/`(.+?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');
    }

    if (color) {
        formatted = `<span style="color: ${color}">${formatted}</span>`;
    }

    return formatted;
}

function updateConversationTitle(firstMessage) {
    const conversation = conversations.find(c => c.id === currentChatId);
    if (conversation && conversation.title === '新对话') {
        conversation.title = (firstMessage || '对话').substring(0, 20) + '...';
        saveConversations();
        renderChatHistory();
    }
}

function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

// ==================== 文档编辑器 ====================

/**
 * 复制消息到编辑器（保留原始格式）
 */
function copyToEditor(messageId) {
    const messageEl = document.getElementById(`msg-${messageId}`);
    if (!messageEl) return;

    // 从对话记录中获取原始内容
    const conversation = conversations.find(c => c.id === currentChatId);
    if (!conversation) return;
    
    const message = conversation.messages.find(m => m.messageId === messageId);
    if (!message) return;
    
    const content = message.content;

    // 打开编辑器
    openEditor();

    // 格式化为规范的法律文书格式
    elements.editorContent.innerHTML = formatLegalDocument(content);
}

/**
 * 格式化法律文书内容
 */
function formatLegalDocument(content) {
    // 保存原始内容用于编辑
    const rawLines = content.split('\n');
    
    // 识别文书类型
    let html = '';
    let isLegalDocument = false;
    
    // 检测是否为法律文书
    if (content.match(/民事起诉状|民事上诉状|答辩状|申请书|代理词|辩护词|判决书|裁定书/)) {
        isLegalDocument = true;
    }
    
    // 处理每一行
    for (let i = 0; i < rawLines.length; i++) {
        let line = rawLines[i];
        const trimmedLine = line.trim();
        
        // 空行
        if (!trimmedLine) {
            html += '<p class="empty-line">&nbsp;</p>\n';
            continue;
        }
        
        // 文书标题（第一行或明确标题）
        if (i === 0 || trimmedLine.match(/^.+状$|^.+申请书$|^.+意见书$|^.+书$/)) {
            if (trimmedLine.match(/状$|申请书$|意见书$|书$/)) {
                html += `<h1 class="doc-title">${trimmedLine}</h1>\n`;
                continue;
            }
        }
        
        // Markdown 标题
        if (trimmedLine.startsWith('### ')) {
            html += `<h3>${trimmedLine.slice(4)}</h3>\n`;
            continue;
        }
        if (trimmedLine.startsWith('## ')) {
            html += `<h2>${trimmedLine.slice(3)}</h2>\n`;
            continue;
        }
        if (trimmedLine.startsWith('# ')) {
            html += `<h1>${trimmedLine.slice(2)}</h1>\n`;
            continue;
        }
        
        // 分隔线
        if (trimmedLine === '---') {
            html += '<hr>\n';
            continue;
        }
        
        // 引用块
        if (trimmedLine.startsWith('> ')) {
            html += `<blockquote>${trimmedLine.slice(2)}</blockquote>\n`;
            continue;
        }
        
        // 列表项
        const listMatch = trimmedLine.match(/^(\d+)[\.、]\s*(.+)$/);
        if (listMatch) {
            html += `<p class="list-item"><span class="list-num">${listMatch[1]}.</span> ${listMatch[2]}</p>\n`;
            continue;
        }
        
        // 项目符号
        if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('• ')) {
            html += `<p class="bullet-item">• ${trimmedLine.slice(2)}</p>\n`;
            continue;
        }
        
        // 此致
        if (trimmedLine === '此致') {
            html += '<p class="salutation">此致</p>\n';
            continue;
        }
        
        // 签名行
        if (trimmedLine.match(/^起诉人|^原告|^被告|^申请人|^具状人|^代理人/)) {
            html += `<p class="signature">${trimmedLine}</p>\n`;
            continue;
        }
        
        // 日期行
        if (trimmedLine.match(/^\d{4}年\d{1,2}月\d{1,2}日$/)) {
            html += `<p class="date-line">${trimmedLine}</p>\n`;
            continue;
        }
        
        // 加粗处理
        let processedLine = trimmedLine
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>');
        
        // 普通段落
        html += `<p>${processedLine}</p>\n`;
    }
    
    return `<div class="document-content" data-raw="${encodeURIComponent(content)}">${html}</div>`;
}

/**
 * 打开编辑器
 */
function openEditor() {
    elements.editorSidebar.classList.add('active');
}

/**
 * 在编辑器中打开文本
 */
function openTextInEditor(fileName, text) {
    if (!text || text.trim() === '') {
        return;
    }

    // 打开编辑器
    openEditor();

    // 清空编辑器并添加新内容
    elements.editorContent.innerHTML = '';

    // 格式化内容
    const formattedContent = `
        <h2>📄 ${fileName}</h2>
        <hr style="margin: 16px 0; border: none; border-top: 1px solid var(--border-color);">
        <div style="white-space: pre-wrap; line-height: 1.8;">${escapeHtml(text)}</div>
    `;

    elements.editorContent.innerHTML = formattedContent;
}

/**
 * 关闭编辑器
 */
function closeEditor() {
    elements.editorSidebar.classList.remove('active');
}

/**
 * 清空编辑器
 */
function clearEditor() {
    if (confirm('确定要清空编辑器内容吗?')) {
        elements.editorContent.innerHTML = '';
    }
}

/**
 * 复制消息到剪贴板
 */
function copyMessage(messageId) {
    const messageEl = document.getElementById(`msg-${messageId}`);
    if (!messageEl) return;

    const contentEl = messageEl.querySelector('.message-content');
    const content = contentEl.textContent || contentEl.innerText;

    navigator.clipboard.writeText(content).then(() => {
        // 显示复制成功提示
        const btn = messageEl.querySelector('.msg-action-btn:last-child');
        const originalText = btn.innerHTML;
        btn.innerHTML = '✓ 已复制';
        btn.style.color = '#34d399';
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.color = '';
        }, 2000);
    });
}

// ==================== 保存文档 ====================

/**
 * 保存为DOC（规范格式）
 */
function saveAsDoc() {
    const content = elements.editorContent.innerHTML;
    const textContent = elements.editorContent.textContent || elements.editorContent.innerText;
    
    // 从内容中提取标题
    const titleMatch = textContent.match(/^(.+?状|.+申请书|.+意见书|.+书)/m);
    const docTitle = titleMatch ? titleMatch[1] : '法律文书';
    
    // 创建规范的Word文档HTML
    const htmlContent = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" 
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <!--[if gte mso 9]>
    <xml>
        <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
    </xml>
    <![endif]-->
    <style>
        @page {
            size: A4;
            margin: 2.54cm 3.17cm 2.54cm 3.17cm; /* Word默认页边距 */
            mso-page-orientation: portrait;
        }
        body {
            font-family: 仿宋_GB2312, FangSong, "Microsoft YaHei", SimSun, serif;
            font-size: 16pt;
            line-height: 28pt;
            color: #000;
            background: #fff;
            margin: 0;
            padding: 0;
        }
        /* 标题样式 */
        .doc-title {
            font-family: 方正小标宋简体, SimHei, "Microsoft YaHei", sans-serif;
            font-size: 22pt;
            font-weight: bold;
            text-align: center;
            margin: 0 0 20pt 0;
            line-height: 32pt;
        }
        /* 一级标题 */
        h1, .h1 {
            font-family: 黑体, SimHei, sans-serif;
            font-size: 16pt;
            font-weight: bold;
            text-align: left;
            margin: 12pt 0;
            text-indent: 0;
        }
        /* 二级标题 */
        h2, .h2 {
            font-family: 黑体, SimHei, sans-serif;
            font-size: 16pt;
            font-weight: bold;
            text-align: left;
            margin: 10pt 0;
            text-indent: 2em;
        }
        /* 正文段落 */
        p {
            margin: 0;
            text-indent: 2em;
        }
        /* 无缩进段落 */
        p.no-indent {
            text-indent: 0;
        }
        /* 原被告信息 */
        .party-info {
            margin: 8pt 0;
            line-height: 24pt;
        }
        /* 列表项 */
        li {
            margin: 4pt 0 4pt 2em;
        }
        /* 强调文字 */
        strong, b {
            font-weight: bold;
        }
        /* 分隔线 */
        hr {
            border: none;
            border-top: 1px solid #000;
            margin: 12pt 0;
        }
        /* 落款 */
        .signature {
            text-align: right;
            margin-top: 30pt;
            padding-right: 3em;
        }
        /* 日期 */
        .date-line {
            text-align: right;
            margin-top: 10pt;
            padding-right: 3em;
        }
        /* 此致 */
        .salutation {
            text-indent: 0;
            margin: 20pt 0 10pt 0;
        }
        /* 注释/提示 */
        .note {
            font-size: 14pt;
            color: #666;
            border-left: 3px solid #ccc;
            padding-left: 10pt;
            margin: 10pt 0;
        }
    </style>
</head>
<body>
${formatContentForDoc(content)}
</body>
</html>`;

    // 创建Blob并下载
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    // 使用规范文件名
    const dateStr = new Date().toLocaleDateString('zh-CN').replace(/\//g, '年').replace(/年(.+?)年/, '年$1月').replace(/月$/, '日');
    a.download = `${docTitle}_${dateStr}.doc`;
    
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * 格式化内容为规范文档格式
 */
function formatContentForDoc(htmlContent) {
    // 尝试从 data-raw 属性中提取原始内容
    const rawMatch = htmlContent.match(/data-raw="([^"]+)"/);
    let rawText = '';
    
    if (rawMatch) {
        try {
            rawText = decodeURIComponent(rawMatch[1]);
        } catch (e) {
            // 解码失败，使用文本内容
        }
    }
    
    // 如果没有原始内容，从 HTML 提取
    if (!rawText) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        rawText = tempDiv.textContent || tempDiv.innerText;
    }
    
    // 按行处理
    const lines = rawText.split('\n');
    let html = '';
    
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        
        // 空行
        if (!line) {
            html += '<p>&nbsp;</p>\n';
            continue;
        }
        
        // 文书标题
        if (line.match(/^.+状$|^.+申请书$|^.+意见书$|^.+书$/)) {
            html += `<h1 class="doc-title">${line}</h1>\n`;
            continue;
        }
        
        // Markdown 标题
        if (line.startsWith('### ')) {
            html += `<h2>${line.slice(4)}</h2>\n`;
            continue;
        }
        if (line.startsWith('## ')) {
            html += `<h2>${line.slice(3)}</h2>\n`;
            continue;
        }
        if (line.startsWith('# ')) {
            html += `<h1>${line.slice(2)}</h1>\n`;
            continue;
        }
        
        // 分隔线
        if (line === '---') {
            html += '<hr/>\n';
            continue;
        }
        
        // 列表项
        const listMatch = line.match(/^(\d+)[\.、]\s*(.+)$/);
        if (listMatch) {
            html += `<p style="text-indent: 0;">${listMatch[1]}. ${listMatch[2]}</p>\n`;
            continue;
        }
        
        // 此致
        if (line === '此致') {
            html += '<p class="salutation" style="text-indent: 0; margin-top: 20pt;">此致</p>\n';
            continue;
        }
        
        // 签名和日期
        if (line.match(/^起诉人|^原告|^被告|^申请人|^具状人|^代理人/)) {
            html += `<p class="signature" style="text-align: right; text-indent: 0; margin-top: 20pt; padding-right: 3em;">${line}</p>\n`;
            continue;
        }
        if (line.match(/^\d{4}年\d{1,2}月\d{1,2}日$/)) {
            html += `<p class="date-line" style="text-align: right; text-indent: 0; padding-right: 3em;">${line}</p>\n`;
            continue;
        }
        
        // 加粗处理
        let processedLine = line
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>');
        
        // 普通段落
        html += `<p>${processedLine}</p>\n`;
    }
    
    return html;
}

/**
 * 保存为PDF（规范格式）
 */
function saveAsPdf() {
    const content = elements.editorContent.innerHTML;
    const textContent = elements.editorContent.textContent || elements.editorContent.innerText;
    
    // 从内容中提取标题
    const titleMatch = textContent.match(/^(.+?状|.+申请书|.+意见书|.+书)/m);
    const docTitle = titleMatch ? titleMatch[1] : '法律文书';

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${docTitle}</title>
    <style>
        @media print {
            @page {
                size: A4;
                margin: 2.54cm 3.17cm 2.54cm 3.17cm;
            }
            body {
                padding: 0;
            }
        }
        body {
            font-family: 仿宋_GB2312, FangSong, "Microsoft YaHei", SimSun, serif;
            font-size: 16pt;
            line-height: 28pt;
            color: #000;
            background: #fff;
            padding: 2.54cm 3.17cm;
            margin: 0;
        }
        .doc-title {
            font-family: 方正小标宋简体, SimHei, "Microsoft YaHei", sans-serif;
            font-size: 22pt;
            font-weight: bold;
            text-align: center;
            margin: 0 0 20pt 0;
            line-height: 32pt;
        }
        h1 {
            font-family: 黑体, SimHei, sans-serif;
            font-size: 16pt;
            font-weight: bold;
            text-align: left;
            margin: 12pt 0;
        }
        h2 {
            font-family: 黑体, SimHei, sans-serif;
            font-size: 16pt;
            font-weight: bold;
            margin: 10pt 0;
        }
        p {
            margin: 0;
            text-indent: 2em;
        }
        .signature, .date-line {
            text-align: right;
            text-indent: 0;
        }
        .signature {
            margin-top: 30pt;
        }
        .salutation {
            text-indent: 0;
            margin: 20pt 0 10pt 0;
        }
        .party-info {
            margin: 8pt 0;
        }
        .note {
            font-size: 14pt;
            color: #666;
            border-left: 3px solid #ccc;
            padding-left: 10pt;
            margin: 10pt 0;
        }
        hr {
            border: none;
            border-top: 1px solid #000;
            margin: 12pt 0;
        }
        strong {
            font-weight: bold;
        }
    </style>
</head>
<body>
${formatContentForDoc(content)}
</body>
</html>`);
    printWindow.document.close();

    // 延迟打印
    setTimeout(() => {
        printWindow.focus();
        printWindow.print();
    }, 500);
}

// ==================== 案件分析图表 ====================

/**
 * 渲染分析结果图表
 */
function renderAnalysisCharts(data) {
    // 打开分析结果侧边栏
    elements.analysisSidebar.classList.add('active');

    // 先渲染列表数据
    renderRiskList(data.key_risks);
    renderSuggestionList(data.suggestions);

    // 延迟渲染图表，确保容器已展开
    setTimeout(() => {
        renderWinRateChart(data.win_rate);
        renderRadarChart(data.dimensions);
    }, 300);
}

/**
 * 渲染胜率仪表盘
 */
function renderWinRateChart(winRate) {
    if (!elements.winRateChart) {
        console.error('胜率图表容器未找到');
        return;
    }

    const chart = echarts.init(elements.winRateChart);

    const option = {
        series: [{
            type: 'gauge',
            startAngle: 200,
            endAngle: -20,
            min: 0,
            max: 100,
            splitNumber: 10,
            radius: '85%',
            center: ['50%', '55%'],
            itemStyle: {
                color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 1,
                    y2: 0,
                    colorStops: [
                        { offset: 0, color: '#ef4444' },
                        { offset: 0.5, color: '#f59e0b' },
                        { offset: 1, color: '#34d399' }
                    ]
                }
            },
            progress: {
                show: true,
                width: 18
            },
            pointer: {
                show: false
            },
            axisLine: {
                lineStyle: {
                    width: 18,
                    color: [[1, '#2e2e3a']]
                }
            },
            axisTick: {
                show: false
            },
            splitLine: {
                show: false
            },
            axisLabel: {
                show: false
            },
            anchor: {
                show: false
            },
            title: {
                show: false
            },
            detail: {
                valueAnimation: true,
                width: '60%',
                lineHeight: 40,
                borderRadius: 8,
                offsetCenter: [0, '10%'],
                fontSize: 32,
                fontWeight: 'bold',
                formatter: '{value}%',
                color: winRate >= 70 ? '#34d399' : winRate >= 50 ? '#f59e0b' : '#ef4444'
            },
            data: [{
                value: winRate
            }]
        }]
    };

    chart.setOption(option);

    // 立即调整尺寸
    setTimeout(() => chart.resize(), 50);
}

/**
 * 渲染五维雷达图
 */
function renderRadarChart(dimensions) {
    if (!elements.radarChart) {
        console.error('雷达图容器未找到');
        return;
    }

    const chart = echarts.init(elements.radarChart);

    const indicator = dimensions.map(dim => ({
        name: dim.name,
        max: 100
    }));

    const values = dimensions.map(dim => dim.score);

    const option = {
        radar: {
            indicator: indicator,
            shape: 'polygon',
            splitNumber: 5,
            center: ['50%', '50%'],
            radius: '55%',
            name: {
                textStyle: {
                    color: '#94a3b8',
                    fontSize: 11
                }
            },
            splitLine: {
                lineStyle: {
                    color: '#2e2e3a'
                }
            },
            splitArea: {
                areaStyle: {
                    color: ['rgba(139, 92, 246, 0.05)', 'rgba(139, 92, 246, 0.1)']
                }
            },
            axisLine: {
                lineStyle: {
                    color: '#2e2e3a'
                }
            }
        },
        series: [{
            name: '维度评分',
            type: 'radar',
            data: [{
                value: values,
                name: '案件评分',
                areaStyle: {
                    color: 'rgba(139, 92, 246, 0.3)'
                },
                lineStyle: {
                    color: '#8b5cf6',
                    width: 2
                },
                itemStyle: {
                    color: '#8b5cf6'
                }
            }]
        }]
    };

    chart.setOption(option);

    // 立即调整尺寸
    setTimeout(() => chart.resize(), 50);
}

/**
 * 渲染风险列表
 */
function renderRiskList(risks) {
    elements.riskList.innerHTML = risks.map((risk, index) => `
        <div class="risk-item">
            <svg class="risk-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <div class="risk-text">${risk}</div>
        </div>
    `).join('');
}

/**
 * 渲染建议列表
 */
function renderSuggestionList(suggestions) {
    elements.suggestionList.innerHTML = suggestions.map((suggestion, index) => `
        <div class="suggestion-item">
            <div class="suggestion-number">${index + 1}</div>
            <div class="suggestion-text">${suggestion}</div>
        </div>
    `).join('');
}

/**
 * 关闭分析结果侧边栏
 */
function closeAnalysis() {
    if (elements.analysisSidebar) {
        elements.analysisSidebar.classList.remove('active');
    }
}

// ==================== 知识图谱 ====================

/**
 * 渲染知识图谱
 */
function renderKnowledgeGraph(data) {
    // 打开弹窗
    if (elements.graphModal) {
        elements.graphModal.classList.add('active');
    }

    // 延迟渲染，确保弹窗已展开
    setTimeout(() => {
        const chart = echarts.init(elements.knowledgeGraph);

        // 构建节点数据
        const nodes = data.rules.map(rule => {
            // 根据count值计算节点大小
            const size = 30 + rule.count * 15;
            return {
                id: rule.short,
                name: rule.short,
                symbolSize: size,
                category: rule.count >= 3 ? 0 : rule.count >= 2 ? 1 : 2,
                label: {
                    show: true,
                    fontSize: 12 + rule.count * 2,
                    fontWeight: rule.count >= 3 ? 'bold' : 'normal'
                },
                itemStyle: {
                    color: rule.count >= 3 ? '#8b5cf6' : rule.count >= 2 ? '#a78bfa' : '#c4b5fd'
                },
                data: rule
            };
        });

        // 构建边数据
        const edges = data.relations.map(rel => {
            const isRefine = rel.type === '细化补充';
            return {
                source: rel.from,
                target: rel.to,
                value: rel.type,
                lineStyle: {
                    color: isRefine ? '#8b5cf6' : '#34d399',
                    width: isRefine ? 2 : 2,
                    curveness: 0.2,
                    type: isRefine ? 'solid' : 'dashed'
                },
                label: {
                    show: true,
                    formatter: rel.type,
                    fontSize: 10,
                    color: '#94a3b8'
                }
            };
        });

        const option = {
            title: {
                text: '裁判规则关联图谱',
                left: 'center',
                top: 10,
                textStyle: {
                    color: '#f1f5f9',
                    fontSize: 16,
                    fontWeight: '600'
                }
            },
            tooltip: {
                trigger: 'item',
                backgroundColor: 'rgba(26, 26, 37, 0.95)',
                borderColor: '#2e2e3a',
                borderWidth: 1,
                textStyle: {
                    color: '#f1f5f9'
                },
                formatter: function(params) {
                    if (params.dataType === 'node') {
                        const rule = params.data.data;
                        return `<div style="max-width: 300px;">
                            <div style="font-weight: 600; margin-bottom: 8px; color: #a78bfa;">${rule.short}</div>
                            <div style="margin-bottom: 6px;">${rule.text}</div>
                            <div style="color: #94a3b8; font-size: 12px;">出现次数: ${rule.count}</div>
                            <div style="color: #94a3b8; font-size: 12px; margin-top: 4px;">案例: ${rule.cases.join(', ')}</div>
                        </div>`;
                    } else {
                        return `<div>${params.data.value}</div>`;
                    }
                }
            },
            legend: {
                show: false
            },
            series: [{
                type: 'graph',
                layout: 'force',
                data: nodes,
                links: edges,
                categories: [
                    { name: '核心规则' },
                    { name: '重要规则' },
                    { name: '补充规则' }
                ],
                roam: true,
                draggable: true,
                focusNodeAdjacency: true,
                force: {
                    repulsion: 500,
                    edgeLength: [150, 300],
                    gravity: 0.1
                },
                label: {
                    position: 'inside',
                    formatter: '{b}',
                    color: '#f1f5f9'
                },
                lineStyle: {
                    opacity: 0.8
                },
                emphasis: {
                    focus: 'adjacency',
                    lineStyle: {
                        width: 4
                    }
                }
            }]
        };

        chart.setOption(option);

        // 响应式
        window.addEventListener('resize', () => chart.resize());
    }, 300);
}

/**
 * 关闭知识图谱弹窗
 */
function closeKnowledgeGraph() {
    if (elements.graphModal) {
        elements.graphModal.classList.remove('active');
    }
}

// ==================== 时间轴渲染 ====================

/**
 * 渲染时间轴
 */
function renderTimeline(timelineData) {
    // 创建时间轴容器
    const timelineContainer = document.createElement('div');
    timelineContainer.className = 'timeline-container';

    // 构建时间轴HTML
    let timelineHtml = '<div class="timeline-title">📅 案件时间轴</div>';
    timelineHtml += '<div class="timeline-track">';

    timelineData.forEach((item, index) => {
        const typeColors = {
            '合同成立': '#34d399',
            '履行义务': '#60a5fa',
            '催告': '#fbbf24',
            '违约': '#f87171',
            '诉讼启动': '#a78bfa'
        };

        const color = typeColors[item.type] || '#94a3b8';
        const isLast = index === timelineData.length - 1;

        timelineHtml += `
            <div class="timeline-item" style="--item-color: ${color};">
                <div class="timeline-node">
                    <div class="timeline-dot"></div>
                    ${!isLast ? '<div class="timeline-line"></div>' : ''}
                </div>
                <div class="timeline-content">
                    <div class="timeline-date">${item.date}</div>
                    <div class="timeline-event">${item.event}</div>
                    <div class="timeline-type" style="color: ${color};">${item.type}</div>
                </div>
            </div>
        `;
    });

    timelineHtml += '</div>';
    timelineContainer.innerHTML = timelineHtml;

    // 添加到消息容器末尾
    elements.messagesContainer.appendChild(timelineContainer);
    scrollToBottom();
}

// 快捷输入
function setQuickInput(text) {
    elements.messageInput.value = text;
    elements.messageInput.focus();
    autoResizeTextarea();
}

// ==================== 3D法庭场景 ====================

/**
 * 初始化3D法庭场景
 */
function initCourt3DScene() {
    const container = document.getElementById('court3DContainer');
    if (!container) {
        console.error('3D容器未找到');
        return;
    }

    // 检查Three.js是否加载
    if (typeof THREE === 'undefined') {
        console.error('Three.js未加载，请检查网络连接');
        container.innerHTML = '<div style="color: #ef4444; padding: 40px; text-align: center;">❌ Three.js加载失败，请刷新页面重试</div>';
        return;
    }

    // 检查OrbitControls是否加载（全局变量）
    if (typeof OrbitControls === 'undefined') {
        console.error('OrbitControls未加载');
        container.innerHTML = '<div style="color: #ef4444; padding: 40px; text-align: center;">❌ OrbitControls加载失败，请刷新页面重试</div>';
        return;
    }

    console.log('开始初始化3D场景...');

    try {
        // 清空现有场景
        container.innerHTML = '';
        court3DCharacters = [];

        // 创建场景
        court3DScene = new THREE.Scene();
        court3DScene.background = new THREE.Color(0x1a1a2e);
        court3DScene.fog = new THREE.Fog(0x1a1a2e, 20, 60);
        console.log('✓ 场景创建成功');

        // 创建相机
        court3DCamera = new THREE.PerspectiveCamera(
            60,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        court3DCamera.position.set(0, 8, 18);
        court3DCamera.lookAt(0, 2, 0);
        console.log('✓ 相机创建成功');

        // 创建渲染器
        court3DRenderer = new THREE.WebGLRenderer({ antialias: true });
        court3DRenderer.setSize(container.clientWidth, container.clientHeight);
        court3DRenderer.setPixelRatio(window.devicePixelRatio);
        court3DRenderer.shadowMap.enabled = true;
        court3DRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(court3DRenderer.domElement);
        console.log('✓ 渲染器创建成功');

        // 创建控制器（使用全局OrbitControls）
        court3DControls = new OrbitControls(court3DCamera, court3DRenderer.domElement);
        court3DControls.enableDamping = true;
        court3DControls.dampingFactor = 0.08;
        court3DControls.rotateSpeed = 0.3;  // 降低旋转速度
        court3DControls.zoomSpeed = 0.8;
        court3DControls.panSpeed = 0.5;
        court3DControls.minDistance = 8;
        court3DControls.maxDistance = 30;
        court3DControls.maxPolarAngle = Math.PI / 2 - 0.1;
        court3DControls.target.set(0, 2, 0);
        console.log('✓ 控制器创建成功');
        
        // 添加键盘控制（WASD移动）
        setupKeyboardControls();

        // 创建射线投射器
        court3DRaycaster = new THREE.Raycaster();
        court3DMouse = new THREE.Vector2();

        // 添加灯光
        addLightsToScene();
        console.log('✓ 灯光添加成功');

        // 创建法庭环境
        createCourtRoom();
        console.log('✓ 法庭环境创建成功');

        // 创建角色
        createCharacters();
        console.log('✓ 角色创建成功');

        // 添加事件监听
        court3DRenderer.domElement.addEventListener('click', onMouseClick3D, false);
        window.addEventListener('resize', onWindowResize3D, false);

        console.log('✅ 3D场景初始化完成');

        // 动画循环
        animate3DScene();
        
    } catch (error) {
        console.error('3D场景初始化失败:', error);
        container.innerHTML = `<div style="color: #ef4444; padding: 40px; text-align: center;">❌ 3D场景初始化失败: ${error.message}</div>`;
    }
}

/**
 * 添加灯光（优化版）
 */
function addLightsToScene() {
    // 环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    court3DScene.add(ambientLight);

    // 主光源（模拟天窗）
    const mainLight = new THREE.DirectionalLight(0xffffff, 0.9);
    mainLight.position.set(0, 20, -5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 4096;
    mainLight.shadow.mapSize.height = 4096;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -25;
    mainLight.shadow.camera.right = 25;
    mainLight.shadow.camera.top = 25;
    mainLight.shadow.camera.bottom = -25;
    mainLight.shadow.bias = -0.0001;
    court3DScene.add(mainLight);

    // 聚光灯（照亮法官席）
    const judgeSpotlight = new THREE.SpotLight(0xffffff, 1.5, 30, Math.PI / 6, 0.5, 1);
    judgeSpotlight.position.set(0, 12, -5);
    judgeSpotlight.target.position.set(0, 0, -10);
    judgeSpotlight.castShadow = true;
    court3DScene.add(judgeSpotlight);
    court3DScene.add(judgeSpotlight.target);

    // 原告席聚光灯
    const plaintiffLight = new THREE.SpotLight(0x3B82F6, 0.8, 20, Math.PI / 8, 0.5, 1);
    plaintiffLight.position.set(-8, 8, 2);
    plaintiffLight.target.position.set(-8, 0, -3);
    court3DScene.add(plaintiffLight);
    court3DScene.add(plaintiffLight.target);

    // 被告席聚光灯
    const defendantLight = new THREE.SpotLight(0xEF4444, 0.8, 20, Math.PI / 8, 0.5, 1);
    defendantLight.position.set(8, 8, 2);
    defendantLight.target.position.set(8, 0, -3);
    court3DScene.add(defendantLight);
    court3DScene.add(defendantLight.target);

    // 补光（侧面）
    const fillLight1 = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight1.position.set(-10, 5, 5);
    court3DScene.add(fillLight1);

    const fillLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight2.position.set(10, 5, 5);
    court3DScene.add(fillLight2);

    // 窗户光线效果
    const windowLight1 = new THREE.PointLight(0x87CEEB, 0.3, 15);
    windowLight1.position.set(-18, 6, 0);
    court3DScene.add(windowLight1);

    const windowLight2 = new THREE.PointLight(0x87CEEB, 0.3, 15);
    windowLight2.position.set(18, 6, 0);
    court3DScene.add(windowLight2);
}

/**
 * 创建法庭房间（优化版）
 */
function createCourtRoom() {
    // ========== 地板 ==========
    // 木纹地板
    const floorGeometry = new THREE.PlaneGeometry(40, 30);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x8B4513,
        roughness: 0.6,
        metalness: 0.1
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    court3DScene.add(floor);

    // 地板装饰线
    for (let i = -18; i <= 18; i += 4) {
        const lineGeometry = new THREE.PlaneGeometry(0.05, 28);
        const lineMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });
        const line = new THREE.Mesh(lineGeometry, lineMaterial);
        line.rotation.x = -Math.PI / 2;
        line.position.set(i, 0.01, 0);
        court3DScene.add(line);
    }

    // ========== 墙壁 ==========
    // 后墙（法官席后方）
    const backWallGeometry = new THREE.PlaneGeometry(40, 15);
    const backWallMaterial = new THREE.MeshStandardMaterial({
        color: 0xE8DCC4,
        roughness: 0.9
    });
    const backWall = new THREE.Mesh(backWallGeometry, backWallMaterial);
    backWall.position.set(0, 7.5, -14);
    backWall.receiveShadow = true;
    court3DScene.add(backWall);

    // 国徽背景装饰板
    const emblemBoard = new THREE.Mesh(
        new THREE.BoxGeometry(6, 4, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x8B0000, roughness: 0.5 })
    );
    emblemBoard.position.set(0, 9, -13.9);
    court3DScene.add(emblemBoard);

    // 国徽
    const emblemGeometry = new THREE.CircleGeometry(1.5, 64);
    const emblemMaterial = new THREE.MeshStandardMaterial({
        color: 0xD4AF37,
        roughness: 0.2,
        metalness: 0.8
    });
    const emblem = new THREE.Mesh(emblemGeometry, emblemMaterial);
    emblem.position.set(0, 9, -13.8);
    court3DScene.add(emblem);

    // 国徽内圈
    const innerCircle = new THREE.Mesh(
        new THREE.RingGeometry(1, 1.3, 64),
        new THREE.MeshStandardMaterial({ color: 0xFFD700, side: THREE.DoubleSide })
    );
    innerCircle.position.set(0, 9, -13.75);
    court3DScene.add(innerCircle);

    // 侧墙
    const sideWallMaterial = new THREE.MeshStandardMaterial({
        color: 0xD4C5B0,
        roughness: 0.85
    });
    
    // 左墙
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 15), sideWallMaterial);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-20, 7.5, 0);
    leftWall.receiveShadow = true;
    court3DScene.add(leftWall);

    // 右墙
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 15), sideWallMaterial);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(20, 7.5, 0);
    rightWall.receiveShadow = true;
    court3DScene.add(rightWall);

    // ========== 法官席 ==========
    createJudgeBench();

    // ========== 原告席/被告席 ==========
    createPartyDesk(-8, '原告席', 0x1E3A8A);
    createPartyDesk(8, '被告席', 0x991B1B);

    // ========== 书记员席 ==========
    createClerkDesk();

    // ========== 旁听席 ==========
    createAudienceSeats();

    // ========== 装饰元素 ==========
    addCourtDecorations();
}

/**
 * 创建法官席
 */
function createJudgeBench() {
    const group = new THREE.Group();
    
    // 高台底座
    const baseGeometry = new THREE.BoxGeometry(10, 0.8, 5);
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.7 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.4;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // 高台台阶
    for (let i = 0; i < 3; i++) {
        const step = new THREE.Mesh(
            new THREE.BoxGeometry(10 - i * 0.5, 0.3, 5 - i * 0.3),
            new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.7 })
        );
        step.position.set(0, 0.95 + i * 0.3, 2.5 + i * 0.2);
        step.receiveShadow = true;
        group.add(step);
    }

    // 法官桌
    const deskGroup = new THREE.Group();
    
    // 桌面
    const deskTop = new THREE.Mesh(
        new THREE.BoxGeometry(7, 0.15, 2.5),
        new THREE.MeshStandardMaterial({ color: 0x5D4E37, roughness: 0.5 })
    );
    deskTop.position.set(0, 2.1, -1);
    deskTop.castShadow = true;
    deskGroup.add(deskTop);

    // 桌面板（斜面）
    const deskPanel = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.1, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x6B5B45, roughness: 0.5 })
    );
    deskPanel.position.set(0, 2.2, -0.5);
    deskPanel.rotation.x = -0.2;
    deskGroup.add(deskPanel);

    // 桌子前挡板
    const frontPanel = new THREE.Mesh(
        new THREE.BoxGeometry(7, 0.8, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x5D4E37, roughness: 0.6 })
    );
    frontPanel.position.set(0, 1.7, 0.2);
    frontPanel.castShadow = true;
    deskGroup.add(frontPanel);

    // 国徽标志在桌上
    const deskEmblem = new THREE.Mesh(
        new THREE.CircleGeometry(0.3, 32),
        new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.8 })
    );
    deskEmblem.position.set(0, 2.25, -0.9);
    deskEmblem.rotation.x = -0.5;
    deskGroup.add(deskEmblem);

    group.add(deskGroup);
    
    group.position.set(0, 0, -10);
    court3DScene.add(group);
}

/**
 * 创建当事人席位
 */
function createPartyDesk(xPos, label, color) {
    const group = new THREE.Group();
    
    // 桌子
    const deskTop = new THREE.Mesh(
        new THREE.BoxGeometry(4, 0.12, 2),
        new THREE.MeshStandardMaterial({ color: 0x5D4E37, roughness: 0.6 })
    );
    deskTop.position.y = 1.0;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    group.add(deskTop);

    // 桌腿
    const legGeometry = new THREE.BoxGeometry(0.1, 1.0, 0.1);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x5D4E37 });
    
    [[-1.8, -0.8], [-1.8, 0.8], [1.8, -0.8], [1.8, 0.8]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(lx, 0.5, lz);
        leg.castShadow = true;
        group.add(leg);
    });

    // 标识牌
    const signGeometry = new THREE.BoxGeometry(1.5, 0.4, 0.05);
    const signMaterial = new THREE.MeshStandardMaterial({ color: color, roughness: 0.4 });
    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.position.set(0, 1.3, -0.9);
    group.add(sign);

    // 椅子
    const chair = createChair(color);
    chair.position.set(0, 0, 1.5);
    group.add(chair);

    group.position.set(xPos, 0, -3);
    court3DScene.add(group);
}

/**
 * 创建书记员席
 */
function createClerkDesk() {
    const group = new THREE.Group();
    
    // 桌子
    const desk = new THREE.Mesh(
        new THREE.BoxGeometry(3, 0.1, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x5D4E37, roughness: 0.6 })
    );
    desk.position.y = 0.9;
    desk.castShadow = true;
    group.add(desk);

    // 标识
    const sign = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.3, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 })
    );
    sign.position.set(0, 1.15, -0.7);
    group.add(sign);

    // 椅子
    const chair = createChair(0x059669);
    chair.position.set(0, 0, 1);
    group.add(chair);

    group.position.set(0, 0, 2);
    court3DScene.add(group);
}

/**
 * 创建椅子
 */
function createChair(color) {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: 0x4A4A4A, roughness: 0.7 });
    
    // 座位
    const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.08, 0.6),
        material
    );
    seat.position.y = 0.6;
    seat.castShadow = true;
    group.add(seat);

    // 靠背
    const back = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.7, 0.08),
        new THREE.MeshStandardMaterial({ color: color, roughness: 0.6 })
    );
    back.position.set(0, 1.0, -0.26);
    back.castShadow = true;
    group.add(back);

    // 椅腿
    const legGeometry = new THREE.BoxGeometry(0.05, 0.6, 0.05);
    [[-0.25, -0.25], [-0.25, 0.25], [0.25, -0.25], [0.25, 0.25]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(lx, 0.3, lz);
        group.add(leg);
    });

    return group;
}

/**
 * 创建旁听席
 */
function createAudienceSeats() {
    // 多排座位
    for (let row = 0; row < 4; row++) {
        for (let col = -5; col <= 5; col++) {
            const seat = createChair(0x6B7280);
            seat.position.set(col * 1.5, 0, 8 + row * 2);
            seat.rotation.y = Math.PI;  // 旋转180度，让靠背朝后
            court3DScene.add(seat);
        }
    }

    // 旁听区分隔栏杆
    const railGeometry = new THREE.BoxGeometry(0.1, 1.2, 16);
    const railMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.6 });
    
    const leftRail = new THREE.Mesh(railGeometry, railMaterial);
    leftRail.position.set(-10, 0.6, 10);
    court3DScene.add(leftRail);

    const rightRail = new THREE.Mesh(railGeometry, railMaterial);
    rightRail.position.set(10, 0.6, 10);
    court3DScene.add(rightRail);
}

/**
 * 添加法庭装饰
 */
function addCourtDecorations() {
    // 花盆（角落）
    const potPositions = [[-18, 12], [18, 12], [-18, -12], [18, -12]];
    potPositions.forEach(([px, pz]) => {
        const pot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.3, 0.8, 16),
            new THREE.MeshStandardMaterial({ color: 0x8B4513 })
        );
        pot.position.set(px, 0.4, pz);
        pot.castShadow = true;
        court3DScene.add(pot);

        // 植物
        const plant = new THREE.Mesh(
            new THREE.SphereGeometry(0.6, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0x228B22 })
        );
        plant.position.set(px, 1.2, pz);
        plant.castShadow = true;
        court3DScene.add(plant);
    });

    // 天花板灯槽
    const ceilingLight = new THREE.Mesh(
        new THREE.BoxGeometry(15, 0.3, 3),
        new THREE.MeshStandardMaterial({ 
            color: 0xFFFFE0, 
            emissive: 0xFFFFE0,
            emissiveIntensity: 0.3 
        })
    );
    ceilingLight.position.set(0, 14, -5);
    court3DScene.add(ceilingLight);

    // 窗户装饰（侧墙）
    for (let i = 0; i < 3; i++) {
        // 左侧窗户
        const leftWindow = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 4),
            new THREE.MeshStandardMaterial({ 
                color: 0x87CEEB, 
                transparent: true, 
                opacity: 0.6 
            })
        );
        leftWindow.rotation.y = Math.PI / 2;
        leftWindow.position.set(-19.9, 6, -5 + i * 6);
        court3DScene.add(leftWindow);

        // 右侧窗户
        const rightWindow = leftWindow.clone();
        rightWindow.rotation.y = -Math.PI / 2;
        rightWindow.position.set(19.9, 6, -5 + i * 6);
        court3DScene.add(rightWindow);
    }
}

/**
 * 创建角色（优化版）
 */
function createCharacters() {
    // 法官
    const judge = createDetailedCharacter('judge', '👨‍⚖️ 法官', 0x8B0000);
    judge.position.set(0, 2.2, -11);
    judge.userData = { role: 'judge', name: '法官' };
    court3DScene.add(judge);
    court3DCharacters.push(judge);

    // 原告律师
    const plaintiff = createDetailedCharacter('lawyer', '💼 原告律师', 0x1E3A8A);
    plaintiff.position.set(-8, 0, -1.5);
    plaintiff.rotation.y = Math.PI / 6;
    plaintiff.userData = { role: 'plaintiff', name: '原告律师' };
    court3DScene.add(plaintiff);
    court3DCharacters.push(plaintiff);

    // 被告律师
    const defendant = createDetailedCharacter('lawyer', '💼 被告律师', 0x991B1B);
    defendant.position.set(8, 0, -1.5);
    defendant.rotation.y = -Math.PI / 6;
    defendant.userData = { role: 'defendant', name: '被告律师' };
    court3DScene.add(defendant);
    court3DCharacters.push(defendant);

    // 书记员
    const clerk = createDetailedCharacter('clerk', '📝 书记员', 0x059669);
    clerk.position.set(0, 0, 3);
    clerk.rotation.y = Math.PI;
    clerk.userData = { role: 'clerk', name: '书记员' };
    court3DScene.add(clerk);
    court3DCharacters.push(clerk);
}

/**
 * 创建详细角色模型
 */
function createDetailedCharacter(type, name, color) {
    const group = new THREE.Group();

    // 身体
    const bodyGroup = new THREE.Group();
    
    // 上身（西装）
    const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.8, 0.35),
        new THREE.MeshStandardMaterial({ color: color, roughness: 0.5 })
    );
    torso.position.y = 1.2;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // 领带（法官和律师）
    if (type === 'judge' || type === 'lawyer') {
        const tie = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.4, 0.05),
            new THREE.MeshStandardMaterial({ color: 0xFF0000, roughness: 0.3 })
        );
        tie.position.set(0, 1.1, 0.18);
        bodyGroup.add(tie);
    }

    // 下身
    const legs = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.7, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x2C2C2C, roughness: 0.6 })
    );
    legs.position.y = 0.45;
    legs.castShadow = true;
    bodyGroup.add(legs);

    group.add(bodyGroup);

    // 头部
    const headGroup = new THREE.Group();
    
    // 头部基础
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 32, 32),
        new THREE.MeshStandardMaterial({ color: 0xFFDBB4, roughness: 0.7 })
    );
    head.position.y = 1.75;
    head.castShadow = true;
    headGroup.add(head);

    // 头发
    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x2C2C2C, roughness: 0.8 })
    );
    hair.position.y = 1.75;
    hair.castShadow = true;
    headGroup.add(hair);

    // 眼睛
    const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 16), eyeMaterial);
    leftEye.position.set(-0.08, 1.77, 0.19);
    headGroup.add(leftEye);
    
    const rightEye = leftEye.clone();
    rightEye.position.set(0.08, 1.77, 0.19);
    headGroup.add(rightEye);

    // 法官帽（特殊）
    if (type === 'judge') {
        const judgeCap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.2, 0.15, 32),
            new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.4 })
        );
        judgeCap.position.y = 1.98;
        headGroup.add(judgeCap);

        // 帽檐
        const capBrim = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.25, 0.02, 32),
            new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.4 })
        );
        capBrim.position.y = 1.91;
        headGroup.add(capBrim);
    }

    group.add(headGroup);

    // 手臂
    const armMaterial = new THREE.MeshStandardMaterial({ color: color, roughness: 0.5 });
    
    // 左臂
    const leftArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.5, 0.15),
        armMaterial
    );
    leftArm.position.set(-0.45, 1.15, 0);
    leftArm.rotation.z = 0.2;
    leftArm.castShadow = true;
    group.add(leftArm);

    // 右臂
    const rightArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.5, 0.15),
        armMaterial
    );
    rightArm.position.set(0.45, 1.15, 0);
    rightArm.rotation.z = -0.2;
    rightArm.castShadow = true;
    group.add(rightArm);

    // 手部
    const handMaterial = new THREE.MeshStandardMaterial({ color: 0xFFDBB4, roughness: 0.7 });
    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), handMaterial);
    leftHand.position.set(-0.5, 0.9, 0);
    group.add(leftHand);

    const rightHand = leftHand.clone();
    rightHand.position.set(0.5, 0.9, 0);
    group.add(rightHand);

    // 名字标签（3D效果）
    const labelGroup = new THREE.Group();
    
    // 标签背景
    const labelBg = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8, 0.5),
        new THREE.MeshBasicMaterial({ 
            color: color, 
            transparent: true, 
            opacity: 0.9,
            side: THREE.DoubleSide
        })
    );
    labelBg.position.y = 2.4;
    labelGroup.add(labelBg);

    // 标签文字（使用Canvas纹理）
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    context.fillStyle = 'rgba(0, 0, 0, 0)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = 'bold 28px Microsoft YaHei';
    context.fillStyle = '#ffffff';
    context.textAlign = 'center';
    context.fillText(name, canvas.width / 2, canvas.height / 2 + 8);

    const texture = new THREE.CanvasTexture(canvas);
    const label = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 0.4),
        new THREE.MeshBasicMaterial({ 
            map: texture, 
            transparent: true,
            side: THREE.DoubleSide
        })
    );
    label.position.y = 2.4;
    label.position.z = 0.01;
    labelGroup.add(label);

    // 让标签始终面向相机
    labelGroup.userData.isLabel = true;
    group.add(labelGroup);

    return group;
}

/**
 * 鼠标点击事件
 */
function onMouseClick3D(event) {
    const container = document.getElementById('court3DContainer');
    if (!container) return;

    const rect = container.getBoundingClientRect();
    court3DMouse.x = ((event.clientX - rect.left) / container.clientWidth) * 2 - 1;
    court3DMouse.y = -((event.clientY - rect.top) / container.clientHeight) * 2 + 1;

    court3DRaycaster.setFromCamera(court3DMouse, court3DCamera);
    const intersects = court3DRaycaster.intersectObjects(court3DCharacters, true);

    if (intersects.length > 0) {
        let character = intersects[0].object;
        // 向上查找角色组
        while (character.parent && !character.userData.role) {
            character = character.parent;
        }
        
        if (character.userData && character.userData.role) {
            const role = character.userData.role;
            const name = character.userData.name;
            
            // 查找对应的发言内容
            const statement = currentCourtStatements.find(s => s.role === role);
            if (statement) {
                showSpeechBubbleAtPosition(name, statement.content, event.clientX, event.clientY);
            } else {
                showSpeechBubbleAtPosition(name, `${name}暂无发言内容`, event.clientX, event.clientY);
            }
        }
    }
}

/**
 * 在指定位置显示发言气泡（优化版）
 */
function showSpeechBubbleAtPosition(role, content, x, y) {
    const bubble = document.getElementById('speechBubble');
    const bubbleRole = document.getElementById('bubbleRole');
    const bubbleContent = document.getElementById('bubbleContent');

    if (!bubble || !bubbleRole || !bubbleContent) return;

    // 设置角色图标和名称
    const roleInfo = {
        '法官': { icon: '👨‍⚖️', color: '#8B0000' },
        '原告律师': { icon: '💼', color: '#1E3A8A' },
        '被告律师': { icon: '💼', color: '#991B1B' },
        '书记员': { icon: '📝', color: '#059669' }
    };
    
    const info = roleInfo[role] || { icon: '👤', color: '#6B7280' };
    bubbleRole.innerHTML = `${info.icon} <span style="color: ${info.color}">${role}</span>`;
    
    // 格式化内容（分段显示）
    const formattedContent = content
        .replace(/\n\n/g, '</p><p style="margin-top: 8px;">')
        .replace(/\n/g, '<br>');
    bubbleContent.innerHTML = `<p>${formattedContent}</p>`;

    // 计算位置
    const container = document.getElementById('court3DContainer');
    const rect = container.getBoundingClientRect();
    
    let left = x - rect.left;
    let top = y - rect.top - 200;

    // 边界检测
    const bubbleWidth = 400;
    const bubbleHeight = 250;
    
    if (left < 20) left = 20;
    if (left > rect.width - bubbleWidth - 20) left = rect.width - bubbleWidth - 20;
    if (top < 20) top = y - rect.top + 20;
    if (top > rect.height - bubbleHeight - 20) top = rect.height - bubbleHeight - 20;

    bubble.style.left = left + 'px';
    bubble.style.top = top + 'px';
    bubble.classList.add('active');
}

/**
 * 隐藏发言气泡
 */
function hideSpeechBubble() {
    const bubble = document.getElementById('speechBubble');
    if (bubble) {
        bubble.classList.remove('active');
    }
}

/**
 * 在3D场景中显示发言
 */
function showSpeechBubble3D(role, content) {
    // 存储发言内容
    currentCourtStatements.push({ role, content, timestamp: Date.now() });
    
    // 只保留最近10条发言
    if (currentCourtStatements.length > 10) {
        currentCourtStatements.shift();
    }

    // 找到对应角色并显示气泡
    const character = court3DCharacters.find(c => c.userData && c.userData.role === role);
    if (!character) return;

    // 将3D坐标转换为屏幕坐标
    const vector = character.position.clone();
    vector.y += 2.8; // 气泡位置略高于角色
    vector.project(court3DCamera);

    const container = document.getElementById('court3DContainer');
    if (!container) return;

    const x = (vector.x * 0.5 + 0.5) * container.clientWidth;
    const y = (-(vector.y * 0.5) + 0.5) * container.clientHeight;

    const roleName = {
        'judge': '法官',
        'plaintiff': '原告律师',
        'defendant': '被告律师'
    }[role] || role;

    showSpeechBubbleAtPosition(roleName, content, x, y);

    // 5秒后自动隐藏
    setTimeout(() => {
        hideSpeechBubble();
    }, 5000);
}

/**
 * 键盘控制状态
 */
const keyState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false
};

/**
 * 设置键盘控制
 */
function setupKeyboardControls() {
    const modal = document.getElementById('court3DModal');
    
    const onKeyDown = (e) => {
        if (!modal.classList.contains('active')) return;
        switch(e.code) {
            case 'KeyW': case 'ArrowUp': keyState.forward = true; break;
            case 'KeyS': case 'ArrowDown': keyState.backward = true; break;
            case 'KeyA': case 'ArrowLeft': keyState.left = true; break;
            case 'KeyD': case 'ArrowRight': keyState.right = true; break;
            case 'KeyQ': keyState.up = true; break;
            case 'KeyE': keyState.down = true; break;
            case 'Digit1': setPresetView('overview'); break;
            case 'Digit2': setPresetView('judge'); break;
            case 'Digit3': setPresetView('plaintiff'); break;
            case 'Digit4': setPresetView('defendant'); break;
        }
    };
    
    const onKeyUp = (e) => {
        switch(e.code) {
            case 'KeyW': case 'ArrowUp': keyState.forward = false; break;
            case 'KeyS': case 'ArrowDown': keyState.backward = false; break;
            case 'KeyA': case 'ArrowLeft': keyState.left = false; break;
            case 'KeyD': case 'ArrowRight': keyState.right = false; break;
            case 'KeyQ': keyState.up = false; break;
            case 'KeyE': keyState.down = false; break;
        }
    };
    
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
}

/**
 * 设置预设视角
 */
function setPresetView(viewName) {
    if (!court3DCamera || !court3DControls) return;
    
    const views = {
        overview: { pos: [0, 12, 20], target: [0, 2, 0] },      // 全景视角
        judge: { pos: [0, 5, 2], target: [0, 3, -10] },         // 法官视角
        plaintiff: { pos: [-10, 3, -1], target: [0, 3, -5] },   // 原告视角
        defendant: { pos: [10, 3, -1], target: [0, 3, -5] }     // 被告视角
    };
    
    const view = views[viewName];
    if (!view) return;
    
    // 平滑过渡
    court3DCamera.position.set(...view.pos);
    court3DControls.target.set(...view.target);
    court3DControls.update();
}

/**
 * 更新键盘移动
 */
function updateKeyboardMovement() {
    if (!court3DCamera || !court3DControls) return;
    
    const moveSpeed = 0.15;
    const direction = new THREE.Vector3();
    
    // 获取相机朝向（水平方向）
    court3DCamera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();
    
    // 计算右向量
    const right = new THREE.Vector3();
    right.crossVectors(direction, new THREE.Vector3(0, 1, 0));
    
    // 移动相机和控制器目标
    if (keyState.forward) {
        court3DCamera.position.addScaledVector(direction, moveSpeed);
        court3DControls.target.addScaledVector(direction, moveSpeed);
    }
    if (keyState.backward) {
        court3DCamera.position.addScaledVector(direction, -moveSpeed);
        court3DControls.target.addScaledVector(direction, -moveSpeed);
    }
    if (keyState.left) {
        court3DCamera.position.addScaledVector(right, -moveSpeed);
        court3DControls.target.addScaledVector(right, -moveSpeed);
    }
    if (keyState.right) {
        court3DCamera.position.addScaledVector(right, moveSpeed);
        court3DControls.target.addScaledVector(right, moveSpeed);
    }
    if (keyState.up) {
        court3DCamera.position.y += moveSpeed;
        court3DControls.target.y += moveSpeed;
    }
    if (keyState.down) {
        court3DCamera.position.y -= moveSpeed;
        court3DControls.target.y -= moveSpeed;
    }
    
    // 限制移动范围
    court3DCamera.position.x = Math.max(-18, Math.min(18, court3DCamera.position.x));
    court3DCamera.position.z = Math.max(-12, Math.min(16, court3DCamera.position.z));
    court3DCamera.position.y = Math.max(1.5, Math.min(14, court3DCamera.position.y));
}

/**
 * 窗口大小调整
 */
function onWindowResize3D() {
    const container = document.getElementById('court3DContainer');
    if (!container || !court3DCamera || !court3DRenderer) return;

    court3DCamera.aspect = container.clientWidth / container.clientHeight;
    court3DCamera.updateProjectionMatrix();
    court3DRenderer.setSize(container.clientWidth, container.clientHeight);
}

/**
 * 动画循环
 */
function animate3DScene() {
    if (!court3DScene || !court3DCamera || !court3DRenderer || !court3DControls) return;

    requestAnimationFrame(animate3DScene);
    
    // 更新键盘移动
    updateKeyboardMovement();
    
    court3DControls.update();
    
    // 让标签始终面向相机
    court3DCharacters.forEach(character => {
        character.traverse((child) => {
            if (child.userData && child.userData.isLabel) {
                child.lookAt(court3DCamera.position);
            }
        });
    });
    
    court3DRenderer.render(court3DScene, court3DCamera);
}

/**
 * 打开3D法庭场景弹窗
 */
function openCourt3DModal() {
    const modal = document.getElementById('court3DModal');
    if (modal) {
        modal.classList.add('active');
        
        // 清空之前的发言记录
        currentCourtStatements = [];
        
        // 延迟初始化场景，确保容器已展开
        setTimeout(() => {
            initCourt3DScene();
        }, 100);
    }
}

/**
 * 关闭3D法庭场景弹窗
 */
function closeCourt3DModal() {
    const modal = document.getElementById('court3DModal');
    if (modal) {
        modal.classList.remove('active');
        hideSpeechBubble();
        
        // 清理资源
        if (court3DRenderer) {
            court3DRenderer.dispose();
        }
        court3DScene = null;
        court3DCamera = null;
        court3DRenderer = null;
        court3DControls = null;
        court3DCharacters = [];
    }
}

// 全局函数
window.hideSpeechBubble = hideSpeechBubble;

/**
 * 测试3D法庭场景
 */
function test3DCourt() {
    console.log('=== 测试3D法庭场景 ===');
    
    // 检查Three.js是否加载
    if (typeof THREE === 'undefined') {
        alert('❌ Three.js未加载，请检查网络连接并刷新页面');
        return;
    }
    
    console.log('✓ Three.js版本:', THREE.REVISION);
    console.log('✓ OrbitControls是否加载:', typeof OrbitControls !== 'undefined');
    
    // 打开3D场景
    openCourt3DModal();
}

// 全局测试函数
window.test3DCourt = test3DCourt;

// ==================== 书架功能 ====================

let books = [];
let currentBook = null;
let currentParagraphIndex = 0;
let explanations = {}; // 存储每段的AI讲解

/**
 * 初始化书架功能
 */
function initBookshelf() {
    // 加载书籍
    loadBooks();
    
    // 绑定标签页切换事件
    document.querySelectorAll('.sidebar-tab').forEach(tab => {
        tab.addEventListener('click', () => switchSidebarTab(tab.dataset.tab));
    });
    
    // 绑定书籍上传事件
    if (elements.bookUploadInput) {
        elements.bookUploadInput.addEventListener('change', handleBookUpload);
    }
    
    // 绑定返回书架按钮
    const backBtn = document.getElementById('backToBookshelfBtn');
    if (backBtn) {
        backBtn.addEventListener('click', backToBookshelf);
    }
    
    // 绑定生成解析按钮
    const generateBtn = document.getElementById('generateAnalysisBtn');
    if (generateBtn) {
        generateBtn.addEventListener('click', generateBookAnalysis);
    }
    
    // 渲染书架
    renderBookshelf();
}

/**
 * 切换侧边栏标签页
 */
function switchSidebarTab(tabName) {
    // 更新标签页状态
    document.querySelectorAll('.sidebar-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    
    // 切换内容显示
    if (tabName === 'chat') {
        elements.chatHistory.style.display = 'block';
        elements.bookshelfSection.style.display = 'none';
    } else if (tabName === 'bookshelf') {
        elements.chatHistory.style.display = 'none';
        elements.bookshelfSection.style.display = 'flex';
    }
}

/**
 * 加载书籍数据
 */
function loadBooks() {
    try {
        const saved = localStorage.getItem('bookshelf_books');
        if (saved) {
            books = JSON.parse(saved);
        }
    } catch (e) {
        console.error('加载书籍失败:', e);
        books = [];
    }
}

/**
 * 保存书籍数据
 */
function saveBooks() {
    try {
        localStorage.setItem('bookshelf_books', JSON.stringify(books));
    } catch (e) {
        console.error('保存书籍失败:', e);
        alert('书籍保存失败，可能是存储空间不足');
    }
}

/**
 * 处理书籍上传
 */
async function handleBookUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    setProcessingStatus(`正在上传书籍: ${file.name}...`);
    
    try {
        let content = '';
        
        // 根据文件类型读取内容
        if (file.name.endsWith('.txt')) {
            content = await readFileAsText(file);
        } else if (file.name.endsWith('.pdf')) {
            content = await extractTextFromPDF(file);
        } else if (file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            content = result.value;
        } else {
            content = await readFileAsText(file);
        }
        
        // 创建书籍对象
        const book = {
            id: Date.now(),
            name: file.name.replace(/\.(txt|pdf|doc|docx)$/, ''),
            content: content,
            uploadDate: new Date().toISOString(),
            icon: getBookIcon(file.name)
        };
        
        books.push(book);
        saveBooks();
        renderBookshelf();
        
        setProcessingStatus('✓ 书籍上传成功');
        setTimeout(() => setProcessingStatus(''), 2000);
    } catch (error) {
        console.error('上传书籍失败:', error);
        setProcessingStatus('❌ 书籍上传失败');
        setTimeout(() => setProcessingStatus(''), 3000);
    }
    
    e.target.value = '';
}

/**
 * 根据文件名获取书籍图标
 */
function getBookIcon(filename) {
    const name = filename.toLowerCase();
    if (name.includes('合同') || name.includes('协议')) return '📜';
    if (name.includes('法律') || name.includes('法规')) return '⚖️';
    if (name.includes('案例') || name.includes('判决')) return '📋';
    if (name.includes('民法') || name.includes('刑法')) return '📖';
    return '📚';
}

/**
 * 渲染书架
 */
function renderBookshelf() {
    const grid = elements.bookshelfGrid;
    if (!grid) return;
    
    if (books.length === 0) {
        grid.innerHTML = `
            <div class="empty-bookshelf">
                <div class="empty-bookshelf-icon">📚</div>
                <div>书架空空如也</div>
                <div style="margin-top: 8px; font-size: 12px;">点击右上角 + 上传书籍</div>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = books.map(book => `
        <div class="book-card" onclick="openBook(${book.id})">
            <div class="book-cover">
                <div class="book-icon">${book.icon}</div>
                <div class="book-name">${book.name}</div>
            </div>
            <button class="book-delete-btn" onclick="event.stopPropagation(); deleteBook(${book.id})">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white">
                    <path d="M18 6L6 18M6 6l12 12" stroke-width="2"/>
                </svg>
            </button>
        </div>
    `).join('');
}

/**
 * 打开书籍
 */
function openBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    currentBook = book;
    
    // 更新标题
    elements.currentBookTitle.textContent = book.name;
    
    // 隐藏欢迎页和对话区，显示阅读器
    elements.welcomeSection.style.display = 'none';
    elements.chatSection.style.display = 'none';
    elements.bookReaderSection.style.display = 'flex';
    
    // 显示原文
    elements.bookContent.textContent = book.content;
    
    // 显示空状态提示
    elements.analysisBubbles.innerHTML = `
        <div class="empty-analysis">
            <div class="empty-analysis-icon">🤖</div>
            <div>点击右上角"生成AI解析"按钮</div>
            <div style="margin-top: 8px; font-size: 12px; opacity: 0.7;">
                AI将分析整个文本并生成完整解析
            </div>
        </div>
    `;
}

/**
 * 生成书籍AI解析
 */
async function generateBookAnalysis() {
    if (!currentBook) return;
    
    const btn = document.getElementById('generateAnalysisBtn');
    btn.disabled = true;
    
    // 显示加载状态
    elements.analysisBubbles.innerHTML = `
        <div class="loading-analysis">
            <div class="loading-spinner"></div>
            <div>正在分析文本...</div>
            <div style="font-size: 12px; margin-top: 8px;">这可能需要10-30秒</div>
        </div>
    `;
    
    try {
        // 构建提示词
        const prompt = `请深入分析以下法律文本，并提供详细的解析。文本内容：

${currentBook.content}

请按以下结构进行分析，每个部分都要详细说明：

## 📋 文本概览
- 文本类型和性质
- 主要内容概述
- 核心主题

## ⚖️ 法律要点
- 涉及的法律条款
- 法律关系分析
- 关键法律概念

## 🔍 深度解析
- 重要条款解读
- 潜在法律风险
- 适用范围

## 💡 实务建议
- 实际应用指导
- 注意事项
- 相关建议

请用专业但易懂的语言进行分析，每个部分都要有实质性内容。`;

        // 调用AI
        let fullResponse = '';
        
        await callAIStream(prompt, (chunk, accumulated) => {
            fullResponse = accumulated;
        });
        
        // 清理HTML标签
        const cleanResponse = cleanHtmlTags(fullResponse);
        
        // 解析并渲染为气泡
        renderAnalysisBubbles(cleanResponse);
        
    } catch (error) {
        console.error('生成解析失败:', error);
        elements.analysisBubbles.innerHTML = `
            <div class="empty-analysis">
                <div class="empty-analysis-icon">❌</div>
                <div>解析生成失败</div>
                <div style="margin-top: 8px; font-size: 12px; color: var(--error-color);">
                    ${error.message || '请稍后重试'}
                </div>
            </div>
        `;
    } finally {
        btn.disabled = false;
    }
}

/**
 * 渲染解析气泡
 */
function renderAnalysisBubbles(analysis) {
    // 按二级标题分割内容
    const sections = analysis.split(/##\s+/).filter(s => s.trim());
    
    const bubbles = [];
    
    // 定义图标和颜色
    const sectionConfig = {
        '📋': { icon: '📋', title: '文本概览', color: '#3b82f6' },
        '⚖️': { icon: '⚖️', title: '法律要点', color: '#8b5cf6' },
        '🔍': { icon: '🔍', title: '深度解析', color: '#f59e0b' },
        '💡': { icon: '💡', title: '实务建议', color: '#10b981' }
    };
    
    sections.forEach(section => {
        const lines = section.trim().split('\n');
        const titleLine = lines[0];
        
        // 提取图标和标题
        let icon = '📝';
        let title = titleLine;
        
        for (const [emoji, config] of Object.entries(sectionConfig)) {
            if (titleLine.includes(emoji)) {
                icon = config.icon;
                title = config.title;
                break;
            }
        }
        
        // 获取内容（去掉标题行）
        const content = lines.slice(1).join('\n').trim();
        
        if (content) {
            // 使用marked渲染Markdown
            let formattedContent = content;
            if (typeof marked !== 'undefined') {
                formattedContent = marked.parse(content);
            } else {
                formattedContent = content.replace(/\n/g, '<br>');
            }
            
            bubbles.push({
                icon,
                title,
                content: formattedContent
            });
        }
    });
    
    // 渲染气泡
    if (bubbles.length === 0) {
        // 如果没有分节，显示完整内容
        let formattedContent = analysis;
        if (typeof marked !== 'undefined') {
            formattedContent = marked.parse(analysis);
        } else {
            formattedContent = analysis.replace(/\n/g, '<br>');
        }
        
        elements.analysisBubbles.innerHTML = `
            <div class="ai-bubble">
                <div class="ai-bubble-header">
                    <span class="ai-bubble-icon">🤖</span>
                    <span class="ai-bubble-title">AI 解析</span>
                </div>
                <div class="ai-bubble-content">${formattedContent}</div>
            </div>
        `;
    } else {
        elements.analysisBubbles.innerHTML = bubbles.map(bubble => `
            <div class="ai-bubble">
                <div class="ai-bubble-header">
                    <span class="ai-bubble-icon">${bubble.icon}</span>
                    <span class="ai-bubble-title">${bubble.title}</span>
                </div>
                <div class="ai-bubble-content">${bubble.content}</div>
            </div>
        `).join('');
    }
}

/**
 * 返回书架
 */
function backToBookshelf() {
    elements.bookReaderSection.style.display = 'none';
    
    // 显示欢迎页或对话区
    if (conversations.length === 0 || !currentChatId) {
        elements.welcomeSection.style.display = 'block';
    } else {
        elements.chatSection.style.display = 'flex';
    }
    
    currentBook = null;
}

/**
 * 删除书籍
 */
function deleteBook(bookId) {
    if (!confirm('确定要删除这本书吗？')) return;
    
    books = books.filter(b => b.id !== bookId);
    saveBooks();
    renderBookshelf();
}

// 初始化书架
document.addEventListener('DOMContentLoaded', () => {
    initBookshelf();
});

// 全局函数
window.openBook = openBook;
window.deleteBook = deleteBook;

// ==================== 律师团队功能 ====================


// ==================== 反事实推理可视化 ====================

/**
 * 渲染反事实推理分析
 */
function renderCounterfactualAnalysis(data, messageId) {
    // 创建容器
    const container = document.createElement('div');
    container.className = 'counterfactual-container';
    
    // 1. 情景对比卡片
    const comparisonCard = createComparisonCard(data);
    container.appendChild(comparisonCard);
    
    // 2. 因果图
    const causalGraph = createCausalGraph(data);
    container.appendChild(causalGraph);
    
    // 3. 量化分析卡片
    const analysisCard = createQuantitativeCard(data);
    container.appendChild(analysisCard);
    
    // 4. 推理依据折叠面板
    const reasoningPanel = createReasoningPanel(data);
    container.appendChild(reasoningPanel);
    
    // 添加到消息
    const messageEl = document.getElementById(`msg-${messageId}`);
    if (messageEl) {
        const contentEl = messageEl.querySelector('.message-content');
        if (contentEl) {
            contentEl.appendChild(container);
        }
    }
}

/**
 * 创建情景对比卡片
 */
function createComparisonCard(data) {
    const card = document.createElement('div');
    card.className = 'comparison-card';
    card.innerHTML = `
        <div class="comparison-header">
            <span class="comparison-icon">⚖️</span>
            <span class="comparison-title">情景对比分析</span>
        </div>
        <div class="comparison-body">
            <div class="comparison-left">
                <div class="comparison-label">原始情景</div>
                <div class="comparison-content">
                    <p><strong>事实：</strong>${data.original_facts}</p>
                    <p class="outcome"><strong>结果：</strong>${data.original_outcome}</p>
                </div>
            </div>
            <div class="comparison-divider">
                <div class="comparison-arrow">→</div>
            </div>
            <div class="comparison-right">
                <div class="comparison-label">反事实假设</div>
                <div class="comparison-content">
                    <p><strong>假设：</strong>${data.counterfactual_assumption}</p>
                    <p class="outcome highlight"><strong>推演结果：</strong>${data.conclusion}</p>
                </div>
            </div>
        </div>
    `;
    return card;
}

/**
 * 创建因果图
 */
function createCausalGraph(data) {
    const container = document.createElement('div');
    container.className = 'causal-graph-container';
    container.innerHTML = `
        <div class="causal-graph-header">
            <span class="causal-icon">🔗</span>
            <span class="causal-title">因果推理路径</span>
        </div>
        <div class="causal-graph-body" id="causalGraphChart"></div>
    `;
    
    // 延迟渲染图表（等待DOM加载）
    setTimeout(() => {
        renderCausalGraphChart(data);
    }, 100);
    
    return container;
}

/**
 * 渲染因果图ECharts图表
 */
function renderCausalGraphChart(data) {
    const chartDom = document.getElementById('causalGraphChart');
    if (!chartDom || typeof echarts === 'undefined') return;
    
    const myChart = echarts.init(chartDom);
    
    // 解析因果路径
    const parsePath = (pathStr) => {
        const nodes = pathStr.split(/[→→]/).map(n => n.trim()).filter(n => n);
        return nodes;
    };
    
    const originalNodes = parsePath(data.causal_path);
    const counterfactualNodes = parsePath(data.counterfactual_path);
    
    // 创建节点和边
    const nodes = [];
    const edges = [];
    const nodeSet = new Set();
    
    // 原始路径（实线）
    originalNodes.forEach((node, index) => {
        if (!nodeSet.has(node)) {
            nodes.push({
                name: node,
                category: 'original',
                symbolSize: node === originalNodes[originalNodes.length - 1] ? 60 : 50,
                itemStyle: {
                    color: node === originalNodes[originalNodes.length - 1] ? '#ef4444' : '#3b82f6'
                }
            });
            nodeSet.add(node);
        }
        if (index < originalNodes.length - 1) {
            edges.push({
                source: node,
                target: originalNodes[index + 1],
                lineStyle: { type: 'solid', color: '#3b82f6', width: 2 }
            });
        }
    });
    
    // 反事实路径（虚线）
    counterfactualNodes.forEach((node, index) => {
        if (!nodeSet.has(node)) {
            nodes.push({
                name: node,
                category: 'counterfactual',
                symbolSize: node === counterfactualNodes[counterfactualNodes.length - 1] ? 60 : 50,
                itemStyle: {
                    color: node === counterfactualNodes[counterfactualNodes.length - 1] ? '#10b981' : '#8b5cf6'
                }
            });
            nodeSet.add(node);
        }
        if (index < counterfactualNodes.length - 1) {
            edges.push({
                source: node,
                target: counterfactualNodes[index + 1],
                lineStyle: { type: 'dashed', color: '#8b5cf6', width: 2 }
            });
        }
    });
    
    const option = {
        tooltip: {
            trigger: 'item',
            formatter: '{b}'
        },
        legend: {
            data: ['原始路径', '反事实路径'],
            top: 10,
            textStyle: { color: '#94a3b8' }
        },
        series: [{
            type: 'graph',
            layout: 'force',
            animation: true,
            data: nodes,
            edges: edges,
            categories: [
                { name: 'original', itemStyle: { color: '#3b82f6' } },
                { name: 'counterfactual', itemStyle: { color: '#8b5cf6' } }
            ],
            roam: true,
            label: {
                show: true,
                position: 'bottom',
                color: '#f1f5f9',
                fontSize: 12
            },
            force: {
                repulsion: 200,
                gravity: 0.1,
                edgeLength: [100, 150]
            },
            emphasis: {
                focus: 'adjacency',
                lineStyle: { width: 4 }
            }
        }]
    };
    
    myChart.setOption(option);
    
    // 响应式
    window.addEventListener('resize', () => myChart.resize());
}

/**
 * 创建量化分析卡片
 */
function createQuantitativeCard(data) {
    const card = document.createElement('div');
    card.className = 'quantitative-card';
    
    const confidencePercent = Math.round((data.confidence || 0.8) * 100);
    
    card.innerHTML = `
        <div class="quantitative-header">
            <span class="quantitative-icon">📊</span>
            <span class="quantitative-title">量化分析</span>
        </div>
        <div class="quantitative-body">
            <div class="conclusion-section">
                <div class="conclusion-label">推演结论</div>
                <div class="conclusion-text">${data.conclusion}</div>
            </div>
            <div class="confidence-section">
                <div class="confidence-header">
                    <span>置信度</span>
                    <span class="confidence-value">${confidencePercent}%</span>
                </div>
                <div class="confidence-bar">
                    <div class="confidence-fill" style="width: ${confidencePercent}%"></div>
                </div>
            </div>
            ${data.limitations ? `
            <div class="limitations-section">
                <div class="limitations-label">⚠️ 局限性说明</div>
                <div class="limitations-text">${data.limitations}</div>
            </div>
            ` : ''}
        </div>
    `;
    return card;
}

/**
 * 创建推理依据折叠面板
 */
function createReasoningPanel(data) {
    const panel = document.createElement('div');
    panel.className = 'reasoning-panel';
    panel.innerHTML = `
        <details class="reasoning-details">
            <summary class="reasoning-summary">
                <span class="reasoning-icon">🔍</span>
                <span>查看推理依据</span>
                <svg class="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <polyline points="6 9 12 15 18 9"/>
                </svg>
            </summary>
            <div class="reasoning-content">
                ${data.reasoning ? `
                <div class="reasoning-section">
                    <div class="reasoning-section-title">💭 推理过程</div>
                    <div class="reasoning-section-text">${data.reasoning}</div>
                </div>
                ` : ''}
                ${data.legal_basis ? `
                <div class="reasoning-section">
                    <div class="reasoning-section-title">⚖️ 法律依据</div>
                    <div class="reasoning-section-text">${data.legal_basis}</div>
                </div>
                ` : ''}
            </div>
        </details>
    `;
    return panel;
}
