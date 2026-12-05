# 用户只需做的操作（约 10–15 分钟；其中“提交”本身约 3 分钟）

> 代码、README、封面、文案、样例报告已在本机目录准备好。以下步骤需要你的账号 / 收款钱包。

## A. 注册与收款（首次）

1. 打开 https://earn.superteam.fun 注册 / 登录，完善 talent profile。  
2. 在 Earn 账户绑定 **Solana 钱包**（用于中 USDC；外部赞助商一般打到该地址）。  
3. （推荐）领取黑客松 Analyst Key：填写 Coingecko 表单（截止 **12 月 12 日 23:59 UTC**）。表单入口在 listing 页 “Claim your complimentary Analyst access”。  
4. 可选：https://www.coingecko.com/en/api 申请免费 Demo Key，写入本地 `.env` 的 `COINGECKO_API_KEY=`。

## B. 发布代码（一次性）

1. 在 GitHub 新建 **public** 仓库，例如 `preswap-radar`。  
2. 把本目录推上去：

```bash
cd /workspace/72h-sprint-coingecko-preswap
git init
git add .
git commit -m "PreSwap Radar: Solana pre-swap checks with Coingecko"
git branch -M main
git remote add origin git@github.com:<YOUR_USER>/preswap-radar.git
git push -u origin main
```

3. （可选）部署到 Vercel/Render/Fly：启动命令 `npm start`，环境变量按 `.env.example`。

## C. 录 1 条演示视频（≤3 分钟）

按 `submission/SUBMIT.md` 里的脚本：本地 `npm start` → 浏览器打开 → 点 Bonk 示例 → 再查一个 mint → 展示 README。上传到 YouTube / Loom（公开或可访问链接）。

## D. 最终提交（约 3 分钟）

1. 打开 https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data  
2. Submit，粘贴 `SUBMIT.md` 中的标题与描述。  
3. 填：GitHub 链接、Demo 链接、视频链接。  
4. 截止：**2026-12-15 23:59:59 UTC**（北京时间 12 月 16 日 07:59）。  
5. 等待 12 月 22 日公布；若获奖，确认 Earn 钱包能收 USDC。

## 不要做的事

- 不要把 API Key 提交进公开仓库。  
- 不要同时把同一项目投多个 Long Tail track。  
- 不要提交未运行的幻灯片代替可运行产品。
