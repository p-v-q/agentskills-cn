# Agent Skills（中文镜像）

[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.gg/MKPE9g8aUy)

> 本仓库为 [agentskills/agentskills](https://github.com/agentskills/agentskills) 的中文翻译与镜像仓库，通过 GitHub Actions 自动同步上游更新并翻译为简体中文。
>
> **中文文档站点**：[https://p-v-q.github.io/agentskills-cn/](https://p-v-q.github.io/agentskills-cn/)

一种为 AI 智能体赋予新能力与专业知识的标准化方式。

## 什么是 Agent Skills？

Agent Skills 是一种轻量级、开放的格式，用于通过专业知识和工作流来扩展 AI 智能体的能力。

其核心是一个包含 `SKILL.md` 文件的文件夹。该文件包含元数据（至少包含 `name` 和 `description`）以及指导智能体如何执行特定任务的指令。Skill 还可以打包脚本、参考资料、模板和其他资源。

```
my-skill/
├── SKILL.md          # 必需：元数据 + 指令
├── scripts/          # 可选：可执行代码
├── references/       # 可选：参考文档
├── assets/           # 可选：模板、资源
└── ...               # 其他任意文件或目录
```

## 为什么需要 Agent Skills？

如今的智能体能力越来越强，但往往缺乏可靠完成实际工作所需的上下文。Skills 通过将过程性知识以及公司、团队和用户特定的上下文打包成可移植、受版本控制的文件夹来解决这一问题，智能体可以按需加载它们。这为智能体提供了：

- **领域专业知识**：将专业知识（从法务审阅流程、数据分析管道到演示文稿排版）封装为可复用的指令和资源。
- **可重复的工作流**：将多步骤任务转化为一致、可审计的标准流程。
- **跨产品复用**：一次构建 Skill，即可在任何兼容 Skills 的智能体中使用。

## Agent Skills 如何工作？

智能体通过**渐进式披露（Progressive Disclosure）**机制加载 Skills，分为三个阶段：

1. **发现（Discovery）**：启动时，智能体仅加载每个可用 Skill 的名称和描述，刚好足以判断它何时可能相关。

2. **激活（Activation）**：当任务与某个 Skill 的描述匹配时，智能体将完整的 `SKILL.md` 指令读取到上下文中。

3. **执行（Execution）**：智能体遵循指令执行任务，并按需运行打包的代码或加载引用的文件。

仅在任务需要时才加载完整指令，因此智能体可以在保持较小上下文占用的同时，随时待命大量 Skills。

## 可以在哪里使用 Agent Skills？

Agent Skills 已被众多 AI 工具和智能体客户端支持——请查看[客户端展示](https://p-v-q.github.io/agentskills-cn/clients)了解更多支持产品！

## 快速开始

- **[中文文档](https://p-v-q.github.io/agentskills-cn/)** — 指南与教程
- **[格式规范](https://p-v-q.github.io/agentskills-cn/specification)** — 格式详情
- **[示例 Skills](https://github.com/anthropics/skills)** — 查看实际应用示例
- **[Discord](https://discord.gg/MKPE9g8aUy)** — 分享你正在构建的内容！

## 开放式发展

Agent Skills 格式最初由 [Anthropic](https://www.anthropic.com/) 开发，并作为开放标准发布，现已被越来越多的智能体产品采用。该标准向更广泛的生态开放贡献——请参阅 [`CONTRIBUTING.md`](CONTRIBUTING.md) 了解如何参与。

## 许可证

本仓库中的代码采用 [Apache 2.0](LICENSE) 许可证。文档采用 [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/) 许可证。详情请参阅各子目录。
