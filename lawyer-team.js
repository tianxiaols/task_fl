// ==================== 配置 ====================
const LAWYER_CONFIG = {
    API_URL: 'https://yuanqi.tencent.com/openapi/v1/agent/chat/completions',
    API_KEY: 'FkMdmQ2FuNHCowbiTpUoEuWCFp8bLnhg',
    AGENT_ID: '2040104484088054848'
};

// 律师团队管理
let lawyers = [];
let editingLawyerId = null;
let lawyerMessages = []; // 聊天消息记录
let lawyerUploadedFiles = []; // 上传的文件 {type: 'image'|'file', data: ..., text: ...}
let autoScrollEnabled = true; // 自动滚动开关

// DOM元素
let lawyersGrid;
let lawyerModal;
let addLawyerBtn;
let closeLawyerModal;
let cancelLawyerBtn;
let saveLawyerBtn;
let lawyerNameInput;
let lawyerPersonalitySelect;
let focusAreasContainer;
let lawyerStyleSelect;
let lawyerModalTitle;

// 聊天相关DOM元素
let lawyerMessagesContainer;
let lawyerMessageInput;
let lawyerSendBtn;
let lawyerEmptyChat;
let lawyerImageInput;
let lawyerFileInput;
let lawyerPreviewContainer;

// 文档编辑器DOM元素
let lawyerEditorSidebar;
let lawyerEditorContent;
let lawyerCloseEditorBtn;
let lawyerClearEditorBtn;
let lawyerSaveDocBtn;
let lawyerSavePdfBtn;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 初始化DOM元素
    lawyersGrid = document.getElementById('lawyersGrid');
    lawyerModal = document.getElementById('lawyerModal');
    addLawyerBtn = document.getElementById('addLawyerBtn');
    closeLawyerModal = document.getElementById('closeLawyerModal');
    cancelLawyerBtn = document.getElementById('cancelLawyerBtn');
    saveLawyerBtn = document.getElementById('saveLawyerBtn');
    lawyerNameInput = document.getElementById('lawyerName');
    lawyerPersonalitySelect = document.getElementById('lawyerPersonality');
    focusAreasContainer = document.getElementById('focusAreas');
    lawyerStyleSelect = document.getElementById('lawyerStyle');
    lawyerModalTitle = document.getElementById('lawyerModalTitle');
    
    lawyerMessagesContainer = document.getElementById('lawyerMessagesContainer');
    lawyerMessageInput = document.getElementById('lawyerMessageInput');
    lawyerSendBtn = document.getElementById('lawyerSendBtn');
    lawyerEmptyChat = document.getElementById('lawyerEmptyChat');
    lawyerImageInput = document.getElementById('lawyerImageInput');
    lawyerFileInput = document.getElementById('lawyerFileInput');
    lawyerPreviewContainer = document.getElementById('lawyerPreviewContainer');
    
    lawyerEditorSidebar = document.getElementById('lawyerEditorSidebar');
    lawyerEditorContent = document.getElementById('lawyerEditorContent');
    lawyerCloseEditorBtn = document.getElementById('lawyerCloseEditorBtn');
    lawyerClearEditorBtn = document.getElementById('lawyerClearEditorBtn');
    lawyerSaveDocBtn = document.getElementById('lawyerSaveDocBtn');
    lawyerSavePdfBtn = document.getElementById('lawyerSavePdfBtn');
    
    loadLawyers();
    renderLawyers();
    bindEvents();
    loadLawyerMessages();
    bindChatEvents();
    bindEditorEvents();
    
    // 配置PDF.js
    if (typeof pdfjsLib !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
    }
});

// 加载律师数据
function loadLawyers() {
    const saved = localStorage.getItem('lawyer_team');
    if (saved) {
        lawyers = JSON.parse(saved);
    }
}

// 保存律师数据
function saveLawyers() {
    localStorage.setItem('lawyer_team', JSON.stringify(lawyers));
}

