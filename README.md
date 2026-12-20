# 爱莉希雅函数图 · Elysia Bézier

一幅由 **554 段三次贝塞尔曲线**绘制的《崩坏3》爱莉希雅同人肖像。点选发丝、眼睛或饰品，就能查看对应的控制点和参数方程。

**[下载离线交互图](https://github.com/pivalop/elysia-bezier/raw/refs/heads/main/Elysia.html)** · [全部方程](Elysia.txt) · [下载完整项目](https://github.com/pivalop/elysia-bezier/archive/refs/heads/main.zip)

<p align="center">
  <a href="Elysia.png"><img src="Elysia.png" width="49%" alt="爱莉希雅函数图彩色版"></a>
  <a href="Elysia-ink.png"><img src="Elysia-ink.png" width="49%" alt="爱莉希雅函数图黑白线稿版"></a>
</p>

| 版本 | 高清 PNG（4000 × 4480） | 矢量 SVG |
| --- | --- | --- |
| 彩色 | [Elysia.png](Elysia.png) | [Elysia.svg](Elysia.svg) |
| 黑白线稿 | [Elysia-ink.png](Elysia-ink.png) | [Elysia-ink.svg](Elysia-ink.svg) |

## 试一试

下载 `Elysia.html`，用浏览器打开即可离线使用。初始选中的是第 2 段刘海。拖动参数 $t$，可以看到橙色圆点沿这缕头发移动。点击「仅看曲线」可以隐藏填色，点击「复制参数方程」可以复制当前曲线的 $(x(t), y(t))$。

每段曲线由四个控制点决定，参数范围为 $0 \leq t \leq 1$。

$$
r_i(t)=(1-t)^3P_0+3(1-t)^2tP_1+3(1-t)t^2P_2+t^3P_3
$$

以第 2 段刘海为例，将四个控制点代入并展开可得

$$
\begin{aligned}
x(t) &= -0.86t^3 - 0.48t^2 + 3.57t + 6.41 \\
y(t) &= -3.59t^3 + 8.55t^2 - 1.17t + 7.93
\end{aligned}
$$

所有曲线按编号收录在 [Elysia.txt](Elysia.txt)。表中记录了可见线条和装饰轮廓。填色、渐变、线宽及图层顺序保存在 SVG 和绘图源码中。

## 从源码生成

使用 Node.js 20 或更高版本。在项目根目录运行以下命令，即可生成 SVG、交互图和公式表。这一步只使用 Node.js 内置模块。

```sh
node source/make.js
```

导出 PNG 和执行浏览器测试需要 Playwright 与 Chromium。

```sh
npm ci
npx playwright install chromium
npm run render
npm test
```

如需使用已有的 Chromium，可将环境变量 `CHROME_PATH` 设为浏览器可执行文件的绝对路径，跳过浏览器安装。请确保系统有可用的中文字体。不同系统的字体和排版可能略有差异。

## 修改图形

- [portrait.js](source/portrait.js) 按部位组织绘图路径。绘图坐标 $(u,v)$ 对应图上的 $(1+u/100,15-v/100)$。
- [engine.js](source/engine.js) 定义配色、渐变与 SVG 路径。
- [curves.js](source/curves.js) 估算遮挡边界，用 de Casteljau 算法截取可见曲线。
- [poster.js](source/poster.js) 绘制坐标轴、公式和四组示例控制点。
- [viewer.html](source/viewer.html) 是交互图模板。修改后重新运行构建命令即可。

## 许可与角色归属

本项目的程序代码及相关技术文档采用 [MIT 许可证](LICENSE)。本作品为非官方同人创作。《崩坏3》及爱莉希雅的角色设计、名称和商标等权利归各自权利人所有。代码许可不授予第三方角色或相关美术素材的使用权。
