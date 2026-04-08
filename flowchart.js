// ==================== 专业流程图绘制功能 ====================

// 流程图状态
let flowchartState = {
    nodes: [],
    connections: [],
    selectedNodes: [],
    selectedConnection: null,
    currentTool: 'select',
    isDragging: false,
    isResizing: false,
    isConnecting: false,
    isPanning: false,
    connectingStart: null,
    connectingStartAnchor: null,
    tempLineEnd: null,
    zoom: 1,
    panOffset: { x: 0, y: 0 },
    gridSize: 20,
    showGrid: true,
    snapToGrid: true,
    resizeHandle: null,
    dragStartPos: null,
    lastDragPos: null,
    lastPanPoint: null,
    dragVelocity: null,
    panVelocity: null,
    history: [],
    historyIndex: -1,
    clipboard: null
};

// 历史记录
let flowchartHistory = [];

// 当前流程图
let currentFlowchart = null;

// Canvas 和 Context
let canvas, ctx, container;

// 节点类型配置
const NODE_TYPES = {
    rect: { 
        name: '矩形', 
        defaultWidth: 140, 
        defaultHeight: 60, 
        borderRadius: 4,
        fillColor: '#ffffff',
        strokeColor: '#333333'
    },
    diamond: { 
        name: '菱形', 
        defaultWidth: 100, 
        defaultHeight: 100,
        fillColor: '#ffffff',
        strokeColor: '#333333'
    },
    circle: { 
        name: '圆形', 
        defaultWidth: 80, 
        defaultHeight: 80,
        fillColor: '#ffffff',
        strokeColor: '#333333'
    },
    roundedRect: { 
        name: '圆角矩形', 
        defaultWidth: 120, 
        defaultHeight: 50, 
        borderRadius: 25,
        fillColor: '#e3f2fd',
        strokeColor: '#1976d2'
    },
    parallelogram: { 
        name: '平行四边形', 
        defaultWidth: 140, 
        defaultHeight: 60,
        fillColor: '#fff3e0',
        strokeColor: '#f57c00'
    }
};

// 初始化流程图功能
function initFlowchart() {
    container = document.getElementById('flowchartCanvasContainer');
    canvas = document.getElementById('flowchartCanvas');
    ctx = canvas.getContext('2d');
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 绑定事件
    bindFlowchartEvents();
    loadFlowchartHistory();
    
    // 初始化历史
    saveState();
}

function resizeCanvas() {
    if (!container || !canvas) return;
    
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    
    renderFlowchart();
}

// 绑定事件
function bindFlowchartEvents() {
    // 工具栏按钮
    document.getElementById('fcNewBtn')?.addEventListener('click', createNewFlowchart);
    document.getElementById('fcSaveBtn')?.addEventListener('click', saveCurrentFlowchart);
    document.getElementById('fcSelectBtn')?.addEventListener('click', () => setTool('select'));
    document.getElementById('fcRectBtn')?.addEventListener('click', () => setTool('rect'));
    document.getElementById('fcDiamondBtn')?.addEventListener('click', () => setTool('diamond'));
    document.getElementById('fcCircleBtn')?.addEventListener('click', () => setTool('circle'));
    document.getElementById('fcRoundedRectBtn')?.addEventListener('click', () => setTool('roundedRect'));
    document.getElementById('fcParallelogramBtn')?.addEventListener('click', () => setTool('parallelogram'));
    document.getElementById('fcLineBtn')?.addEventListener('click', () => setTool('line'));
    document.getElementById('fcDeleteBtn')?.addEventListener('click', deleteSelected);
    document.getElementById('fcClearBtn')?.addEventListener('click', clearCanvas);
    document.getElementById('fcZoomInBtn')?.addEventListener('click', () => zoomCanvas(1.2));
    document.getElementById('fcZoomOutBtn')?.addEventListener('click', () => zoomCanvas(0.8));
    document.getElementById('fcExportBtn')?.addEventListener('click', exportImage);
    
    // 画布事件
    canvas?.addEventListener('mousedown', handleMouseDown);
    canvas?.addEventListener('mousemove', handleMouseMove);
    canvas?.addEventListener('mouseup', handleMouseUp);
    canvas?.addEventListener('dblclick', handleDoubleClick);
    canvas?.addEventListener('wheel', handleWheel);
    canvas?.addEventListener('contextmenu', handleContextMenu);
    
    // 键盘事件
    document.addEventListener('keydown', handleKeyDown);
}

