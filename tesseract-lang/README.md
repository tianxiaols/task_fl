# Tesseract OCR 语言包使用说明

## 下载语言包

请手动下载以下文件到此目录：

### 中文简体语言包（必需）
- 下载地址：https://cdn.jsdelivr.net/npm/tesseract.js-core@v4.0.0/chi_sim.traineddata.gz
- 文件大小：约13MB
- 保存为：`chi_sim.traineddata.gz`

### 英文语言包（可选，推荐）
- 下载地址：https://cdn.jsdelivr.net/npm/tesseract.js-core@v4.0.0/eng.traineddata.gz
- 文件大小：约12MB
- 保存为：`eng.traineddata.gz`

## 下载方法

### 方法1：浏览器下载（推荐）
1. 复制上面的下载地址
2. 在浏览器中打开链接
3. 下载完成后，将文件移动到此目录

### 方法2：使用下载工具
- 使用IDM、迅雷等下载工具加速下载

## 完成后的目录结构

```
ttt/
├── tesseract-lang/
│   ├── README.md (本文件)
│   ├── chi_sim.traineddata.gz (中文简体)
│   └── eng.traineddata.gz (英文)
├── index.html
├── app.js
└── style.css
```

## 验证文件
下载完成后，刷新页面即可使用本地OCR识别，速度会快很多！
