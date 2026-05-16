# 小财咪 CaaMi Demo Web

这是一个可以生成二维码分享的网页版 demo。前端只负责展示聊天页，后端接口 `/api/chat` 会把用户消息安全转发到 Coze，避免把 `pat_...` 令牌暴露给体验者。

## 本地运行

1. 复制环境变量示例：

```powershell
Copy-Item .env.example .env
```

2. 编辑 `.env`，填入新的 Coze PAT 和 Bot ID：

```text
COZE_API_TOKEN=pat_xxx
COZE_BOT_ID=7640127674970832932
COZE_API_URL=https://api.coze.cn/open_api/v2/chat
PORT=3000
```

3. 在当前目录运行：

```powershell
npm run dev
```

4. 打开：

```text
http://localhost:3000
```

## 部署到 Vercel

1. 把 `demo-web` 作为项目根目录导入 Vercel。
2. 在 Vercel 的 Environment Variables 里添加：
   - `COZE_API_TOKEN`
   - `COZE_BOT_ID`
   - `COZE_API_URL`
3. 部署后，把 Vercel 生成的网址做成二维码。

## 生成二维码

二维码内容填写部署后的网页地址，例如：

```text
https://your-caami-demo.vercel.app
```

不要把 Coze API 地址或 PAT 放进二维码。
