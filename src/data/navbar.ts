export interface NavItem {
  text: string;
  link?: string;
  icon?: string;
  ariaLabel?: string;
  children?: NavItem[];
  hiddenBelow?: number;
}

const recipeItems: NavItem[] = [
  { text: "案例总览", link: "/recipes/" },
  { text: "01 Codex × PPT Skill：一句话生成演示文稿", link: "/recipes/ppt-skill-walkthrough" },
  { text: "02 Codex × Draw.io MCP：AI 自动绘制架构图", link: "/recipes/drawio-mcp" },
  { text: "03 Codex × Playwright MCP：让 AI 操控浏览器", link: "/recipes/playwright-mcp" },
  { text: "04 Codex × HyperFrames：用代码生成动画视频", link: "/recipes/hyperframes-animation" },
  { text: "05 Codex × Obsidian：在知识库中自动生成配图", link: "/recipes/obsidian-codex" },
  { text: "06 Codex × 飞书 CLI：一句话处理飞书数据", link: "/recipes/feishu-cli-codex" },
  { text: "07 Codex × LLM Wiki：在 Obsidian 中搭建 AI 知识库", link: "/recipes/llm-wiki-codex" },
  { text: "08 Codex × Figma MCP：读懂设计稿", link: "/recipes/figma-mcp-codex" },
  { text: "09 Codex × Notion MCP：打通知识空间", link: "/recipes/notion-mcp-codex" },
  { text: "10 Codex × DKFile：网页一键发布到公网", link: "/recipes/dkfile-deploy-codex" },
  { text: "11 Codex × 云服务器：远程定位并修复 Bug", link: "/recipes/remote-bug-fix" },
  { text: "12 Codex × Chrome：让 AI 直接控制浏览器", link: "/recipes/chrome-browser-plugin" },
  { text: "13 Codex × GitHub Actions：CI 失败自动修复", link: "/recipes/github-actions-ci-fix" },
  { text: "14 Codex × 临床文献综述：把医学问题整理成证据表", link: "/recipes/clinical-literature-review" },
  { text: "15 Codex × Hatch Pet：用一张照片生成专属宠物", link: "/recipes/hatch-pet-photo" },
  { text: "16 Codex × 安卓手机：扫码连接，远程操控", link: "/recipes/android-remote-control" },
  { text: "17 Codex × 产业链瓶颈猎手", link: "/recipes/industry-bottleneck-hunter" },
  { text: "参考来源与致谢", link: "/recipes/credits" },
];

const guideItems: NavItem[] = [
  { text: "学习路线", link: "/guide/00-overview" },
  { text: "01 Codex 桌面 App 下载与安装", link: "/guide/01-app-installation" },
  { text: "02 联系安装配置", link: "/guide/02-subscribe-plus" },
  { text: "03 了解 Codex 桌面 App", link: "/guide/03-app-overview" },
  { text: "04 手机端协同桌面任务", link: "/guide/04-mobile-control-desktop" },
  { text: "05 连接第三方 API", link: "/guide/05-third-party-api" },
  { text: "06 用 Codex 完成第一个任务", link: "/guide/06-app-first-task" },
  { text: "07 任务顺序执行与并行", link: "/guide/07-task-execution" },
  { text: "08 权限管理", link: "/guide/08-permissions" },
  { text: "09 技能与插件", link: "/guide/09-skills-plugins" },
  { text: "10 自动化", link: "/guide/10-automation" },
  { text: "11 桌面宠物", link: "/guide/11-desktop-pet" },
  { text: "12 CLI 安装与登录", link: "/guide/12-cli-installation" },
  { text: "13 第一次让 Codex 改代码", link: "/guide/13-cli-first-run" },
  { text: "14 在 VS Code 中使用 Codex", link: "/guide/14-ide-vscode" },
  { text: "15 AGENTS.md", link: "/guide/15-agents-md" },
  { text: "16 沙盒与审批", link: "/guide/16-sandbox-approvals" },
  { text: "17 Codex Cloud：使用云端模式", link: "/guide/17-cloud-ide-app" },
  { text: "18 Hooks", link: "/guide/18-hooks" },
  { text: "19 排障手册", link: "/guide/19-troubleshooting" },
  { text: "20 GPT-5.5 设置指南", link: "/guide/20-gpt55-settings" },
];

const communityItems: NavItem[] = [
  { text: "关注苍何公众号，回复 codex交流群 进入群交流", link: "/community/roadmap" },
];

export const navbar: NavItem[] = [
  { text: "首页", link: "/" },
  { text: "教程", link: "/guide/00-overview" },
  {
    text: "实战案例",
    ariaLabel: "实战案例导航",
    children: recipeItems,
  },
  { text: "入口地图", link: "/platform/" },
  {
    text: "教程目录",
    ariaLabel: "教程导航",
    children: guideItems,
    hiddenBelow: 1400,
  },
  {
    text: "交流群",
    ariaLabel: "交流群",
    children: communityItems,
    hiddenBelow: 1280,
  },
  {
    text: "更多",
    ariaLabel: "更多导航",
    children: [
      { text: "配置", link: "/configuration/" },
      { text: "资源", link: "/reference/" },
      { text: "教程", link: "/guide/01-app-installation" },
      { text: "交流群", link: "/community/roadmap" },
    ],
    hiddenBelow: 1160,
  },
];
