export interface SidebarItem {
  text: string;
  link: string;
}

export interface SidebarGroup {
  text: string;
  icon?: string;
  link?: string;
  collapsed?: boolean;
  items: SidebarItem[];
}

export const sidebar: Record<string, SidebarGroup[]> = {
  "/guide/": [
    { text: "00 自动安装Chatgpt/codex 脚本", link: "/guide/00-auto-install-chatgpt-codex", items: [] },
    { text: "学习路线", link: "/guide/00-overview", items: [] },
    {
      text: "入门准备",
      icon: "desktop",
      collapsed: true,
      items: [
        { text: "01 桌面 App 安装", link: "/guide/01-app-installation" },
        { text: "02 联系安装配置", link: "/guide/02-subscribe-plus" },
        { text: "03 桌面 App 总览", link: "/guide/03-app-overview" },
        { text: "04 手机端协同", link: "/guide/04-mobile-control-desktop" },
        { text: "05 连接第三方 API", link: "/guide/05-third-party-api" },
        { text: "06 第一个任务", link: "/guide/06-app-first-task" },
      ],
    },
    {
      text: "日常工作流",
      icon: "tool",
      collapsed: true,
      items: [
        { text: "07 任务执行", link: "/guide/07-task-execution" },
        { text: "08 权限管理", link: "/guide/08-permissions" },
        { text: "09 技能与插件", link: "/guide/09-skills-plugins" },
        { text: "10 自动化", link: "/guide/10-automation" },
        { text: "11 桌面宠物", link: "/guide/11-desktop-pet" },
      ],
    },
    {
      text: "CLI 与 IDE",
      icon: "terminal",
      collapsed: true,
      items: [
        { text: "12 CLI 安装与登录", link: "/guide/12-cli-installation" },
        { text: "13 CLI 改代码", link: "/guide/13-cli-first-run" },
        { text: "14 VS Code 插件", link: "/guide/14-ide-vscode" },
      ],
    },
    {
      text: "进阶与团队",
      icon: "rocket",
      collapsed: true,
      items: [
        { text: "15 AGENTS.md", link: "/guide/15-agents-md" },
        { text: "16 沙盒与审批", link: "/guide/16-sandbox-approvals" },
        { text: "17 Codex Cloud", link: "/guide/17-cloud-ide-app" },
        { text: "18 Hooks", link: "/guide/18-hooks" },
        { text: "19 排障手册", link: "/guide/19-troubleshooting" },
        { text: "20 GPT-5.5 设置指南", link: "/guide/20-gpt55-settings" },
      ],
    },
  ],

  "/recipes/": [
    {
      text: "实战案例",
      icon: "lightbulb",
      items: [
        { text: "案例总览", link: "/recipes/" },
        { text: "00 Codex Skill 安装", link: "/recipes/00-skill-installation" },
        { text: "01 Codex × PPT Skill", link: "/recipes/ppt-skill-walkthrough" },
        { text: "02 Codex × Draw.io MCP", link: "/recipes/drawio-mcp" },
        { text: "03 Codex × Playwright MCP", link: "/recipes/playwright-mcp" },
        { text: "04 Codex × HyperFrames", link: "/recipes/hyperframes-animation" },
        { text: "05 Codex × Obsidian", link: "/recipes/obsidian-codex" },
        { text: "06 Codex × 飞书 CLI", link: "/recipes/feishu-cli-codex" },
        { text: "07 Codex × LLM Wiki", link: "/recipes/llm-wiki-codex" },
        { text: "08 Codex × Figma MCP", link: "/recipes/figma-mcp-codex" },
        { text: "09 Codex × Notion MCP", link: "/recipes/notion-mcp-codex" },
        { text: "10 Codex × DKFile", link: "/recipes/dkfile-deploy-codex" },
        { text: "11 Codex × 云服务器", link: "/recipes/remote-bug-fix" },
        { text: "12 Codex × Chrome", link: "/recipes/chrome-browser-plugin" },
        { text: "13 Codex × GitHub Actions", link: "/recipes/github-actions-ci-fix" },
        { text: "14 Codex × 临床文献综述", link: "/recipes/clinical-literature-review" },
        { text: "15 Codex × Hatch Pet", link: "/recipes/hatch-pet-photo" },
        { text: "16 Codex × 安卓手机", link: "/recipes/android-remote-control" },
        { text: "17 Codex × 产业链瓶颈猎手", link: "/recipes/industry-bottleneck-hunter" },
        { text: "参考来源与致谢", link: "/recipes/credits" },
      ],
    },
  ],

  "/platform/": [
    {
      text: "入口地图",
      icon: "layout",
      items: [
        { text: "总览", link: "/platform/" },
        { text: "CLI", link: "/platform/cli" },
        { text: "桌面 App", link: "/platform/app" },
        { text: "Cloud", link: "/platform/cloud" },
        { text: "IDE", link: "/platform/ide" },
        { text: "ChatGPT", link: "/platform/chatgpt" },
      ],
    },
  ],

  "/configuration/": [
    {
      text: "配置与扩展",
      icon: "gear",
      items: [
        { text: "配置总览", link: "/configuration/" },
        { text: "CLI 选项与命令", link: "/configuration/cli-options" },
        { text: "config.toml", link: "/configuration/config-file" },
        { text: "MCP、Skills 与 Subagents", link: "/configuration/mcp-skills-subagents" },
        { text: "安全与审批", link: "/configuration/security-admin" },
      ],
    },
  ],

  "/practice/": [
    {
      text: "实践方法",
      icon: "tool",
      items: [
        { text: "实践总览", link: "/practice/" },
        { text: "任务设计", link: "/practice/task-design" },
        { text: "非开发工作流", link: "/practice/non-dev-workflows" },
        { text: "团队 Playbook", link: "/practice/team-playbook" },
      ],
    },
  ],

  "/reference/": [
    {
      text: "资料索引",
      icon: "link",
      items: [
        { text: "官方资料", link: "/reference/" },
        { text: "近期 Codex 更新", link: "/reference/codex-updates" },
      ],
    },
  ],
};