// 绑定事件
function bindEvents() {
    addLawyerBtn.addEventListener('click', () => openLawyerModal());
    closeLawyerModal.addEventListener('click', closeLawyerModalHandler);
    cancelLawyerBtn.addEventListener('click', closeLawyerModalHandler);
    saveLawyerBtn.addEventListener('click', saveLawyerHandler);
    
    // 限制专业领域选择数量
    focusAreasContainer.addEventListener('change', (e) => {
        if (e.target.type === 'checkbox') {
            const checked = focusAreasContainer.querySelectorAll('input:checked');
            if (checked.length > 3) {
                e.target.checked = false;
                alert('最多只能选择3个专业领域');
            }
        }
    });
    
    // 点击遮罩关闭
    lawyerModal.addEventListener('click', (e) => {
        if (e.target === lawyerModal) {
            closeLawyerModalHandler();
        }
    });
}

// 打开律师弹窗
function openLawyerModal(lawyer = null) {
    editingLawyerId = lawyer ? lawyer.id : null;
    lawyerModalTitle.textContent = lawyer ? '编辑律师' : '添加律师';
    
    // 填充数据
    lawyerNameInput.value = lawyer ? lawyer.name : '';
    lawyerPersonalitySelect.value = lawyer ? lawyer.personality : '严谨';
    lawyerStyleSelect.value = lawyer ? lawyer.style : '详细全面';
    
    // 重置复选框
    const checkboxes = focusAreasContainer.querySelectorAll('input');
    checkboxes.forEach(cb => {
        cb.checked = lawyer ? lawyer.focusAreas.includes(cb.value) : false;
    });
    
    lawyerModal.classList.add('active');
}

// 关闭律师弹窗
function closeLawyerModalHandler() {
    lawyerModal.classList.remove('active');
    editingLawyerId = null;
}

// 保存律师
function saveLawyerHandler() {
    const name = lawyerNameInput.value.trim();
    const personality = lawyerPersonalitySelect.value;
    const style = lawyerStyleSelect.value;
    const focusAreas = Array.from(focusAreasContainer.querySelectorAll('input:checked'))
        .map(cb => cb.value);
    
    // 验证
    if (!name) {
        alert('请输入律师名称');
        return;
    }
    if (focusAreas.length === 0) {
        alert('请至少选择一个专业领域');
        return;
    }
    
    // 保存
    if (editingLawyerId) {
        // 编辑
        const index = lawyers.findIndex(l => l.id === editingLawyerId);
        if (index !== -1) {
            lawyers[index] = { ...lawyers[index], name, personality, focusAreas, style };
        }
    } else {
        // 新增
        lawyers.push({
            id: Date.now(),
            name,
            personality,
            focusAreas,
            style,
            avatar: getLawyerAvatar(personality)
        });
    }
    
    saveLawyers();
    renderLawyers();
    closeLawyerModalHandler();
}

// 获取律师头像
function getLawyerAvatar(personality) {
    const avatars = {
        '严谨': '🧐',
        '激进': '⚔️',
        '保守': '🛡️',
        '温和': '🤝',
        '务实': '💼',
        '创新': '💡',
        '谨慎': '🔍',
        '果断': '⚡'
    };
    return avatars[personality] || '👔';
}

// 渲染律师列表
function renderLawyers() {
    if (lawyers.length === 0) {
        lawyersGrid.innerHTML = `
            <div class="empty-lawyers">
                <div class="empty-lawyers-icon">👔</div>
                <div class="empty-lawyers-text">还没有律师</div>
                <div class="empty-lawyers-hint">点击上方按钮添加律师智能体</div>
            </div>
        `;
        return;
    }
    
    lawyersGrid.innerHTML = lawyers.map(lawyer => `
        <div class="lawyer-card" data-id="${lawyer.id}">
            <div class="lawyer-card-header">
                <div class="lawyer-avatar">${lawyer.avatar}</div>
                <div class="lawyer-info">
                    <div class="lawyer-name">${lawyer.name}</div>
                    <div class="lawyer-personality">${lawyer.personality}</div>
                </div>
            </div>
            <div class="lawyer-card-body">
                <div class="lawyer-focus-areas">
                    ${lawyer.focusAreas.map(area => `<span class="focus-tag">${area}</span>`).join('')}
                </div>
                <div class="lawyer-style">
                    <span class="style-label">风格：</span>
                    <span class="style-value">${lawyer.style}</span>
                </div>
            </div>
            <div class="lawyer-card-footer">
                <button class="lawyer-action-btn edit" data-lawyer-id="${lawyer.id}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    编辑
                </button>
                <button class="lawyer-action-btn delete" data-lawyer-id="${lawyer.id}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                    </svg>
                    删除
                </button>
            </div>
        </div>
    `).join('');
    
    // 使用事件委托绑定编辑和删除按钮
    bindLawyerCardEvents();
}

