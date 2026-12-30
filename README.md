# Video2Sim2Real

[中文架构文章](https://liudi159.github.io/real2sim2real-architecture/) · [Read in English](https://liudi159.github.io/real2sim2real-architecture/en/)

Video2Sim2Real 把带时间戳的视频、机器人模型和标定记录转为可复验的仿真场景。Coding Agent 提出候选改动，Harness 组织离线试验，独立复验决定保留哪个版本。

[![Video2Sim2Real 系统架构](figures/overview.png)](https://liudi159.github.io/real2sim2real-architecture/)

| 图 | 主题 | 可以查阅的内容 |
| --- | --- | --- |
| [01](figures/system.svg) | [系统总览](https://liudi159.github.io/real2sim2real-architecture/#overview) | 16 个执行阶段、策略入口、求解器与反馈路径 |
| [02](figures/matrix.svg) | [阶段依赖](https://liudi159.github.io/real2sim2real-architecture/#fig-2) | 42 条直接依赖与下游影响范围 |
| [03](figures/registration.svg) | [场景与本体](https://liudi159.github.io/real2sim2real-architecture/#scene) | 固定相机、腕部相机和世界坐标的转换 |
| [04](figures/policy.svg) | [策略与沙盒](https://liudi159.github.io/real2sim2real-architecture/#policy) | Code as Policy 的程序修订、Agent as Policy 的在线技能选择，以及 PPO 和 ACT 的输入要求 |
| [05](figures/timeline.svg) | [渲染与数据](https://liudi159.github.io/real2sim2real-architecture/#rendering) | 跨频率关联图像、动作和接触区间 |
| [06](figures/review.svg) | [复验与部署](https://liudi159.github.io/real2sim2real-architecture/#feedback) | 开发反馈、冻结版本与独立回归 |

[策略选择演示](https://liudi159.github.io/real2sim2real-architecture/#router) 在浏览器中运行。默认条件复现只启用 Code as Policy 的迁移复验分支。切换目标、可用策略或输入可以查看路由结果。页面不触发训练、仿真或硬件控制。

[物理求解与优化](https://liudi159.github.io/real2sim2real-architecture/#physics) 说明如何比较求解结果和性能。仓库包含双语文章、交互示例和可下载的矢量图。