function setTool(tool) {
    flowchartState.currentTool = tool;
    flowchartState.selectedNodes = [];
    
    // 更新按钮状态
    document.querySelectorAll('.toolbar-btn-icon').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const btnMap = {
        'select': 'fcSelectBtn',
        'rect': 'fcRectBtn',
        'diamond': 'fcDiamondBtn',
        'circle': 'fcCircleBtn',
        'roundedRect': 'fcRoundedRectBtn',
        'parallelogram': 'fcParallelogramBtn',
        'line': 'fcLineBtn'
    };
    
    const btnId = btnMap[tool];
    if (btnId) {
        document.getElementById(btnId)?.classList.add('active');
    }
    
    // 更新光标
    canvas.style.cursor = tool === 'select' ? 'default' : 'crosshair';
    
    renderFlowchart();
}

// 坐标转换
function screenToCanvas(x, y) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (x - rect.left - flowchartState.panOffset.x) / flowchartState.zoom,
        y: (y - rect.top - flowchartState.panOffset.y) / flowchartState.zoom
    };
}

function canvasToScreen(x, y) {
    return {
        x: x * flowchartState.zoom + flowchartState.panOffset.x,
        y: y * flowchartState.zoom + flowchartState.panOffset.y
    };
}

// 鼠标事件处理
function handleMouseDown(e) {
    const pos = screenToCanvas(e.clientX, e.clientY);
    
    // 中键或空格+左键平移
    if (e.button === 1 || (e.button === 0 && e.spaceKey)) {
        flowchartState.isPanning = true;
        flowchartState.lastPanPoint = { x: e.clientX, y: e.clientY };
        flowchartState.panVelocity = { x: 0, y: 0 };
        canvas.style.cursor = 'grabbing';
        return;
    }
    
    if (e.button !== 0) return;
    
    // 检查是否点击调整大小手柄
    if (flowchartState.selectedNodes.length === 1) {
        const handle = getResizeHandle(pos, flowchartState.selectedNodes[0]);
        if (handle) {
            flowchartState.isResizing = true;
            flowchartState.resizeHandle = handle;
            flowchartState.dragStartPos = pos;
            return;
        }
    }
    
    // 检查是否点击连接点
    const anchor = getAnchorAtPosition(pos);
    if (anchor && flowchartState.currentTool === 'line') {
        flowchartState.isConnecting = true;
        flowchartState.connectingStart = anchor.node;
        flowchartState.connectingStartAnchor = anchor.position;
        return;
    }
    
    if (flowchartState.currentTool === 'select') {
        const clickedNode = getNodeAtPosition(pos.x, pos.y);
        
        if (clickedNode) {
            if (e.ctrlKey || e.metaKey) {
                // 多选
                const index = flowchartState.selectedNodes.indexOf(clickedNode);
                if (index >= 0) {
                    flowchartState.selectedNodes.splice(index, 1);
                } else {
                    flowchartState.selectedNodes.push(clickedNode);
                }
            } else {
                // 单选
                if (!flowchartState.selectedNodes.includes(clickedNode)) {
                    flowchartState.selectedNodes = [clickedNode];
                }
                flowchartState.isDragging = true;
                flowchartState.dragStartPos = pos;
                flowchartState.dragVelocity = { x: 0, y: 0 };
                flowchartState.lastDragPos = pos;
            }
        } else {
            flowchartState.selectedNodes = [];
        }
        
        renderFlowchart();
    } else if (flowchartState.currentTool === 'line') {
        // 连线模式下点击空白处不做操作
    } else if (['rect', 'diamond', 'circle', 'roundedRect', 'parallelogram'].includes(flowchartState.currentTool)) {
        createNode(flowchartState.currentTool, pos.x, pos.y);
        setTool('select');
    }
}

