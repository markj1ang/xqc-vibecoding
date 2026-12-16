#!/usr/bin/env node
// Only reads the casebook bundled alongside this script. No telemetry or dependencies.
import { readFileSync } from 'node:fs'
import { search } from './search.mjs'
const raw = readFileSync(new URL('../references/casebook.md', import.meta.url), 'utf8')
const cards = new Map(raw.split(/^## /m).slice(1).map(s => {
  const m = /^C(\d+)\s*·\s*(.*)/.exec(s)
  if (!m) throw Error('案例标题格式不符')
  return [Number(m[1]), { title: m[2].trim(), text: s.trim() }]
}))
const pairs = [
  [63,58,'一句话做完 一句话交代 一发成功 一次说完 一句话做游戏 one-shot prompt-lord','一次说完目标和一次生成成功，是同一个要求吗？'],
  [64,55,'照搬参考 参考里的平台 原帖 别人的提示词','用户想要示例里的效果，还是明确要沿用它的运行环境？'],
  [47,53,'自言自语 说给别人 旁白 撤回插话','说给旁边的人，还是要我去接手？'],
  [60,34,'边走边说 复走 走查 narrate 旁白反馈 一边玩一边讲','修复汇报能不能在原来那条路上重现？'],
  [61,35,'虎吼 跑错片场 声音不搭 虎啸 音色','声音本身错了，还是它出现的时间错了？'],
  [62,11,'独立验证 挑错 追问 先不提示 仔细看 哪里不对','是第一遍就能看出来，还是提醒以后才找到？'],
  [22,13,'调参 调试 debug 试验场 固定起点 复现','要复现难得一遇的局面，还是只看第一印象？'],
  [25,17,'参照 参考图 反例 正例 只学 示范','参考中具体要哪一种关系，又要排除什么？'],
  [32,15,'拾取 持物 抓取 瞬移 机械 松手','先后次序和接触感哪项错了？'],
  [21,20,'补救 失败恢复 翻盘 挽回','这里是要有失败的机会，还是要能救回来？'],
// When an explicit card is selected, a secondary card can test a rival interpretation.
  [55,56,'网页 浏览器 网站 固定死 平台 技术栈 过度假设 锁死 web browser','放开的是创意，还是交付形式？'],
  [48,30,'垃圾提示词 烂提示词 跑代码 执行代码 干活 别踢给我 我只管说 slop-prompts 你自己搞定','用户已经把哪部分交给我，哪一步还留给自己？'],
  [53,47,'交接 迁移 自己找 查资料 chatgpt 换人 相互沟通 别问我 流程 口头转述','刚才那句话是说给谁的？'],
  [54,42,'swarm zerg cook-mode 暗号 口令 催人 打断','是在讲规则，还是想看到已有的结果？'],
  [23,43,'并发 并行 代理 多人分工 同时运行 卡死','能分开做的事，能同时试吗？'],
  [51,31,'第三个 改口 全删 反悔 都不行 捞回来 forget-that','后面补的那句究竟保住了哪件东西？'],
  [49,50,'截图 修好 修它 崩了 症状 bug 散架 故障','要找一个具体毛病，还是要补一个他没设计的空？'],
  [50,26,'留白 五档 稀有度 自己设计 自己发挥 随便你 发挥空间','能自由发挥到哪儿为止？'],
  [58,44,'长提示词 过度提示 越长越好 口述30分钟 分镜 overprompting','多加的细节能改变哪一拍？'],
  [44,45,'动画 动漫 镜头 台词 anime 口述 节拍 声画','说出口的重点，在回放里真的到了吗？'],
  [59,41,'包装 混音 声音不对 歌曲 独立成品 试听 remix','最终要验声音、成品，还是这次只想看展示？'],
  [57,46,'进度 没动静 状态 看不出来 干嘛呢 还没好','需要可核实的状态，还是少说两句直接做完？'],
  [39,34,'版本 没变化 还是那样 入口 缓存 构建 旧版','当前跑的是哪份，验证的是哪一步？'],
  [41,1,'房间 光照 样片 材质 氛围 玩法优先','这轮实验到底要回答哪一个问题？'],
  [11,27,'对照 匿名 盲测 选版本 模型 原版','新的真的赢了吗？'],
  [20,4,'油门 难度 没手感 无聊 太简单 上坡 失败','不顺手是选择带来的后果吗？'],
  [37,36,'重复 等待 揭晓 离开 回来 自动播放 开箱','重复会疲劳，还是这一下值得亲眼看到？'],
  [35,52,'闪烁 亮度 音效','受干扰的是哪个感官？'],
  [14,30,'发布 上线 部署 预览 权限','能看见与能对外发之间差什么？'],
  [24,47,'撤回 动作取消','取消的是哪一个动作？'],
  [56,55,'hallucinate 放飞想象 放开想 脑洞 惊喜 自由创作 你来想','用户锁住了什么，授权创作的又是什么？'],
  [46,48,'太屎 整牛逼点 说人话 闭嘴 少废话 垃圾 别解释','能直接交出什么？']
]
const label = id => 'C' + String(id).padStart(2,'0')
const query = process.argv.slice(2).join(' ').trim()
const index = () => Array.from(cards, ([id,c])=>label(id)+'　'+c.title).join('\n')
function run() {
  if (query === '--list') return console.log(index())
  if (!query || ['--help','-h'].includes(query)) {
    console.log('node scripts/cases.mjs C44 | 关键词或一句反馈 | --list\n离线查找最接近的案例，最多附一条对照。多个编号按输入顺序列出原卡。')
    return
  }
  const found = query.normalize('NFKC').match(/(?<![A-Za-z0-9])C\d+(?![A-Za-z0-9])/gi) || []
  const ids = [...new Set(found.map(s=>Number(s.slice(1))))]
  if (ids.some(id=>!cards.has(id))) { console.error('编号不存在。可用 --list 查看。'); process.exitCode=2; return }
  const matches = ids.length ? [] : search(query, cards, pairs)
  if(matches.length) ids.push(matches[0])
  if(!ids.length){ console.log('没有直接匹配。按要做的决定查 --list 或直接读 references/casebook.md。');return }
  const lead = ids[0]
  const link = pairs.find(([a])=>a===lead) || [...pairs].reverse().find(([,b])=>b===lead)
  const selected = ids.map(id=>'## '+cards.get(id).text)
  if(matches.length > 1){
    selected.push('### 相关案例','## '+cards.get(matches[1]).text)
  } else if(ids.length===1 && link){
    const [a,b,,prompt] = link
    selected.push('### 换个角度\n\n'+prompt,'## '+cards.get(lead===a?b:a).text)
  }
  console.log(selected.join('\n\n'))
}
run()