// 绑定律师卡片按钮事件（使用事件委托）
function bindLawyerCardEvents() {
    // 使用事件委托，绑定到 lawyersGrid 上
    lawyersGrid.removeEventListener('click', handleLawyerCardClick);
    lawyersGrid.addEventListener('click', handleLawyerCardClick);
}

// 处理律师卡片的点击事件
function handleLawyerCardClick(e) {
    const target = e.target;
    
    // 查找最近的编辑按钮
    const editBtn = target.closest('.lawyer-action-btn.edit');
    if (editBtn) {
        e.stopPropagation();
        const lawyerId = parseInt(editBtn.dataset.lawyerId);
        console.log('编辑律师ID:', lawyerId);
        editLawyer(lawyerId);
        return;
    }
    
    // 查找最近的删除按钮
    const deleteBtn = target.closest('.lawyer-action-btn.delete');
    if (deleteBtn) {
        e.stopPropagation();
        const lawyerId = parseInt(deleteBtn.dataset.lawyerId);
        console.log('删除律师ID:', lawyerId);
        deleteLawyer(lawyerId);
        return;
    }
}

// 编辑律师
function editLawyer(id) {
    const lawyer = lawyers.find(l => l.id === id);
    if (lawyer) {
        openLawyerModal(lawyer);
    }
}

// 删除律师
function deleteLawyer(id) {
    if (confirm('确定要删除这位律师吗？')) {
        lawyers = lawyers.filter(l => l.id !== id);
        saveLawyers();
        renderLawyers();
    }
}

// ==================== 律师团队聊天功能 ====================

/**
 * 加载聊天记录
 */
function loadLawyerMessages() {
    const saved = localStorage.getItem('lawyer_chat_messages');
    if (saved) {
        lawyerMessages = JSON.parse(saved);
        renderLawyerMessages();
    }
}

/**
 * 保存聊天记录
 */
function saveLawyerMessages() {
    localStorage.setItem('lawyer_chat_messages', JSON.stringify(lawyerMessages));
}

/**
 * 绑定聊天相关事件
 */
function bindChatEvents() {
    // 发送按钮
    lawyerSendBtn.addEventListener('click', sendLawyerMessage);
    
    // 回车发送
    lawyerMessageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendLawyerMessage();
        }
    });
    
    // 自动调整输入框高度
    lawyerMessageInput.addEventListener('input', () => {
        lawyerMessageInput.style.height = 'auto';
        lawyerMessageInput.style.height = Math.min(lawyerMessageInput.scrollHeight, 150) + 'px';
    });
    
    // 图片上传
    lawyerImageInput.addEventListener('change', handleLawyerImageUpload);
    
    // 文件上传
    lawyerFileInput.addEventListener('change', handleLawyerFileUpload);
    
    // 监听用户滚动行为
    lawyerMessagesContainer.addEventListener('scroll', () => {
        const { scrollTop, scrollHeight, clientHeight } = lawyerMessagesContainer;
        const isAtBottom = scrollHeight - scrollTop - clientHeight < 50; // 距离底部50px以内视为到底
        
        if (isAtBottom) {
            // 用户滚动到底部，恢复自动滚动
            autoScrollEnabled = true;
        } else {
            // 用户向上滚动，禁用自动滚动
            autoScrollEnabled = false;
        }
    });
}

/**
 * 绑定文档编辑器事件
 */
function bindEditorEvents() {
    if (lawyerCloseEditorBtn) {
        lawyerCloseEditorBtn.addEventListener('click', () => {
            lawyerEditorSidebar.classList.remove('active');
        });
    }
    
    if (lawyerClearEditorBtn) {
        lawyerClearEditorBtn.addEventListener('click', () => {
            if (confirm('确定要清空编辑器内容吗？')) {
                lawyerEditorContent.innerHTML = '';
            }
        });
    }
    
    if (lawyerSaveDocBtn) {
        lawyerSaveDocBtn.addEventListener('click', saveLawyerEditorAsDoc);
    }
    
    if (lawyerSavePdfBtn) {
        lawyerSavePdfBtn.addEventListener('click', saveLawyerEditorAsPdf);
    }
}

