# Real2Sim2Real

[阅读中文博客](https://liudi159.github.io/real2sim2real-architecture/) · [Read in English](https://liudi159.github.io/real2sim2real-architecture/en/)

[![从真实示范到可验证的机器人策略](media/station.jpg)](https://liudi159.github.io/real2sim2real-architecture/)

机器人操作出现偏差时，如何区分场景、接触模型和动作策略的问题？这篇文章介绍 Coding Agent 与 Harness 的分工，以及六个模块如何共享可复验的轨迹。

- [系统架构与模块接口](https://liudi159.github.io/real2sim2real-architecture/#architecture)
- [夹持软块的双视角仿真回放](https://liudi159.github.io/real2sim2real-architecture/#replay)
- [同一轨迹的两种渲染](https://liudi159.github.io/real2sim2real-architecture/#rendering)
- [失败诊断与独立复验](https://liudi159.github.io/real2sim2real-architecture/#feedback)

这个仓库只包含介绍页面及其展示素材。封面使用 PIPER 机械臂的项目模型渲染，正文中的操作画面来自离线仿真。