function handleMouseMove(e) {
    const pos = screenToCanvas(e.clientX, e.clientY);
    
    if (flowchartState.isPanning) {
        const dx = e.clientX - flowchartState.lastPanPoint.x;
        const dy = e.clientY - flowchartState.lastPanPoint.y;
        
        // 记录速度用于惯性滚动
        flowchartState.panVelocity = {
            x: dx * 0.5,
            y: dy * 0.5
        };
        
        flowchartState.panOffset.x += dx;
        flowchartState.panOffset.y += dy;
        flowchartState.lastPanPoint = { x: e.clientX, y: e.clientY };
        requestAnimationFrame(() => renderFlowchart());
        return;
    }
    
    if (flowchartState.isResizing && flowchartState.selectedNodes.length === 1) {
        const node = flowchartState.selectedNodes[0];
        const handle = flowchartState.resizeHandle;
        const dx = pos.x - flowchartState.dragStartPos.x;
        const dy = pos.y - flowchartState.dragStartPos.y;
        
        // 根据手柄调整节点大小
        if (handle.includes('e')) {
            node.width = Math.max(40, node.width + dx);
        }
        if (handle.includes('w')) {
            const newWidth = Math.max(40, node.width - dx);
            node.x += node.width - newWidth;
            node.width = newWidth;
        }
        if (handle.includes('s')) {
            node.height = Math.max(30, node.height + dy);
        }
        if (handle.includes('n')) {
            const newHeight = Math.max(30, node.height - dy);
            node.y += node.height - newHeight;
            node.height = newHeight;
        }
        
        flowchartState.dragStartPos = pos;
        requestAnimationFrame(() => renderFlowchart());
        return;
    }
    
    if (flowchartState.isDragging && flowchartState.selectedNodes.length > 0) {
        const dx = pos.x - flowchartState.lastDragPos.x;
        const dy = pos.y - flowchartState.lastDragPos.y;
        
        // 记录速度用于惯性移动
        flowchartState.dragVelocity = {
            x: dx * 0.5,
            y: dy * 0.5
        };
        
        flowchartState.selectedNodes.forEach(node => {
            node.x += dx;
            node.y += dy;
        });
        
        flowchartState.lastDragPos = pos;
        requestAnimationFrame(() => renderFlowchart());
        return;
    }
    
    if (flowchartState.isConnecting) {
        flowchartState.tempLineEnd = pos;
        requestAnimationFrame(() => renderFlowchart());
        return;
    }
    
    // 更新光标
    if (flowchartState.currentTool === 'select' && flowchartState.selectedNodes.length === 1) {
        const handle = getResizeHandle(pos, flowchartState.selectedNodes[0]);
        if (handle) {
            canvas.style.cursor = getResizeCursor(handle);
        } else {
            canvas.style.cursor = getNodeAtPosition(pos.x, pos.y) ? 'move' : 'default';
        }
    }
}

function handleMouseUp(e) {
    const pos = screenToCanvas(e.clientX, e.clientY);
    
    if (flowchartState.isPanning) {
        flowchartState.isPanning = false;
        canvas.style.cursor = flowchartState.currentTool === 'select' ? 'default' : 'crosshair';
        
        // 惯性滚动
        if (flowchartState.panVelocity) {
            animateInertia('pan');
        }
        return;
    }
    
    if (flowchartState.isResizing) {
        flowchartState.isResizing = false;
        flowchartState.resizeHandle = null;
        
        // 对齐到网格
        if (flowchartState.snapToGrid && flowchartState.selectedNodes.length > 0) {
            const node = flowchartState.selectedNodes[0];
            node.x = Math.round(node.x / flowchartState.gridSize) * flowchartState.gridSize;
            node.y = Math.round(node.y / flowchartState.gridSize) * flowchartState.gridSize;
            node.width = Math.round(node.width / flowchartState.gridSize) * flowchartState.gridSize;
            node.height = Math.round(node.height / flowchartState.gridSize) * flowchartState.gridSize;
        }
        
        saveState();
        renderFlowchart();
        return;
    }
    
    if (flowchartState.isDragging) {
        flowchartState.isDragging = false;
        
        // 对齐到网格
        if (flowchartState.snapToGrid) {
            flowchartState.selectedNodes.forEach(node => {
                node.x = Math.round(node.x / flowchartState.gridSize) * flowchartState.gridSize;
                node.y = Math.round(node.y / flowchartState.gridSize) * flowchartState.gridSize;
            });
        }
        
        saveState();
        renderFlowchart();
        return;
    }
    
    if (flowchartState.isConnecting) {
        const anchor = getAnchorAtPosition(pos);
        
        if (anchor && anchor.node !== flowchartState.connectingStart) {
            createConnection(
                flowchartState.connectingStart,
                flowchartState.connectingStartAnchor,
                anchor.node,
                anchor.position
            );
            saveState();
        }
        
        flowchartState.isConnecting = false;
        flowchartState.connectingStart = null;
        flowchartState.connectingStartAnchor = null;
        flowchartState.tempLineEnd = null;
        renderFlowchart();
    }
}