/**
 * 清空聊天记录
 */
function clearLawyerChat() {
    if (confirm('确定要清空所有聊天记录吗？')) {
        lawyerMessages = [];
        saveLawyerMessages();
        lawyerMessagesContainer.innerHTML = '';
        lawyerEmptyChat.style.display = 'flex';
        console.log('聊天记录已清空');
    }
}

/**
 * 渲染聊天记录
 */
function renderLawyerMessages() {
    if (lawyerMessages.length === 0) {
        lawyerEmptyChat.style.display = 'flex';
        return;
    }
    
    lawyerEmptyChat.style.display = 'none';
    lawyerMessagesContainer.innerHTML = '';
    
    lawyerMessages.forEach(msg => {
        if (msg.type === 'user') {
            addUserMessageToDOM(msg.content, false);
        } else if (msg.type === 'lawyer') {
            addLawyerReplyMessageToDOM(msg.lawyerNumber, msg.content, false);
        }
    });
    
    scrollToBottom();
}

/**
 * 发送律师团队消息
 */
async function sendLawyerMessage() {
    const content = lawyerMessageInput.value.trim();
    
    // 检查是否有内容或上传文件
    if (!content && lawyerUploadedFiles.length === 0) return;
    
    // 检查是否有律师
    if (lawyers.length === 0) {
        alert('请先添加律师智能体');
        return;
    }
    
    // 重置自动滚动（新消息开始）
    autoScrollEnabled = true;
    
    // 构造完整输入（文本 + 文件内容）
    let fullInput = content;
    if (lawyerUploadedFiles.length > 0) {
        const fileTexts = lawyerUploadedFiles.map(f => f.text).join('\n\n');
        fullInput = fileTexts + '\n\n' + content;
    }
    
    // 添加用户消息
    const displayContent = lawyerUploadedFiles.length > 0 
        ? `${content}\n\n[已上传${lawyerUploadedFiles.length}个文件]`
        : content;
    addUserMessageToDOM(displayContent, true);
    lawyerMessages.push({ type: 'user', content: displayContent, timestamp: Date.now() });
    saveLawyerMessages();
    
    // 清空输入和预览
    lawyerMessageInput.value = '';
    lawyerMessageInput.style.height = 'auto';
    lawyerPreviewContainer.innerHTML = '';
    const uploadedFiles = [...lawyerUploadedFiles];
    lawyerUploadedFiles = [];
    
    // 禁用发送按钮
    lawyerSendBtn.disabled = true;
    
    try {
        // 构造律师描述（按创建顺序编号）
        const lawyerDescriptions = lawyers.map((lawyer, index) => {
            return `律师${index + 1}号：${lawyer.name}，性格${lawyer.personality}，专业领域${lawyer.focusAreas.join('、')}，分析风格${lawyer.style}`;
        }).join('\n');
        
        // 构造完整提示词
        const prompt = `${lawyers.length}个律师

用户的话：${fullInput}

每个律师的形容：
${lawyerDescriptions}`;
        
        // 创建思考中消息
        const thinkingId = addThinkingMessage();
        
        // 调用律师团队AI
        let fullReply = '';
        await callLawyerTeamAI(prompt, (chunk, accumulated) => {
            fullReply = accumulated;
            const cleanReply = cleanHtmlTags(fullReply);
            updateThinkingMessage(thinkingId, cleanReply + '▌');
        });
        
        // 流式完成
        const cleanReply = cleanHtmlTags(fullReply);
        updateThinkingMessage(thinkingId, cleanReply);
        
        // 延迟解析律师回复
        setTimeout(() => {
            removeMessage(thinkingId);
            parseAndDisplayLawyerReplies(cleanReply);
        }, 500);
        
    } catch (error) {
        console.error('律师团队AI调用失败:', error);
        addLawyerReplyMessageToDOM(0, '抱歉，律师团队分析失败，请稍后重试。', true);
    } finally {
        lawyerSendBtn.disabled = false;
    }
}

/**
 * 添加用户消息到DOM
 */
