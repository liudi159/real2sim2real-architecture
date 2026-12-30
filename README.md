# Video2Sim2Real

[中文架构文章](https://liudi159.github.io/real2sim2real-architecture/) · [Read in English](https://liudi159.github.io/real2sim2real-architecture/en/)

从视频重建可交互的场景，在并行仿真中开发机器人策略。Coding Agent 根据偏差提出修改，Harness 组织复验与部署前检查。

[![Video2Sim2Real 系统架构](figures/overview.png)](https://liudi159.github.io/real2sim2real-architecture/#overview)

[中文总图 SVG](figures/system.svg) · [高清 PNG](figures/overview.png) · [English diagram](figures/system-en.svg)

## 架构图解

| 章节 | 图与说明 |
| --- | --- |
| [Agent 与 Harness](https://liudi159.github.io/real2sim2real-architecture/#architecture) | 16 个执行阶段、运行记录与复用条件 |
| [场景与本体](https://liudi159.github.io/real2sim2real-architecture/#scene) | [相机、场景与机器人坐标](figures/registration.svg) |
| [策略与沙盒](https://liudi159.github.io/real2sim2real-architecture/#policy) | [并行环境中的控制循环](figures/policy.svg) |
| [物理求解](https://liudi159.github.io/real2sim2real-architecture/#physics) | [柔性接触的实验优化位置](figures/numerics.svg) |
| [渲染与数据](https://liudi159.github.io/real2sim2real-architecture/#rendering) | [共享时间轴](figures/timeline.svg) |
| [验收与部署](https://liudi159.github.io/real2sim2real-architecture/#feedback) | [开发反馈和独立复验](figures/review.svg) |

本仓库发布 Real2Sim2Real 的系统介绍与架构插图。运行边界和验证范围见正文。
