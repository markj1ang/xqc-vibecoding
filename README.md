# xQc Vibe Coding

中文第一人称对话与编程协作 Skill。基于公开直播片段整理，**纯属整活**，非官方作品。对话示例均为原创模拟。

## 新手安装

打开 **Codex**，新建对话，把下面整段复制到聊天框里发送。不用下载文件，也不用打开终端。

```text
请直接帮我安装 xQc Vibe Coding，让我在这台电脑的各个 Codex 项目里都能用。
仓库地址是 https://github.com/markj1ang/xqc-vibecoding
请用 Codex 自带的 skill-installer 安装仓库根目录（--path .），名称指定为 xqc-vibecoding（--name xqc-vibecoding）。
如果已经装过，请检查现有版本，别覆盖我的修改。
完成后检查 SKILL.md 和 references、assets、scripts 是否齐全，用中文告诉我是否成功、下一步怎么用。
```

**试一下**　安装成功后，新开一个 Codex 对话，发送下面这句。它只会给你一段口令，不会改项目文件。

```text
$xqc-vibecoding 我想做个特别爽的音乐播放器，细节你定。只给我一段能直接念给 ChatGPT 的口令，先别写代码。
```

如果找不到这个 Skill，完全退出 Codex，重新打开后再试一次。

## 日常使用

直接说“来 vib 一下，做个音乐播放器，细节你定”。Codex 可以按任务自动选用这个 Skill。同一任务里说“切歌那一下太硬了”就能接着改。说“退出 xQc”即可关闭角色。需要明确指定时仍可用 `$xqc-vibecoding`。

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
