# 水里有话 · Underlight

[写一张自己的](https://yhq777.github.io/underlight/) · [上班的时候](https://yhq777.github.io/underlight/#a=%E4%B8%8A%E7%8F%AD&b=%E6%91%B8%E9%B1%BC) · [How the projection works](#two-words-from-one-cloud)

我说了晚安。等风停一下，再看水里。

[<img src="evening.jpg" alt="月下的金色萤火虫写着晚安，水中的蓝绿色倒影拼成想你。" width="340">](https://yhq777.github.io/underlight/)

横向拖动画面，看看 1,314 只萤火虫各自藏在多深的地方。松开手，文字就会回到正面。也可以用 Tab 聚焦湖面，按住左右方向键旋转。选「写一张自己的」，天上和水里各填一到四个字，字数相同。可以保存一张 1080 × 1920 的 PNG，也可以把动画链接发给朋友。

横屏时山脊和远岸延伸到画面两侧，萤火虫仍按原来的比例投影。存图保留竖版构图，不会带上操作按钮。

两句话保存在链接的 # 后面。拿到链接的人都能读到原文，请别把它当成加密消息。页面在本地生成字形，没有上传接口、分析脚本或字体下载。不同设备上的字形会有变化。

## Two words from one cloud

[Open the lake](https://yhq777.github.io/underlight/). The fireflies spell “good night” in the air and “I miss you” in the lake. Drag sideways to see how the lights are arranged. **写一张自己的** lets you change both messages. **存图** exports a portrait PNG.

There is a single cloud of 1,314 points. For a parallel camera tilted down by angle *a*, a point at height *y* and depth *z* has two projected heights measured from the waterline. Its reflection uses the same depth and the opposite height.

~~~text
air      u =  y cos(a) + z sin(a)
mirror   v = −y cos(a) + z sin(a)

y = (u − v) / (2 cos(a))
z = (u + v) / (2 sin(a))
~~~

Keep *u* fixed and vary *v*. Each firefly slides along a viewing ray, so its position in the sky stays put while its reflection moves. The sky and the lake share a horizontal coordinate. The sampler pairs ink in matching columns of two glyph masks. A column with ink on only one side has no solution. Some pairs lose strokes, especially with thin letters or complex four-character phrases. The ripples, drifting lights and colors are artistic additions.

- [geometry.mjs](geometry.mjs) handles sampling, projection and motion. The small variations are seeded.
- [lake.mjs](lake.mjs) draws the hills, reeds, water and particles in Canvas 2D. No external images are required.
- [app.mjs](app.mjs) handles editing, links, touch input, reduced motion and PNG export. Playback settles on the second message and pauses in hidden tabs.

## Run locally

The website needs no build step or package install. Serve this folder and visit [the local page](http://127.0.0.1:8000/).

~~~sh
python3 -m http.server 8000 --bind 127.0.0.1
node --test geometry.test.mjs
~~~

Created with OpenAI Codex. [MIT](LICENSE).