// 惯性动画
function animateInertia(type) {
    const velocity = type === 'pan' ? flowchartState.panVelocity : flowchartState.dragVelocity;
    
    if (!velocity) return;
    
    const friction = 0.95;
    const threshold = 0.1;
    
    function step() {
        if (Math.abs(velocity.x) < threshold && Math.abs(velocity.y) < threshold) {
            return;
        }
        
        velocity.x *= friction;
        velocity.y *= friction;
        
        if (type === 'pan') {
            flowchartState.panOffset.x += velocity.x;
            flowchartState.panOffset.y += velocity.y;
        } else if (type === 'drag' && flowchartState.selectedNodes.length > 0) {
            flowchartState.selectedNodes.forEach(node => {
                node.x += velocity.x;
                node.y += velocity.y;
                
                if (flowchartState.snapToGrid) {
                    node.x = Math.round(node.x / flowchartState.gridSize) * flowchartState.gridSize;
                    node.y = Math.round(node.y / flowchartState.gridSize) * flowchartState.gridSize;
                }
            });
        }
        
        renderFlowchart();
        requestAnimationFrame(step);
    }
    
    requestAnimationFrame(step);
}

function handleDoubleClick(e) {
    const pos = screenToCanvas(e.clientX, e.clientY);
    const clickedNode = getNodeAtPosition(pos.x, pos.y);
    
    if (clickedNode) {
        const newText = prompt('输入节点文本：', clickedNode.text);
        if (newText !== null) {
            clickedNode.text = newText;
            saveState();
            renderFlowchart();
        }
    }
}

function handleWheel(e) {
    e.preventDefault();
    
    if (e.ctrlKey) {
        // 缩放
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        zoomCanvas(factor, e.clientX, e.clientY);
    } else {
        // 平移
        flowchartState.panOffset.x -= e.deltaX;
        flowchartState.panOffset.y -= e.deltaY;
        renderFlowchart();
    }
}

function handleContextMenu(e) {
    e.preventDefault();
    // 可以添加右键菜单
}

function handleKeyDown(e) {
    // 空格键平移
    if (e.code === 'Space' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        e.spaceKey = true;
    }
    
    // 删除
    if ((e.key === 'Delete' || e.key === 'Backspace') && flowchartState.selectedNodes.length > 0) {
        deleteSelected();
    }
    
    // 撤销 Ctrl+Z
    if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        undo();
    }
    
    // 重做 Ctrl+Y
    if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        redo();
    }
    
    // 复制 Ctrl+C
    if (e.ctrlKey && e.key === 'c') {
        e.preventDefault();
        copyNodes();
    }
    
    // 粘贴 Ctrl+V
    if (e.ctrlKey && e.key === 'v') {
        e.preventDefault();
        pasteNodes();
    }
    
    // 全选 Ctrl+A
    if (e.ctrlKey && e.key === 'a') {
        e.preventDefault();
        flowchartState.selectedNodes = [...flowchartState.nodes];
        renderFlowchart();
    }
}

// 节点操作
function createNode(type, x, y) {
    const config = NODE_TYPES[type];
    if (!config) return;
    
    const node = {
        id: Date.now() + Math.random(),
        type: type,
        x: x - config.defaultWidth / 2,
        y: y - config.defaultHeight / 2,
        width: config.defaultWidth,
        height: config.defaultHeight,
        text: config.name,
        fillColor: config.fillColor,
        strokeColor: config.strokeColor,
        strokeWidth: 2,
        borderRadius: config.borderRadius || 0,
        fontSize: 14,
        fontColor: '#333333'
    };
    
    // 对齐到网格
    if (flowchartState.snapToGrid) {
        node.x = Math.round(node.x / flowchartState.gridSize) * flowchartState.gridSize;
        node.y = Math.round(node.y / flowchartState.gridSize) * flowchartState.gridSize;
    }
    
    flowchartState.nodes.push(node);
    flowchartState.selectedNodes = [node];
    saveState();
    renderFlowchart();
}

function createConnection(startNode, startAnchor, endNode, endAnchor) {
    // 检查是否已存在相同连线
    const exists = flowchartState.connections.some(
        conn => conn.startNode === startNode.id && 
                conn.endNode === endNode.id &&
                conn.startAnchor === startAnchor &&
                conn.endAnchor === endAnchor
    );
    
    if (!exists) {
        flowchartState.connections.push({
            id: Date.now() + Math.random(),
            startNode: startNode.id,
            startAnchor: startAnchor,
            endNode: endNode.id,
            endAnchor: endAnchor,
            lineType: 'bezier',
            color: '#333333',
            width: 2,
            label: ''
        });
    }
}

