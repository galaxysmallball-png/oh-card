# OH 卡 · 抽三张

一个极简的 OH 卡在线抽卡页面：

- 一次随机抽取 **3 张不重复的图像卡**（共 89 张）
- **每人只能抽一次**：结果保存在本浏览器，刷新后仍显示同一组卡（主持人可访问 `?reset` 清除本机记录）
- 点击任意一张卡牌即可 **全屏查看**，支持 ← → 键 / 左右滑动切换，Esc 或点击任意处返回
- 纯静态页面，自动部署到 GitHub Pages

## 本地运行

```bash
npm install
npm run dev   # http://localhost:3100
```

## 部署

推送到 `main` 分支后，GitHub Actions 会自动构建并发布到 GitHub Pages
（仓库 Settings → Pages → Source 选择 **GitHub Actions**）。

## 致谢

基于 [Jim-purch/OH-MindMirror](https://github.com/Jim-purch/OH-MindMirror)（MIT License）精简改造。

> OH 卡是一种促进联想与自我觉察的工具，并非占卜，也不能替代专业心理咨询。