function addUserMessageToDOM(content, save = true) {
    lawyerEmptyChat.style.display = 'none';
    
    const messageEl = document.createElement('div');
    messageEl.className = 'lawyer-message user-message';
    messageEl.innerHTML = `
        <div class="message-content">${escapeHtml(content)}</div>
    `;
    
    lawyerMessagesContainer.appendChild(messageEl);
    scrollToBottom();
}

/**
 * 添加思考中消息
 */
function addThinkingMessage() {
    const id = 'thinking_' + Date.now();
    const messageEl = document.createElement('div');
    messageEl.className = 'lawyer-message assistant-message thinking';
    messageEl.id = id;
    messageEl.innerHTML = `
        <div class="message-content">
            <div class="thinking-dots">
                <span></span><span></span><span></span>
            </div>
            律师团队正在分析中...
        </div>
    `;
    
    lawyerMessagesContainer.appendChild(messageEl);
    scrollToBottom();
    return id;
}

/**
 * 更新思考中消息
 */
function updateThinkingMessage(id, content) {
    const messageEl = document.getElementById(id);
    if (messageEl) {
        messageEl.innerHTML = `
            <div class="message-content">${escapeHtml(content)}</div>
        `;
        // 使用 requestAnimationFrame 确保 DOM 更新后再滚动
        requestAnimationFrame(() => {
            scrollToBottom();
        });
    }
}

/**
 * 删除消息
 */
function removeMessage(id) {
    const messageEl = document.getElementById(id);
    if (messageEl) {
        messageEl.remove();
    }
}

/**
 * 调用律师团队AI
 */