function getNodeAtPosition(x, y) {
    for (let i = flowchartState.nodes.length - 1; i >= 0; i--) {
        const node = flowchartState.nodes[i];
        
        if (node.type === 'diamond') {
            const cx = node.x + node.width / 2;
            const cy = node.y + node.height / 2;
            const dx = Math.abs(x - cx);
            const dy = Math.abs(y - cy);
            if (dx / (node.width / 2) + dy / (node.height / 2) <= 1) return node;
        } else if (node.type === 'circle' || node.type === 'roundedRect') {
            const cx = node.x + node.width / 2;
            const cy = node.y + node.height / 2;
            const rx = node.width / 2;
            const ry = node.height / 2;
            if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) return node;
        } else {
            if (x >= node.x && x <= node.x + node.width &&
                y >= node.y && y <= node.y + node.height) {
                return node;
            }
        }
    }
    return null;
}

function getAnchorAtPosition(pos) {
    for (const node of flowchartState.nodes) {
        const anchors = getNodeAnchors(node);
        for (const anchor of anchors) {
            const dx = pos.x - anchor.x;
            const dy = pos.y - anchor.y;
            if (dx * dx + dy * dy < 100) { // 10px radius
                return { node, position: anchor.position, x: anchor.x, y: anchor.y };
            }
        }
    }
    return null;
}

function getNodeAnchors(node) {
    return [
        { position: 'top', x: node.x + node.width / 2, y: node.y },
        { position: 'bottom', x: node.x + node.width / 2, y: node.y + node.height },
        { position: 'left', x: node.x, y: node.y + node.height / 2 },
        { position: 'right', x: node.x + node.width, y: node.y + node.height / 2 }
    ];
}

function getResizeHandle(pos, node) {
    const handleSize = 8;
    const handles = [
        { position: 'nw', x: node.x, y: node.y },
        { position: 'ne', x: node.x + node.width, y: node.y },
        { position: 'sw', x: node.x, y: node.y + node.height },
        { position: 'se', x: node.x + node.width, y: node.y + node.height },
        { position: 'n', x: node.x + node.width / 2, y: node.y },
        { position: 's', x: node.x + node.width / 2, y: node.y + node.height },
        { position: 'w', x: node.x, y: node.y + node.height / 2 },
        { position: 'e', x: node.x + node.width, y: node.y + node.height / 2 }
    ];
    
    for (const handle of handles) {
        if (Math.abs(pos.x - handle.x) < handleSize && Math.abs(pos.y - handle.y) < handleSize) {
            return handle.position;
        }
    }
    
    return null;
}

function getResizeCursor(handle) {
    const cursors = {
        'nw': 'nwse-resize', 'se': 'nwse-resize',
        'ne': 'nesw-resize', 'sw': 'nesw-resize',
        'n': 'ns-resize', 's': 'ns-resize',
        'w': 'ew-resize', 'e': 'ew-resize'
    };
    return cursors[handle] || 'default';
}

function deleteSelected() {
    if (flowchartState.selectedNodes.length > 0) {
        const nodeIds = flowchartState.selectedNodes.map(n => n.id);
        flowchartState.nodes = flowchartState.nodes.filter(n => !nodeIds.includes(n.id));
        flowchartState.connections = flowchartState.connections.filter(
            c => !nodeIds.includes(c.startNode) && !nodeIds.includes(c.endNode)
        );
        flowchartState.selectedNodes = [];
        saveState();
        renderFlowchart();
    }
}

function clearCanvas() {
    if (confirm('确定要清空画布吗？')) {
        flowchartState.nodes = [];
        flowchartState.connections = [];
        flowchartState.selectedNodes = [];
        saveState();
        renderFlowchart();
    }
}

// 历史记录
function saveState() {
    const state = {
        nodes: JSON.parse(JSON.stringify(flowchartState.nodes)),
        connections: JSON.parse(JSON.stringify(flowchartState.connections))
    };
    
    // 如果在历史中间进行了新操作，删除后面的历史
    flowchartState.history = flowchartState.history.slice(0, flowchartState.historyIndex + 1);
    flowchartState.history.push(state);
    flowchartState.historyIndex = flowchartState.history.length - 1;
    
    // 限制历史记录数量
    if (flowchartState.history.length > 50) {
        flowchartState.history.shift();
        flowchartState.historyIndex--;
    }
}

function undo() {
    if (flowchartState.historyIndex > 0) {
        flowchartState.historyIndex--;
        const state = flowchartState.history[flowchartState.historyIndex];
        flowchartState.nodes = JSON.parse(JSON.stringify(state.nodes));
        flowchartState.connections = JSON.parse(JSON.stringify(state.connections));
        flowchartState.selectedNodes = [];
        renderFlowchart();
    }
}

