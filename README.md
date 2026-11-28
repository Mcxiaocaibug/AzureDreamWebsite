# AzureDreamWebsite

**CDN acceleration and security protection for this project are sponsored by Tencent EdgeOne: EdgeOne offers a long-term free plan with unlimited traffic and requests, covering Mainland China nodes, with no overage charges. Interested friends can click the link below to claim it**

[Best Asian CDN, Edge, and Secure Solutions - Tencent EdgeOne](https://edgeone.ai/?from=github)

**CDN acceleration and security protection for this project are sponsored by Tencent EdgeOne.**
**Just click on the image to visit EdgeOne**

[![Powered by EdgeOne](https://edgeone.ai/media/34fe3a45-492d-4ea4-ae5d-ea1087ca7b4b.png)](https://edgeone.ai/?from=github "Best Asian CDN, Edge, and Secure Solutions - Tencent EdgeOne")

## 技术栈

- **Svelte 5 + SvelteKit**：全站静态预渲染（`@sveltejs/adapter-static`），无服务端依赖
- **WebGL2 着色器背景**：内置 Shadertoy [7clyWX](https://www.shadertoy.com/view/7clyWX)（*Iridescent Liquid Chrome*）程序化流光背景，支持自适应分辨率与降级回退
- **自托管字体**：JetBrains Mono 通过 `@fontsource` 按 unicode-range 分包加载，无需访问外部字体服务

## 项目结构

- `src/routes/`：页面路由（主页、简介、加入、名人堂、团队）与 robots.txt / sitemap.xml 端点
- `src/lib/site.js`：站点域名、服务器地址与社区群号集中配置
- `src/lib/components/`：公共组件（着色器背景、悬浮胶囊导航、页框、页脚、动效、复制地址按钮、特色展示、SEO）
- `src/app.css`：全站圆角液态玻璃设计系统样式
- `static/images/`：静态资源

- **液态玻璃界面**: 高透磨砂、方向受光斜角边框与悬浮胶囊导航
- **动态着色器背景**: 实时 WebGL2 Iridescent Liquid Chrome 渲染并支持减弱动效偏好
- **响应式与无障碍**: 适配桌面/平板/手机多端，支持键盘导航与跳过链接
- **多页面结构**: 主页、简介、加入指南、名人堂与团队完整路由

Tips : 我爱你Tanzeus,我爱你Suttanfix

## 快速开始

1. 克隆仓库：
   ```bash
   git clone https://github.com/Mcxiaocaibug/AzureDreamWebsite.git
   cd AzureDreamWebsite
   ```

2. 安装依赖并启动开发环境：
   ```bash
   npm install
   npm run dev
   ```

3. 打开 [http://localhost:5173](http://localhost:5173)

4. 生产构建与本地预览：
   ```bash
   npm run build
   npm run preview
   ```

## 贡献

欢迎提交 Pull Request 来改进网站！

## 许可证

MIT License
