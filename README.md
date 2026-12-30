# Wing Gallery · 侧厅

Five pieces per museum. Only the ones you couldn’t walk away from.

在博物馆里拍下最喜欢的 5 件作品，AI 帮你认出是什么，写下你的感受，再一键生成 Instagram 分享图。这是给朋友内测用的网页版。

**技术栈：** Next.js 15 · Supabase（登录、数据库、照片存储）· OpenAI API（识别作品、写博物馆简介）· 部署在 Vercel

---

## 上线步骤（第一次大约 40 分钟）

下面的命令都在 Windows 的 PowerShell 里运行。

### 1. 建 Supabase 项目（数据库 + 登录 + 照片）

1. 打开 [supabase.com](https://supabase.com)，用 GitHub 登录，点 **New project**。
2. **Region 选 East US (North Virginia)**，离纽约最近，速度最快。数据库密码随便设一个强密码，存好。
3. 项目建好后，左侧点 **SQL Editor → New query**，把本仓库里 `supabase/schema.sql` 的全部内容粘进去，点 **Run**。看到 Success 就说明表、权限和照片存储都建好了。
4. 左侧点 **Project Settings → API**（新版可能叫 API Keys），记下三样东西，第 4 步要用：
   - Project URL
   - anon public key（新版叫 publishable key）
   - service_role key（新版叫 secret key）。**这个 key 权限最大，只放在服务器的环境变量里，不要发给任何人。**

### 2. 拿 OpenAI API key

1. 打开 [platform.openai.com](https://platform.openai.com)，登录后进 **Billing**，先充 5 到 10 美元。
2. 在 **Limits** 里设一个每月花费上限（比如 10 美元），防止意外超支。
3. 进 **API keys → Create new secret key**，复制下来。**key 只填在下面说的地方，不要发在聊天里，也不要提交到 GitHub。**

识别作品默认用 `gpt-6-luna`（最便宜），用户点「用更强的模型再试一次」时用 `gpt-6.1-terra`。想换模型，只改环境变量 `OPENAI_MODEL_FAST` 和 `OPENAI_MODEL_STRONG` 就行，不用改代码。

### 3.（可选）在自己电脑上跑起来

需要先装 [Node.js 22 LTS](https://nodejs.org) 和 [Git](https://git-scm.com)。

```powershell
git clone https://github.com/fanning13/winggallery.git
cd winggallery
npm install
Copy-Item .env.example .env.local
code .env.local   # 用 VS Code 打开，把第 1、2 步拿到的值填进去
npm run dev
```

浏览器打开 http://localhost:3000 。注意：手机上的 GPS 定位只在 https 网址上能用，所以「我在博物馆」要等部署到 Vercel 后用手机测。

### 4. 部署到 Vercel

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 登录，点 **Add New → Project**，选 `winggallery` 仓库，点 Import。
2. 展开 **Environment Variables**，一条一条加上（名字照抄，值换成你自己的）：

   | 名字 | 值从哪来 |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase 的 Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 的 anon / publishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase 的 service_role / secret key |
   | `OPENAI_API_KEY` | OpenAI 的 API key |
   | `OPENAI_MODEL_FAST` | `gpt-6-luna` |
   | `OPENAI_MODEL_STRONG` | `gpt-6.1-terra` |

3. 点 **Deploy**，等一两分钟，会得到一个网址，比如 `https://winggallery.vercel.app`。
4. 回到 Supabase：**Authentication → URL Configuration**
   - **Site URL** 填你的 Vercel 网址
   - **Redirect URLs** 加两条：`https://你的网址/auth/callback` 和 `http://localhost:3000/auth/callback`

   不改这一步，邮件里的登录链接会打不开。

### 5. 让登录邮件能发给所有朋友（重要）

Supabase 自带的发信服务每小时只能发很少几封，十几个朋友同时登录会收不到邮件。免费的解决办法是接 [Resend](https://resend.com)：

1. 注册 Resend，在 **API Keys** 里建一个 key。
2. 回到 Supabase：**Authentication → Emails → SMTP Settings**，打开 Custom SMTP，填：Host `smtp.resend.com`，Port `465`，Username `resend`，Password 填 Resend 的 key，Sender email 填 `onboarding@resend.dev`（以后有了自己的域名再换）。

### 6. 发给朋友

把 Vercel 网址发给朋友就行。建议告诉他们：用手机打开、可以「添加到主屏幕」、第一次会弹出位置权限请求。

朋友在「设置 → 反馈意见」里写的内容，在 Supabase 左侧 **Table Editor → feedback** 表里能看到。

---

## 现在有的功能

- 邮箱魔法链接登录，不用记密码
- 「我在博物馆」：GPS 自动找附近的博物馆（内置纽约、美国主要城市、墨西哥城、欧洲和亚洲共 50 多家），找不到就输入名字
- 每个博物馆 5 个位置，扇形展示
- 拍照后 AI 自动识别作品；不确定时标「这是 AI 猜的，对吗？」，可以补一句提示重试，或换更强的模型
- 拍完直接写感受，再一键「再收藏一件」
- 博物馆简介由 AI 自动写，所有文字点一下就能改
- 分享图：Scrapbook、Zine、Photo dump 三种风格 × Instagram 快拍 9:16 / 帖子 4:5，导出 1080 像素宽的 PNG，手机上可以直接分享
- 中英文界面切换（分享图只有英文）
- 反馈、退出登录、删除账号和全部数据

## 下一步要改进的

- **分享图视觉**：现在是第一版模板，要按真实照片重新设计，每个模板正好放 5 张
- **识别更准**：AI 不确定时，去博物馆的开放馆藏里搜候选作品给用户选
- 年度回顾、和朋友一起找 5 件、相册导入
- 数据分析（PostHog），看用户卡在哪一步

## 项目结构

```
app/                页面
  page.tsx          登录页
  gallery/          首页：所有博物馆
  checkin/          我在博物馆（GPS / 输入名字）
  m/[id]/           博物馆展厅：5 件作品、简介、评价
  m/[id]/share/     生成分享图
  settings/         设置、反馈、删除账号
  api/identify/     AI 识别作品（服务器端，调用 OpenAI）
  api/museum-intro/ AI 写博物馆简介
components/         页面组件，ShareCards.tsx 是分享图模板
lib/                Supabase、OpenAI、中英文文案、博物馆列表
supabase/schema.sql 数据库结构，在 Supabase 里运行一次
```
