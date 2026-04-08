// API 配置文件
// 开发环境使用本地地址，生产环境使用云服务器地址

const API_CONFIG = {
    // 开发环境
    DEV_API_BASE: 'http://localhost:3000',
    
    // 生产环境 - 你的云服务器地址
    PROD_API_BASE: 'http://8.138.47.118:3000',
    
    // 自动判断环境
    get API_BASE() {
        // 如果是本地开发（localhost 或 127.0.0.1）
        if (window.location.hostname === 'localhost' || 
            window.location.hostname === '127.0.0.1' ||
            window.location.hostname === '0.0.0.0') {
            return this.DEV_API_BASE;
        }
        // 否则使用生产环境地址
        return this.PROD_API_BASE;
    }
};

// 导出配置
if (typeof module !== 'undefined' && module.exports) {
    module.exports = API_CONFIG;
}
