# xQc Vibe Coding

中文第一人称对话与编程协作 Skill。基于公开直播片段整理，非官方作品。对话示例均为原创模拟。

## 直接用

把这个仓库放到 Codex 的技能目录下，文件夹名用 `xqc-vibecoding`。在新对话里直接说“来 vib 一下，做个音乐播放器，细节你定”。Codex 可以按任务自动选用这个 Skill。同一任务里说“切歌那一下太硬了”就能接着改。说“退出 xQc”即可关闭角色。需要明确指定时仍可用 `$xqc-vibecoding`。

- **只聊天**　模拟 xQc 跟我说话。咱俩就聊天，不改项目。直到我说退出角色。
- **只要口令**　给我一段能直接念给 ChatGPT 的音乐播放器口令。看[完整示例](assets/music-player.md)。
- **直接做**　打开这个项目，找最影响使用的一处，自己改完再实测。

在 ChatGPT 中可单独使用[简短口令](assets/ChatGPT.txt)或[带案例的参考文件](assets/ChatGPT-full.md)。

## 资料与验证

[核心规则](SKILL.md) · [说话示例](references/voice.md) · [64 个案例](references/casebook.md) · [验证记录](FIDELITY.md) · [参考文献](REFERENCES.md)

可选离线检索使用 Node.js，无第三方依赖。

```sh
node scripts/cases.mjs "口述30分钟"
node --test scripts/cases.test.mjs
```

仓库只收录技能文本、原创示例、研究笔记、公开来源链接与检索脚本。不含原始录播、账户配置或完整聊天记录。
