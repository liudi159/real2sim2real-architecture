# Video2Sim2Real

[中文架构文章](https://liudi159.github.io/real2sim2real-architecture/) · [Read in English](https://liudi159.github.io/real2sim2real-architecture/en/)

Video2Sim2Real 把带时间戳的视频、机器人模型和标定记录转为可复验的仿真场景。Coding Agent 提出候选改动，Harness 组织离线试验，独立复验决定保留哪个版本。控制程序和智能体可以调用已训练的策略，一起在共享仿真沙盒中评测。

[![Video2Sim2Real 系统架构](figures/overview.png)](https://liudi159.github.io/real2sim2real-architecture/)

| 图 | 主题 | 可以查阅的内容 |
| --- | --- | --- |
| [01A](figures/overview.svg) | [系统总览](https://liudi159.github.io/real2sim2real-architecture/#overview) | 从观测到真机迁移，物理层为场景、策略和渲染提供状态与轨迹 |
| [01B](figures/system.svg) | [执行细节](https://liudi159.github.io/real2sim2real-architecture/#fig-1) | 16 个执行阶段、策略调用、求解器与反馈路径 |
| [02](figures/matrix.svg) | [阶段依赖](https://liudi159.github.io/real2sim2real-architecture/#fig-2) | 42 条直接依赖与下游影响范围 |
| [03](figures/registration.svg) | [场景与本体](https://liudi159.github.io/real2sim2real-architecture/#scene) | 固定相机、腕部相机和世界坐标的转换 |
| [04](figures/policy.svg) | [策略生成与学习](https://liudi159.github.io/real2sim2real-architecture/#policy) | 程序控制与智能体决策如何调用学到的策略，PPO 与 ACT 如何从交互或示范中学习 |
| [05](figures/solver.svg) | [物理求解与优化](https://liudi159.github.io/real2sim2real-architecture/#physics) | 动态参数辨识、步长选择、稀疏装配、预条件器和 GPU 常驻 PCG 的验证边界 |
| [06](figures/timeline.svg) | [渲染与数据](https://liudi159.github.io/real2sim2real-architecture/#rendering) | 跨频率关联图像、动作和接触区间 |
| [07](figures/review.svg) | [复验与部署](https://liudi159.github.io/real2sim2real-architecture/#feedback) | 开发反馈、冻结版本与独立回归 |

底层优化属于候选实验。完整接触试验仍保留原版求解器。仓库包含双语文章、交互式架构图和可下载的矢量图。