function redo() {
    if (flowchartState.historyIndex < flowchartState.history.length - 1) {
        flowchartState.historyIndex++;
        const state = flowchartState.history[flowchartState.historyIndex];
        flowchartState.nodes = JSON.parse(JSON.stringify(state.nodes));
        flowchartState.connections = JSON.parse(JSON.stringify(state.connections));
        flowchartState.selectedNodes = [];
        renderFlowchart();
    }
}

// 复制粘贴
function copyNodes() {
    if (flowchartState.selectedNodes.length > 0) {
        flowchartState.clipboard = JSON.parse(JSON.stringify(flowchartState.selectedNodes));
    }
}

function pasteNodes() {
    if (flowchartState.clipboard && flowchartState.clipboard.length > 0) {
        const offset = 20;
        const newNodes = flowchartState.clipboard.map(node => ({
            ...node,
            id: Date.now() + Math.random(),
            x: node.x + offset,
            y: node.y + offset
        }));
        
        flowchartState.nodes.push(...newNodes);
        flowchartState.selectedNodes = newNodes;
        saveState();
        renderFlowchart();
    }
}

// 缩放
function zoomCanvas(factor, centerX, centerY) {
    const oldZoom = flowchartState.zoom;
    flowchartState.zoom *= factor;
    flowchartState.zoom = Math.max(0.25, Math.min(3, flowchartState.zoom));
    
    // 以鼠标位置为中心缩放
    if (centerX !== undefined && centerY !== undefined) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = centerX - rect.left;
        const mouseY = centerY - rect.top;
        
        flowchartState.panOffset.x = mouseX - (mouseX - flowchartState.panOffset.x) * flowchartState.zoom / oldZoom;
        flowchartState.panOffset.y = mouseY - (mouseY - flowchartState.panOffset.y) * flowchartState.zoom / oldZoom;
    }
    
    renderFlowchart();
}

