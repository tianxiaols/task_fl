/**
 * 下载 Hugging Face 模型到工作目录
 * 用于解决网络访问问题
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// 使用镜像站点
const HF_MIRROR = 'https://hf-mirror.com';
const MODEL_NAME = 'sentence-transformers/all-MiniLM-L6-v2';

// 本地缓存目录（工作目录下）
const CACHE_DIR = path.join(__dirname, 'models', 'huggingface', 'hub');

// 需要下载的文件列表
const FILES_TO_DOWNLOAD = [
    'config.json',
    'pytorch_model.bin',
    'tokenizer.json',
    'tokenizer_config.json',
    'vocab.txt',
    'special_tokens_map.json',
    'modules.json',
    'config_sentence_transformers.json',
    'sentence_bert_config.json'
];

console.log('========================================');
console.log('下载 all-MiniLM-L6-v2 模型到本地');
console.log('========================================\n');
console.log('镜像源:', HF_MIRROR);
console.log('缓存目录:', CACHE_DIR);
console.log('');

// 创建缓存目录
const modelDir = path.join(CACHE_DIR, `models--${MODEL_NAME.replace('/', '--')}`, 'snapshots');
const snapshotId = Date.now().toString();
const targetDir = path.join(modelDir, snapshotId);

if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
    console.log('✅ 创建缓存目录:', targetDir);
}

// 下载函数
function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        console.log('下载:', path.basename(dest));
        
        const file = fs.createWriteStream(dest);
        
        https.get(url, (response) => {
            if (response.statusCode === 302 || response.statusCode === 301) {
                // 跟随重定向
                const redirectUrl = response.headers.location;
                https.get(redirectUrl, (redirectResponse) => {
                    const totalSize = parseInt(redirectResponse.headers['content-length'], 10);
                    let downloaded = 0;
                    
                    redirectResponse.on('data', (chunk) => {
                        downloaded += chunk.length;
                        const percent = ((downloaded / totalSize) * 100).toFixed(1);
                        process.stdout.write(`\r进度: ${percent}% (${(downloaded / 1024 / 1024).toFixed(2)} MB)`);
                    });
                    
                    redirectResponse.pipe(file);
                    
                    file.on('finish', () => {
                        file.close();
                        console.log(' ✓');
                        resolve();
                    });
                }).on('error', reject);
            } else {
                const totalSize = parseInt(response.headers['content-length'], 10);
                let downloaded = 0;
                
                response.on('data', (chunk) => {
                    downloaded += chunk.length;
                    const percent = ((downloaded / totalSize) * 100).toFixed(1);
                    process.stdout.write(`\r进度: ${percent}% (${(downloaded / 1024 / 1024).toFixed(2)} MB)`);
                });
                
                response.pipe(file);
                
                file.on('finish', () => {
                    file.close();
                    console.log(' ✓');
                    resolve();
                });
            }
        }).on('error', reject);
    });
}

// 主函数
async function main() {
    console.log('开始下载模型文件...\n');
    
    for (const file of FILES_TO_DOWNLOAD) {
        const url = `${HF_MIRROR}/${MODEL_NAME}/resolve/main/${file}`;
        const dest = path.join(targetDir, file);
        
        try {
            await downloadFile(url, dest);
        } catch (error) {
            console.log(` ❌ 失败: ${error.message}`);
        }
    }
    
    // 创建 refs/main 指向快照
    const refsDir = path.join(CACHE_DIR, `models--${MODEL_NAME.replace('/', '--')}`, 'refs');
    if (!fs.existsSync(refsDir)) {
        fs.mkdirSync(refsDir, { recursive: true });
    }
    fs.writeFileSync(path.join(refsDir, 'main'), snapshotId);
    
    console.log('\n========================================');
    console.log('✅ 模型下载完成！');
    console.log('========================================');
    console.log('\n模型已缓存到:', targetDir);
    console.log('\n现在可以重新启动服务器上传文档了！');
}

main().catch(console.error);