async function callLawyerTeamAI(message, onChunk) {
    const headers = {
        'X-Source': 'openapi',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LAWYER_CONFIG.API_KEY}`
    };

    const payload = {
        assistant_id: LAWYER_CONFIG.AGENT_ID,
        user_id: `web_user_${Date.now()}`,
        stream: true,
        messages: [
            {
                role: 'user',
                content: [
                    {
                        type: 'text',
                        text: message
                    }
                ]
            }
        ]
    };

    try {
        const response = await fetch(LAWYER_CONFIG.API_URL, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6).trim();
                    if (data === '[DONE]') continue;

                    try {
                        const json = JSON.parse(data);
                        const content = json?.choices?.[0]?.delta?.content;
                        if (content) {
                            accumulated += content;
                            onChunk(content, accumulated);
                        }
                    } catch (e) {
                        // 忽略解析错误
                    }
                }
            }
        }

        return accumulated;
    } catch (error) {
        console.error('律师团队AI调用失败:', error);
        throw error;
    }
}

/**
 * 解析并显示律师回复
 */
function parseAndDisplayLawyerReplies(fullReply) {
    console.log('=== 开始解析律师回复 ===');
    console.log('完整回复长度:', fullReply.length);
    console.log('完整回复内容:', fullReply.substring(0, 200) + '...');
    
    // 尝试按"律师X号"拆分
    const lawyerPattern = /律师\d+号[：:]/g;
    const matches = [...fullReply.matchAll(lawyerPattern)];
    
    console.log('找到律师编号标记数量:', matches.length);
    
    if (matches.length === 0) {
        console.log('没有找到律师编号标记，保持原样显示');
        addLawyerReplyMessageToDOM(0, fullReply, true);
        return;
    }
    
    // 拆分每个律师的回复
    const lawyerReplies = [];
    matches.forEach((match, index) => {
        const startIndex = match.index;
        const endIndex = index < matches.length - 1 ? matches[index + 1].index : fullReply.length;
        const content = fullReply.substring(startIndex, endIndex).trim();
        
        if (content) {
            // 提取律师编号
            const lawyerMatch = content.match(/律师(\d+)号[：:]/);
            const lawyerNumber = lawyerMatch ? parseInt(lawyerMatch[1]) : (index + 1);
            
            const replyContent = content.replace(/律师\d+号[：:]\s*/, '').trim();
            console.log(`律师${lawyerNumber}号回复长度:`, replyContent.length);
            
            lawyerReplies.push({
                number: lawyerNumber,
                content: replyContent
            });
        }
    });
    
    console.log('解析出的律师回复数量:', lawyerReplies.length);
    
    // 显示每个律师的回复
    lawyerReplies.forEach((reply, index) => {
        console.log(`正在添加第${index + 1}个律师回复，编号:`, reply.number);
        addLawyerReplyMessageToDOM(reply.number, reply.content, true);
    });
    
    // 所有卡片生成后，强制滚动到底部
    scrollToBottom(true);
    
    console.log('=== 律师回复解析完成 ===');
}

/**
 * 添加律师回复消息到DOM
 */
function addLawyerReplyMessageToDOM(lawyerNumber, content, save = true) {
    const messageEl = document.createElement('div');
    messageEl.className = 'lawyer-message lawyer-reply-message';

    const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];
    const color = lawyerNumber > 0 ? colors[(lawyerNumber - 1) % colors.length] : '#6b7280';

    // 格式化内容（支持markdown）
    let formattedContent = content;
    if (typeof marked !== 'undefined') {
        formattedContent = marked.parse(content);
    } else {
        formattedContent = content.replace(/\n/g, '<br>');
    }

    const displayName = lawyerNumber > 0 ? `律师${lawyerNumber}号` : '律师团队';
    const avatar = lawyerNumber > 0 ? '💼' : '👨‍⚖️';

    messageEl.innerHTML = `
        <div class="message-header">
            <div class="message-avatar" style="background-color: ${color};">${avatar}</div>
            <span class="message-role" style="color: ${color};">${displayName}</span>
            <button class="open-editor-btn" title="打开编辑器">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                编辑
            </button>
        </div>
        <div class="message-content">${formattedContent}</div>
    `;

    // 绑定编辑器按钮事件
    const editorBtn = messageEl.querySelector('.open-editor-btn');
    if (editorBtn) {
        editorBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('编辑按钮被点击，内容长度:', formattedContent.length);
            openLawyerEditor(formattedContent);
        });
    }

    lawyerMessagesContainer.appendChild(messageEl);
    scrollToBottom();

    // 保存到聊天记录
    if (save) {
        lawyerMessages.push({
            type: 'lawyer',
            lawyerNumber,
            content,
            timestamp: Date.now()
        });
        saveLawyerMessages();
    }
}

/**
 * 滚动到底部
 */
function scrollToBottom(force = false) {
    if (autoScrollEnabled || force) {
        // 强制浏览器重新计算布局
        void lawyerMessagesContainer.offsetHeight;
        
        // 设置滚动位置
        lawyerMessagesContainer.scrollTop = lawyerMessagesContainer.scrollHeight;
        
        // 再次确保滚动到底部（处理可能的异步内容加载）
        requestAnimationFrame(() => {
            lawyerMessagesContainer.scrollTop = lawyerMessagesContainer.scrollHeight;
        });
    }
}

/**
 * 清理HTML标签
 */
function cleanHtmlTags(text) {
    return text.replace(/<[^>]*>/g, '');
}

/**
 * HTML转义
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== 文件上传处理 ====================

/**
 * 处理图片上传
 */
async function handleLawyerImageUpload(e) {
    const files = Array.from(e.target.files);

    for (const file of files) {
        const reader = new FileReader();
        reader.onload = async (event) => {
            const dataUrl = event.target.result;

            // 添加到上传列表
            const fileObj = {
                type: 'image',
                data: dataUrl,
                text: ''
            };
            lawyerUploadedFiles.push(fileObj);

            // 显示预览
            const preview = document.createElement('div');
            preview.className = 'preview-item';
            preview.innerHTML = `
                <img src="${dataUrl}" alt="预览">
                <button class="preview-remove" onclick="removeLawyerPreview(${lawyerUploadedFiles.length - 1})">×</button>
                <div class="preview-status">OCR处理中...</div>
            `;
            lawyerPreviewContainer.appendChild(preview);

            // OCR处理
            try {
                const text = await performOCR(dataUrl);
                fileObj.text = text;
                preview.querySelector('.preview-status').textContent = '✓ 已识别';
                preview.querySelector('.preview-status').style.color = '#10b981';
            } catch (error) {
                console.error('OCR失败:', error);
                preview.querySelector('.preview-status').textContent = 'OCR失败';
                preview.querySelector('.preview-status').style.color = '#ef4444';
            }
        };
        reader.readAsDataURL(file);
    }

    e.target.value = '';
}

/**
 * 处理文件上传
 */
async function handleLawyerFileUpload(e) {
    const files = Array.from(e.target.files);

    for (const file of files) {
        try {
            let text = '';

            // 根据文件类型处理
            if (file.name.endsWith('.txt')) {
                text = await readTextFile(file);
            } else if (file.name.endsWith('.pdf')) {
                text = await readPDFFile(file);
            } else if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
                text = await readDocxFile(file);
            } else {
                alert(`不支持的文件格式: ${file.name}`);
                continue;
            }

            // 添加到上传列表
            const fileObj = {
                type: 'file',
                data: file.name,
                text: text
            };
            lawyerUploadedFiles.push(fileObj);

            // 显示预览
            const preview = document.createElement('div');
            preview.className = 'preview-item file-preview';
            preview.innerHTML = `
                <div class="file-icon">📄</div>
                <div class="file-name">${file.name}</div>
                <button class="preview-remove" onclick="removeLawyerPreview(${lawyerUploadedFiles.length - 1})">×</button>
            `;
            lawyerPreviewContainer.appendChild(preview);

        } catch (error) {
            console.error('文件读取失败:', error);
            alert(`文件读取失败: ${file.name}`);
        }
    }

    e.target.value = '';
}

/**
 * 移除预览
 */
function removeLawyerPreview(index) {
    lawyerUploadedFiles.splice(index, 1);
    renderLawyerPreviews();
}

/**
 * 重新渲染预览
 */
function renderLawyerPreviews() {
    lawyerPreviewContainer.innerHTML = '';
    lawyerUploadedFiles.forEach((file, index) => {
        const preview = document.createElement('div');
        if (file.type === 'image') {
            preview.className = 'preview-item';
            preview.innerHTML = `
                <img src="${file.data}" alt="预览">
                <button class="preview-remove" onclick="removeLawyerPreview(${index})">×</button>
            `;
        } else {
            preview.className = 'preview-item file-preview';
            preview.innerHTML = `
                <div class="file-icon">📄</div>
                <div class="file-name">${file.data}</div>
                <button class="preview-remove" onclick="removeLawyerPreview(${index})">×</button>
            `;
        }
        lawyerPreviewContainer.appendChild(preview);
    });
}

/**
 * OCR识别
 */
async function performOCR(imageData) {
    if (typeof Tesseract === 'undefined') {
        throw new Error('Tesseract.js 未加载');
    }

    const result = await Tesseract.recognize(
        imageData,
        'chi_sim+eng',
        {
            logger: m => console.log(m)
        }
    );

    return result.data.text;
}

/**
 * 读取文本文件
 */
function readTextFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

/**
 * 读取PDF文件
 */
async function readPDFFile(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(item => item.str).join(' ');
        text += pageText + '\n';
    }

    return text;
}

/**
 * 读取DOCX文件
 */
async function readDocxFile(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
}

// ==================== 文档编辑器 ====================

/**
 * 打开文档编辑器
 */
function openLawyerEditor(content) {
    console.log('打开编辑器，侧边栏元素:', lawyerEditorSidebar);
    console.log('编辑器内容元素:', lawyerEditorContent);
    
    if (!lawyerEditorSidebar || !lawyerEditorContent) {
        console.error('编辑器元素未找到！');
        return;
    }
    
    lawyerEditorContent.innerHTML = content;
    lawyerEditorSidebar.classList.add('active');
    console.log('编辑器已打开');
}

/**
 * 保存为DOC
 */
function saveLawyerEditorAsDoc() {
    const content = lawyerEditorContent.innerHTML;
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>律师团队分析报告</title>
        </head>
        <body>
            ${content}
        </body>
        </html>
    `;

    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `律师团队分析报告_${new Date().toLocaleDateString()}.doc`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * 保存为PDF
 */
async function saveLawyerEditorAsPdf() {
    if (typeof html2pdf === 'undefined') {
        alert('PDF生成库未加载');
        return;
    }

    const element = lawyerEditorContent;
    const opt = {
        margin: 1,
        filename: `律师团队分析报告_${new Date().toLocaleDateString()}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    await html2pdf().set(opt).from(element).save();
}