// 渲染
function renderFlowchart() {
    if (!ctx || !canvas) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 白色背景
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.save();
    ctx.translate(flowchartState.panOffset.x, flowchartState.panOffset.y);
    ctx.scale(flowchartState.zoom, flowchartState.zoom);
    
    // 绘制网格
    if (flowchartState.showGrid) {
        drawGrid();
    }
    
    // 绘制连线
    flowchartState.connections.forEach(conn => {
        const startNode = flowchartState.nodes.find(n => n.id === conn.startNode);
        const endNode = flowchartState.nodes.find(n => n.id === conn.endNode);
        
        if (startNode && endNode) {
            drawConnection(conn, startNode, endNode);
        }
    });
    
    // 绘制临时连线
    if (flowchartState.isConnecting && flowchartState.connectingStart && flowchartState.tempLineEnd) {
        const startNode = flowchartState.connectingStart;
        const anchors = getNodeAnchors(startNode);
        const anchor = anchors.find(a => a.position === flowchartState.connectingStartAnchor);
        
        if (anchor) {
            ctx.beginPath();
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            
            drawBezierLine(anchor.x, anchor.y, flowchartState.tempLineEnd.x, flowchartState.tempLineEnd.y);
            
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }
    
    // 绘制节点
    flowchartState.nodes.forEach(node => {
        const isSelected = flowchartState.selectedNodes.includes(node);
        drawNode(node, isSelected);
    });
    
    ctx.restore();
}

function drawGrid() {
    const gridSize = flowchartState.gridSize;
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    const startX = Math.floor(-flowchartState.panOffset.x / flowchartState.zoom / gridSize) * gridSize;
    const startY = Math.floor(-flowchartState.panOffset.y / flowchartState.zoom / gridSize) * gridSize;
    const endX = startX + canvas.width / flowchartState.zoom + gridSize * 2;
    const endY = startY + canvas.height / flowchartState.zoom + gridSize * 2;
    
    ctx.beginPath();
    for (let x = startX; x < endX; x += gridSize) {
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
    }
    for (let y = startY; y < endY; y += gridSize) {
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
    }
    ctx.stroke();
}

function drawNode(node, isSelected) {
    ctx.save();
    
    // 阴影
    if (isSelected) {
        ctx.shadowColor = 'rgba(59, 130, 246, 0.3)';
        ctx.shadowBlur = 12;
    } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
    }
    
    ctx.fillStyle = node.fillColor;
    ctx.strokeStyle = isSelected ? '#3b82f6' : node.strokeColor;
    ctx.lineWidth = isSelected ? 3 : node.strokeWidth;
    
    if (node.type === 'rect') {
        // 矩形
        roundRect(ctx, node.x, node.y, node.width, node.height, node.borderRadius);
        ctx.fill();
        ctx.stroke();
    } else if (node.type === 'diamond') {
        // 菱形
        const cx = node.x + node.width / 2;
        const cy = node.y + node.height / 2;
        
        ctx.beginPath();
        ctx.moveTo(cx, node.y);
        ctx.lineTo(node.x + node.width, cy);
        ctx.lineTo(cx, node.y + node.height);
        ctx.lineTo(node.x, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    } else if (node.type === 'circle') {
        // 圆形/椭圆
        ctx.beginPath();
        ctx.ellipse(
            node.x + node.width / 2,
            node.y + node.height / 2,
            node.width / 2,
            node.height / 2,
            0, 0, Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
    } else if (node.type === 'roundedRect') {
        // 圆角矩形
        roundRect(ctx, node.x, node.y, node.width, node.height, node.borderRadius);
        ctx.fill();
        ctx.stroke();
    } else if (node.type === 'parallelogram') {
        // 平行四边形
        const offset = 15;
        ctx.beginPath();
        ctx.moveTo(node.x + offset, node.y);
        ctx.lineTo(node.x + node.width, node.y);
        ctx.lineTo(node.x + node.width - offset, node.y + node.height);
        ctx.lineTo(node.x, node.y + node.height);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }
    
    ctx.shadowColor = 'transparent';
    
    // 文本
    ctx.fillStyle = node.fontColor;
    ctx.font = `${node.fontSize}px "Microsoft YaHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 自动换行
    const words = node.text.split('');
    const maxWidth = node.width - 10;
    let lines = [];
    let currentLine = '';
    
    words.forEach(word => {
        const testLine = currentLine + word;
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    });
    lines.push(currentLine);
    
    const lineHeight = node.fontSize * 1.2;
    const startY = node.y + node.height / 2 - (lines.length - 1) * lineHeight / 2;
    
    lines.forEach((line, i) => {
        ctx.fillText(line, node.x + node.width / 2, startY + i * lineHeight);
    });
    
    // 选中时绘制调整手柄
    if (isSelected) {
        drawResizeHandles(node);
        
        // 绘制连接点
        if (flowchartState.currentTool === 'line') {
            drawAnchors(node);
        }
    }
    
    ctx.restore();
}

function drawResizeHandles(node) {
    const handles = [
        { x: node.x, y: node.y },
        { x: node.x + node.width, y: node.y },
        { x: node.x, y: node.y + node.height },
        { x: node.x + node.width, y: node.y + node.height },
        { x: node.x + node.width / 2, y: node.y },
        { x: node.x + node.width / 2, y: node.y + node.height },
        { x: node.x, y: node.y + node.height / 2 },
        { x: node.x + node.width, y: node.y + node.height / 2 }
    ];
    
    ctx.fillStyle = '#3b82f6';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    
    handles.forEach(h => {
        ctx.beginPath();
        ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    });
}

function drawAnchors(node) {
    const anchors = getNodeAnchors(node);
    
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    
    anchors.forEach(anchor => {
        ctx.beginPath();
        ctx.arc(anchor.x, anchor.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    });
}

function drawConnection(conn, startNode, endNode) {
    const startAnchors = getNodeAnchors(startNode);
    const endAnchors = getNodeAnchors(endNode);
    
    const startAnchor = startAnchors.find(a => a.position === conn.startAnchor);
    const endAnchor = endAnchors.find(a => a.position === conn.endAnchor);
    
    if (!startAnchor || !endAnchor) return;
    
    ctx.beginPath();
    ctx.strokeStyle = conn.color;
    ctx.lineWidth = conn.width;
    
    drawBezierLine(startAnchor.x, startAnchor.y, endAnchor.x, endAnchor.y);
    
    ctx.stroke();
    
    // 绘制箭头
    drawArrow(endAnchor.x, endAnchor.y, startAnchor.x, startAnchor.y);
}

function drawBezierLine(x1, y1, x2, y2) {
    // 计算控制点，使曲线更平滑
    const dx = x2 - x1;
    const dy = y2 - y1;
    
    let cx1, cy1, cx2, cy2;
    
    // 根据方向调整控制点
    if (Math.abs(dx) > Math.abs(dy)) {
        cx1 = x1 + dx * 0.4;
        cy1 = y1;
        cx2 = x2 - dx * 0.4;
        cy2 = y2;
    } else {
        cx1 = x1;
        cy1 = y1 + dy * 0.4;
        cx2 = x2;
        cy2 = y2 - dy * 0.4;
    }
    
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
}

function drawArrow(x, y, fromX, fromY) {
    const angle = Math.atan2(y - fromY, x - fromX);
    const arrowLength = 12;
    
    ctx.fillStyle = '#333333';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
        x - arrowLength * Math.cos(angle - Math.PI / 6),
        y - arrowLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
        x - arrowLength * Math.cos(angle + Math.PI / 6),
        y - arrowLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

// 保存和加载
function createNewFlowchart() {
    const name = prompt('输入流程图名称：', '未命名流程图');
    if (!name) return;
    
    currentFlowchart = {
        id: Date.now(),
        name: name,
        nodes: [],
        connections: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    flowchartState.nodes = [];
    flowchartState.connections = [];
    flowchartState.selectedNodes = [];
    flowchartState.history = [];
    flowchartState.historyIndex = -1;
    saveState();
    
    renderFlowchart();
    saveCurrentFlowchart();
}

function saveCurrentFlowchart() {
    if (!currentFlowchart) {
        currentFlowchart = {
            id: Date.now(),
            name: '未命名流程图',
            nodes: [],
            connections: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }
    
    currentFlowchart.nodes = JSON.parse(JSON.stringify(flowchartState.nodes));
    currentFlowchart.connections = JSON.parse(JSON.stringify(flowchartState.connections));
    currentFlowchart.updatedAt = new Date().toISOString();
    
    // 更新历史记录
    const existingIndex = flowchartHistory.findIndex(f => f.id === currentFlowchart.id);
    if (existingIndex >= 0) {
        flowchartHistory[existingIndex] = currentFlowchart;
    } else {
        flowchartHistory.unshift(currentFlowchart);
    }
    
    // 保存到 localStorage
    localStorage.setItem('flowchartHistory', JSON.stringify(flowchartHistory));
    
    // 更新UI
    renderFlowchartHistory();
    
    alert('保存成功！');
}

function loadFlowchartHistory() {
    const saved = localStorage.getItem('flowchartHistory');
    if (saved) {
        flowchartHistory = JSON.parse(saved);
    }
    
    renderFlowchartHistory();
}

function renderFlowchartHistory() {
    const container = document.getElementById('flowchartHistoryList');
    if (!container) return;
    
    if (flowchartHistory.length === 0) {
        container.innerHTML = `
            <div style="padding: 20px; text-align: center; color: var(--text-muted);">
                暂无流程图<br>
                <small>点击"新建"按钮创建</small>
            </div>
        `;
        return;
    }
    
    container.innerHTML = flowchartHistory.map(f => `
        <div class="flowchart-history-item ${currentFlowchart?.id === f.id ? 'active' : ''}" 
             onclick="loadFlowchart('${f.id}')">
            <div class="history-item-name">${f.name}</div>
            <div class="history-item-date">${new Date(f.updatedAt).toLocaleString('zh-CN')}</div>
        </div>
    `).join('');
}

function loadFlowchart(id) {
    const flowchart = flowchartHistory.find(f => f.id == id);
    if (!flowchart) return;
    
    currentFlowchart = flowchart;
    flowchartState.nodes = JSON.parse(JSON.stringify(flowchart.nodes || []));
    flowchartState.connections = JSON.parse(JSON.stringify(flowchart.connections || []));
    flowchartState.selectedNodes = [];
    flowchartState.history = [];
    flowchartState.historyIndex = -1;
    saveState();
    
    renderFlowchartHistory();
    renderFlowchart();
}

function exportImage() {
    // 创建临时画布
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    
    // 白色背景
    tempCtx.fillStyle = '#ffffff';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // 复制内容
    tempCtx.drawImage(canvas, 0, 0);
    
    // 下载
    const link = document.createElement('a');
    link.download = `${currentFlowchart?.name || '流程图'}_${Date.now()}.png`;
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
}

// 工具栏按钮事件
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btnFlowchart')?.addEventListener('click', () => {
        openModal('flowchartModal');
        setTimeout(() => {
            initFlowchart();
            setTool('select');
        }, 100);
    });
    
    document.getElementById('closeFlowchartBtn')?.addEventListener('click', () => {
        closeModal('flowchartModal');
    });
    
    document.getElementById('flowchartModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'flowchartModal') {
            closeModal('flowchartModal');
        }
    });
});
