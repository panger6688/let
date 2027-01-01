# 英语单词网页 v3.8.36（本地口语识别 + GitHub 自动测试一体包）

## 第一步：先在自己电脑跑通本地口语版
1. 解压本压缩包到本地文件夹。
2. 双击 **`启动本地口语版.bat`**（自动建独立 `.venv_speak` 环境、用清华源装 `faster-whisper`、走 `hf-mirror` 下模型，并自动在浏览器打开 `http://127.0.0.1:8767/`）。
3. 进入「口语练习」点击麦克风按钮开口跟读，停止后即可看到总分、准确度、完整度、语速及逐词对错高亮。

## 第二步：推到 GitHub 跑 7 项云端自动测试 + 在线版
1. 在 GitHub 建一个空仓库（Public）。
2. 双击 **`一键推送到GitHub.bat`** 粘贴仓库地址回车（或在 GitHub 网页上传全部文件并新建 `.github/workflows/qa-and-deploy.yml`）。
3. 打开仓库 **Actions** 标签页，查看云端真实 Chromium 跑完全部 7 项测试并下载 `qa-report-v3836`；在 **Settings → Pages → Source** 选择 **GitHub Actions** 即可生成在线网址。
