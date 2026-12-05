# OH 卡 · 抽三张

一个极简且带有沉浸式抽卡动效的 OH 卡在线抽卡页面：

- **仪式感抽卡流程**：深邃星空背景 + 悬浮金色星芒牌堆 → 交错洗牌 → 弹簧发牌 → 依次 3D 翻牌并伴随星尘粒子绽放
- **3D 倾斜光泽交互**：翻开后的卡牌支持鼠标悬停（与移动端陀螺仪）3D 视差倾斜和反光效果
- **全屏共享缩放**：点击任意一张卡牌平滑缩放至全屏查看，支持 ← → 键 / 左右滑动切换，Esc 或点击任意处返回
- **每人只能抽一次**：一次随机抽取 **3 张不重复的图像卡**（共 89 张），结果保存在本浏览器，刷新后仍显示同一组卡（主持人可访问 `?reset` 清除本机记录）
- 纯静态页面，自动部署到 GitHub Pages

## 本地运行

```bash
npm install
npm run dev   # http://localhost:3100
```

## 部署

推送到 `main` 分支后，GitHub Actions 会自动构建并发布到 GitHub Pages
（仓库 Settings → Pages → Source 选择 **GitHub Actions**）。

## 使用的开源项目（MIT License）

- [motion](https://github.com/motiondivision/motion) — 洗牌/发牌/共享元素全屏缩放动效
- [canvas-confetti](https://github.com/catdad/canvas-confetti) — 翻牌星尘粒子绽放效果
- [react-parallax-tilt](https://github.com/mkosir/react-parallax-tilt) — 卡牌 3D 倾斜与反光效果
- 基于 [Jim-purch/OH-MindMirror](https://github.com/Jim-purch/OH-MindMirror) 精简改造

> OH 卡是一种促进联想与自我觉察的工具，并非占卜，也不能替代专业心理咨询。
