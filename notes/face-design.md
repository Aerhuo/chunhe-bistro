# 角色身份与脸部多样性方案

## 当前同脸的根因

1. `v2/guests.cjs` 的 `portrait()` 直接调用 `art/people.cjs` 的 `actor()`，然后统一裁成 `42 × 33`。`kind` 主要影响帽子、衣服和头发颜色，脸的外轮廓仍然是同一组 `rr(78,53,107,79)`。
2. `art/people.cjs` 的 `guestFace()` 把眼睛固定在 `x = 93` 与 `x = 102`，脸颊、下巴、鼻子和嘴也固定在同一组坐标。不同角色只是帽子或发色变化。
3. `v2/heads.cjs` 的服务员一直调用 `details(d).waitressFace()`，再覆盖固定的眼睛和嘴。转身只改变朝向，不改变脸部身份。
4. 场景数据只传 `kind`、`blink`、`action` 和 `pose`，没有角色身份、脸型、年龄、肤色、眼距或发型参数。动画系统因此无法保留每位 NPC 的脸部特征。

## 建议的参数化身份

每个会进入场景的角色绑定一份稳定的 `identity`，动画帧只改变表情和朝向。

    {
      id: 'regular_02',
      age: 'adult',
      skin: 'peach_2',
      face: 'square',       // round, oval, square, long, chubby
      faceW: 1,
      faceH: 0,
      eye: 'sleepy',        // dot, round, sleepy, bright, glasses
      eyeGap: 1,
      eyeY: 0,
      brow: 'soft',
      nose: 'short',        // dot, short, long, hooked
      mouth: 'smile',       // flat, smile, open, pout, moustache
      hair: 'bob',          // bun, bob, crop, curls, sidepart, cap
      hairTone: 'chestnut',
      mark: 'freckles'      // none, freckles, mole, blush
    }

## 绘制顺序

1. 先按 `face` 模板画皮肤轮廓。模板应提供圆脸、椭圆脸、方下巴、长脸和婴儿肥五种不同的下颌像素，而不是只缩放同一张脸。
2. 选 `skin` 四级色阶。肤色变化要同时改变耳朵、手和脖子，不能只换脸色。
3. 按 `hair` 绘制发际线和头发体积。发型需要改变头部外轮廓，至少准备丸子头、短发、齐耳波波、卷发、侧分长发和帽子六类。
4. 用 `eyeGap`、`eyeY`、`eye` 和 `brow` 计算双眼。眼睛可采用单像素点、横线、两像素方眼、半闭眼或眼镜框。
5. 用 `nose` 和 `mouth` 改变脸部中轴细节。鼻子和嘴要有至少三种可辨识形状，表情只在这些锚点附近变化。
6. 最后加 `mark`。雀斑、痣、酒窝、腮红和胡子应属于身份层，眨眼、吃面、喝茶属于动作层。

## 像素坐标规则

- 身份层使用一个固定的 faceBox，动画层只能移动整张头部或切换表情，不得在每帧重新猜脸的位置。
- 眼睛、鼻子、嘴、耳朵和头发都由同一个 faceSpec 返回锚点。手、碗和筷子不得直接写死脸部坐标。
- 正面、左右侧面、背面都从同一个身份生成。侧面隐藏远眼并保留鼻梁、下巴轮廓，背面只显示发型体积和耳朵。
- 角色 ID 通过稳定哈希选择身份模板，禁止使用每帧随机。新角色若没有手工指定身份，也必须从不重复组合中选取。
- 先做 8 位主角或常客的手工身份表，再给普通客人使用受约束的组合池。相邻画面内不要出现相同脸型和发型的两人。

## 首批身份表

| 角色 | 脸型 | 眼睛 | 发型 | 特征 |
| --- | --- | --- | --- | --- |
| 服务员 | oval | bright | bun | 绿色发簪、圆腮红 |
| 厨师 | square | sleepy | crop + toque | 胡子、粗眉、较宽下巴 |
| 蓝帽客 | long | dot | cap | 瘦长脸、单边耳朵 |
| 花裙客 | chubby | round | curls | 雀斑、短鼻 |
| 黄帽客 | round | bright | knit cap | 酒窝、张嘴笑 |
| 老年客 | long | glasses | silver bob | 眼镜、白眉、下垂嘴角 |

## 实施顺序

1. 新建 `art/identities.cjs`，只负责身份数据和参数校验。
2. 新建 `art/face.cjs`，实现脸型、五官、发型和表情绘制。先用 8 个身份做静态脸谱测试。
3. 让 `art/people.cjs` 与 `v2/heads.cjs` 调用 `face.draw(identity, pose)`，删除固定的 `guestFace()` 和 `waitressFace()` 重复图形。
4. 给 `guests.cjs` 的四位顾客和服务员传入稳定 ID。每次换动作帧，只改变 `blink`、`eat` 和 `look`。
5. 增加自动检查。检查同一身份跨帧脸部锚点稳定，检查同一帧不同角色的脸部像素差异，检查发型和脸型组合不重复。

## 参考资料

- PixPochi, First Character. https://pixpochi.com/en/learn/first-character/
- Neverknights, Silhouette Readability. https://neverknights.de/en/tutorials/silhouette-readability/
