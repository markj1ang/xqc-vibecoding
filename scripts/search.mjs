// Speech often names a topic first, then asks for a different action. Give
// the action a vote of its own. Repeating a word never earns extra votes.
const any = (...patterns) => new RegExp(patterns.map(p => p.source).join('|'))
const actions = new Map([
  [63, /(?:一条|一句|一次|一发|一口气).{0,6}(?:做完|做出|能做|搞定|成功|整个|全部|说完|生出来|搞个|做游戏)|\b(?:one prompt|one shot|prompt (?:lord|god))\b/],
  [64, /(?:原帖|范例|示例|参考|别人).{0,8}(?:技术栈|平台|浏览器|网页|工具|照抄|照搬|提示词)|(?:照抄|照搬).{0,6}(?:示例|参考|平台|别人的)/],
  [1,/(?:地图|关卡|场景).{0,14}(?:不知|想不出|没有|没想|没想好|没定).{0,7}(?:玩|机制|做什么|干嘛|目标|干啥)|光做.{0,3}(地图|场景)|只顾.{0,8}(搭|修|铺).{0,6}(图|地图|场景)|地图.{0,6}(没做|忘了).{0,3}(玩|机制)/],
  [2,/(样房|第一家|一栋|一家).{0,6}(先看|精度|粗|店|店面|做|盖)|多边形|披萨店/],
  [3,/(楼|建筑|房子|整张图|岛屿).{0,7}(大小|比例|距离|太小|太大|缩|放大)/],
  [4,/看不清.{0,8}(喜欢|挺好|有意思|留着)|暗.{0,5}(好玩|就要|喜欢)|(?:奇怪|别扭|不对劲|不舒服).{0,8}(?:喜欢|保留|挺好)/],
  [6,/公平|抢跑|起点.{0,8}(?:距离|一样)|出生点.{0,6}不一样/],
  [7,/全图.{0,8}(只|测试|验证)|只试.{0,5}(路线|分布)/],
  [8,/下一区|下个区域|路标|进入方向/],
  [9,/一句话.{0,6}(想起|前文)|共享.{0,4}(记忆|上下文)|施法|咒语|代号/],
  [10,/(路线|走法|路径).{0,6}(选择|不同|分叉)|箱子太多/],
  [12,/(?:稀有|高级|顶级|传奇|ssr|最高级).{0,18}(?:普通|低级|没区别|一样|看不出|不如|图标)|(?:普通|低级).{0,14}(?:稀有|顶级|传奇)|(?:图标|装备).{0,8}(?:分不清|看不出来)|(?:辨认|认出|区分|看出).{0,6}(等级|哪档|稀有度)|等级.{0,4}(看不出|差异|看不清)/],
  [13,/出场气势|登场.{0,5}(规模|大小|气势)|临时场地/],
  [15,/踏板|按下.{0,8}(?:松开|放开)|键位|长按.{0,5}(?:短按|点按)|按住.{0,6}(?:松手|放开)/],
  [16,/粗糙.{0,6}(判断|试玩|够了)|能不能先玩|先跑得起来/],
  [17,/(?:说不|讲不|说不上|不懂|想不|描述不|形容不|叫不|不知).{0,12}(?:美术|画风|风格|质感)|(?:画风|美术|风格|质感).{0,12}(?:怎么叫|说不|叫啥|举例|参照板|例子|讲不|形容)|说不清.{0,5}(喜欢|好看)|哪点喜欢|喜欢哪里/],
  [19,/想不出.{0,6}(玩法|机制|主意)|先做什么.{0,8}(房|玩法)/],
  [21,/(挽回|补救|逆转|翻盘)|失败.{0,6}(机会|后面|救|挽救)/],
  [22,/(?:试|测|调|改|试玩).{0,12}(?:得|要|总|老|还|又|先).{0,5}(?:重新|重头|从头|从零|打一遍|跑一遍|再打|再玩|再跑)|每次.{0,12}(从头|重新|等半天|跑到|十分钟)|直接进.{0,6}(局|关)|调参|造局|复现|调试|(?:调|改).{0,5}(悬挂|加速|参数|数值)|旋钮|\bdebug\b/],
  [25,/(参考|参照|示范|演示).{0,12}(只|学|照|不要|排除|拿|别)|只(拿|学|参考|要).{0,7}(动作|节奏|感觉|颜色)|反例/],
  [28,/恐惧|吓人|恐怖|害怕.{0,8}(?:有趣|奖励)|害怕.{0,4}好玩/],
  [29,/不同房间|每个房间|一间.{0,4}(测|验)|控制变量/],
  [32,/(?:捡|拿|抓|拾|拣).{0,12}(?:飞|嗖|飘|跳).{0,8}(?:背包|手上|手里|手中)|瞬移|拿起.{0,8}(假|硬|飘|机械)|抓取|拾取|持物|像拖.{0,4}(图|png)/],
  [33,/我来演|自己示范|照着我|动作捕捉|我演给|我录一段/],
  [38,/好不容易.{0,8}(?:拿到|掉|出|等到)|(?:抽到|开出).{0,8}(?:稀有|传奇)/],
  [40,/出戏|抢戏|细节太多|看哪儿|太花哨/],
  [60,/一边.{0,5}(?:走|玩|用|操作).{0,5}(?:讲|说|骂|描述)|边.{0,3}(?:玩|走).{0,3}边|走查|\bnarrate\b/],
  [61,/口癖|爆粗|脏话|破口大骂|破大骂|说话方式|突然.{0,6}(?:爆发|骂人|发火|愤怒)|虎吼|老虎|音色.{0,6}(?:搭|对|合)|声.{0,6}(?:不搭|跑错)|机器人.{0,6}(?:叫|声音)/],
  [62,/挑错|不提示|第一遍.{0,8}(?:遗漏|漏掉)|指着.{0,5}再问|仔细看|独立验证|复核|看出.{0,5}(?:错|毛病)/],
  [11, /盲测|[不别].{0,3}(标|写|告诉我).{0,5}(名|谁)|让我猜|藏.{0,4}(名字|标签)/],
  [14, /白名单|内测|私测|私下.{0,3}(试|看)|只给我看|先预览/],
  [18, /(房间|截[屏图]|画面).{0,12}(走动|走进去|转头|环视|移动视角|预渲染)/],
  [20, /翻车|上不去|急刹|手感|没反应.{0,6}一样|结局.{0,3}一样|车头|开车.{0,6}(没意思|不好玩)|没.{0,2}犯错/],
  [23, /逐个|一个个.{0,4}(开|跑|来)|一次.{0,3}(一个|一台)|别.{0,6}(卡死|跑崩|死机|全跑)|(机器|电脑|显卡).{0,5}(卡|崩|炸|扛不住)/],
  [24, /抽屉|撤销|取消.{0,5}(功能|动作|操作|这项)|这(个|条|项).{0,3}(算了|别做)/],
  [26, /(里面|内部|圈内|红线|原样).{0,5}(不动|别动|不改|保留|别碰)|外面.{0,4}墙/],
  [27, /半成品|旧.{0,3}(拿回来|拿出来|摆一起)|以前.{0,4}版本.{0,6}(对比|一起)/],
  [30, /我(自己|来|亲自).{0,3}(发|上线|部署|推)|别.{0,4}(替我|帮我|代)(发|上线|部署)|发布.{0,4}我来/],
  [31, /(全删|删掉|清[空理]|别删|先别动).{0,12}(试|玩|打开|跑)|再试一次|先别删/],
  [34, /编译|构建.{0,6}(过|成功)|真.{0,4}(跑过|试过|玩过)|测过没/],
  [35, /(光|灯|闪).{0,12}(声|音|吵|刺耳)|(声|音|吵|刺耳).{0,8}(灯|闪)|频闪|太闪/],
  [36, /[撞敲]门|每次.{0,6}(响|烦|听)|重开.{0,4}(次|烦)|(?:重复|频繁|每次|第一次|几次|每回).{0,16}(?:烦|腻|吵|响|受不了|疲劳)/],
  [37, /(?:没回|没来|还没到|人不在|没上线|离线|切回来).{0,15}(?:看不到|没赶上|播完|演完|开完|自动|错过)|(?:不在|离开|走了|回来|计时).{0,10}(箱|打开|自动|演完|揭晓)|等我回来|亲手开|箱.{0,6}(自己开|自动开)/],
  [39, /旧版|老版|最新版|(?:旧|原来|之前|昨天).{0,6}(?:版本|旧图|那份|那版)|(?:改完|更新|修好|改了).{0,12}(?:原来|老样子|没变|看不出)|跑.{0,5}哪.{0,2}版|没.{0,2}(变化|更新)|改了.{0,6}(一样|没变)/],
  [41, /只.{0,6}房间|先.{0,4}(材质|光照)|不.{0,4}做游戏/],
  [42, any(
    /展示[间厅]|分批|先.{0,4}(几件|一批)|跑遍|\bshow me\b/,
    /[看瞧瞅拿端摆秀].{0,9}([做干搞整弄][了出到完好]|成品|成果|结果|样品|新东西)/,
    /(成品|成果|结果|[做干弄][完好]的|新东西).{0,6}(呢|哪|给|看|拿|摆|没见|端|不见)/,
    /[端摆列拿掏甩亮秀].{0,4}(出来|上来|面前|看看|几件|一批)/
  )],
  [43, /(互相|每个人).{0,4}(说|聊|发|沟通)|消息.{0,6}(多|上下文)|分层|谁.{0,3}(负责|推进)|传话/],
  [44, /(?:口述|口播|一口气).{0,5}(?:\d+|[十半])(?:分|钟|小时)|(?:gpt|口述|长指令|长消息|视频里|做了).{0,15}(?:动画|动漫|短片)|(?:动画|动漫).{0,8}(?:口述|做的|长指令)|台词|字幕|节拍|重音|这一句.{0,4}(换|改)/],
  [45, /笑了|笑出|笑点|回放.{0,6}(挑|看|改)/],
  [46, /(?:烂|屎|垃圾|不好用).{0,14}(?:牛逼|厉害|整好|改好|优化|好用|提升)|少.{0,3}(说|废话)|闭嘴|别.{0,5}(解释|废话|答应|汇报|打招呼|每次|复读|说.{0,4}查)|套话|我会.{0,3}查/],
  // A remark can be addressed elsewhere without cancelling the current task.
  [47, any(
    /自言自语|旁白|嘀咕|念叨|随[口便](一?说|聊)|[念读]弹幕|talking to myself/,
    /不是说你|(没|不是).{0,4}(叫你|喊你|问你|对你|跟你|冲你|给你|让你(停|操作))/,
    /[在是我句才][跟和给对冲]我?(他|她|别人|老.|小.|另|旁边|弹幕|观众|朋友|队友|那[个人边]|自己|chat).{0,5}(讲|说|聊|喊|问|吐槽)/,
    /(?:这句|刚才|刚刚|那句|那话|我是|是|我在|我)[说讲喊]给.{1,6}[听的]|[句是]给[他她]的|忙你的|做你的(?!工作|活)|(那句|手头|原来|之前).{0,10}(照旧|接着|继续|别停|不用停)/
  )],
  [48, any(
    /(?:我只|我就|我负责|只负责).{0,10}(?:口述|动嘴|说|废话|提示词|扔想法|出主意)|(?:烂|垃圾|破|屎).{0,3}提示词/,
    /(?:别|不要|不许|不准|甭|不用).{0,9}(?:踢|甩|推|扔|丢|塞|还).{0,4}(?:给我|回来|我头上)|你做你的(?:工作|活)|你干你的活/,
    /(?:把活|把事|事情|活儿|你自己|你负责).{0,7}(?:干好|做完|搞定|办了|做好|全包|搞好|弄好|干完|做主|拍板)|(?:随便|任何|什么|随你).{0,4}工具.{0,9}(?:自己|用|随你|决定|都行)/,
    /(?:你来|你自己|自己去|自己).{0,5}(?:找|搜|下载|补).{0,8}(?:材料|素材|视频|参考|原片|资料)|(?:资料|素材|原片|视频).{0,8}(?:你去|自己|你来).{0,3}(?:找|搜|补|下载)/,

    /你.{0,5}(跑|执行|运行).{0,5}(代码|命令|脚本)|(代码|命令|脚本).{0,5}(你|自己).{0,3}(跑|执行)/,
    /自己.{0,3}(跑|执行)|别让我.{0,4}(跑|执行|敲)|看不懂.{0,4}(技术|代码)|我只.{0,3}(说|嘴|口述)/
  )],
  [49, /截[屏图]|图.{0,5}(?:发|给)你|坏了|裂开|散了|错位|自己.{0,4}(?:排查|定位|修)/],
  [50, /(?:定|说好|颜色|等级|规定|形状|造型|数量).{0,16}(?:随便|别的|剩下|其他|自己想|自己画|你决定|你来想)|五[种档级]|向日葵|花瓣|(稀有度|造型).{0,8}(自己|随便|你来)/],
  [51, /第[二三四五六七八九\d]+[个条段]|都.{0,4}(烂|删|不行|不要).{0,12}(留|喜欢|等等|等下|拿回)|留.{0,4}那[个条版]/],
  [52, /起跑线|过渡|交界|边界|进度感|下一[段区]|雪地/],
  [53, any(
    /交接|接手|上一位|上任|传声筒|别.{0,6}(重复|复述|重讲|重说|让我(再|从头|重新).{0,3}[讲说]|传话)/,
    /[你去].{0,4}(找|问|联系|跟|和)(他|她|原来|之前|以前|前任)|自己.{0,3}(问|查资料|找记录)/
  )],
  [54, /暗号|口令|别.{0,3}(插[话嘴]|打断)|听我说完|\b(swarm|zerg|cook mode)\b.{0,6}(意思|含义|指的是|怎么理解)|(约定|什么叫).{0,6}\b(swarm|zerg|cook mode)\b/],
  [55, /(?:网页|平台|载体|浏览器|技术栈|框架|web).{0,10}(?:锁死|钉死|固定死|写死)|(?:谁|没|别|凭什么|怎么).{0,10}(?:浏览器|网页|网站|web|平台|技术栈)|ue5|虚幻|换引擎/],
  [56, /放开想|脑洞|没想到|想象力|惊喜|放飞|大胆.{0,3}(想|试|做)|别.{0,4}(发布|上线)|先别发|暂时不发/],
  [57, any(
    /(看|感[觉受]|瞧).{0,3}(不到|不出|不见|不着).{0,8}(干|做|跑|动|忙|工作|进展|进度|变化)/,
    /(到底|有没|还在|是在|真的|一直|是不是).{0,5}(干活|在做|动了|运行|跑|在干|工作|卡住)/,
    /(?<=(?:\b(?:swarm|zerg)\b|并发|运行|在跑).{0,16})(感觉|动静|看不|没看|不见|没见)/,
    /没.{0,6}(动静|反应|进展)|[干做忙].{0,3}(嘛|啥|什么|哪了)(?=$|呢|啊|了|呀|吗|么|给|都|我|你|还|没|也|一点|半天)|进度(?!感)|卡[住死]|没在动|\bworking\b/
  )],
  [58, /提示.{0,6}(?:长|多|细)|啰嗦|说太多|越.{0,8}(?:说|长|详细).{0,9}(?:反而|越|差|坏)|分镜|第一版.{0,5}(?:好|喜欢)|越写/],
  [59, /包装|混音|音轨|音乐|关.{0,4}画面|只听|光听|单独听|歌.{0,5}(?:烂|差|难听|一般)/],
])

const clean = s => s.normalize('NFKC').toLowerCase().replace(/['’]/g, '')
  .replace(/[^\p{Script=Han}a-z0-9]+/gu, ' ').trim()
const filler = /等一?下|等会儿?|兄弟|哥们儿?|他妈的?|就是说|我觉得|那个|这个|刚才|怎么|为什么|还是|到底|你们|我们|然后|能不能|一下子?|是不是|什么|给我|帮我|的话|真的|其实|拜托|请问|好像|就是|这里|你说|我说|现在|一直|可以|应该|有点|一点|一个|这样|那样|继续|我不知道|还好吗/g
const common = new Set('and the you this that what for are can from your how not just with but been there where was should is were has which why its out any all his she her our their they when who here please could would'.split(' '))

// Chinese character pairs survive missing spaces and mid-sentence fillers.
// Match Latin words as units so e.g. "debug" doesn't trigger the "bug" alias.
function tokens(s) {
  const words = new Set()
  for (const chunk of s.match(/\p{Script=Han}+|[a-z0-9]+/gu) || []) {
    if (/^[a-z0-9]/.test(chunk)) {
      if (chunk.length > 1 && !common.has(chunk)) words.add(chunk)
    } else {
      for (let i=1; i<chunk.length; i++) words.add(chunk.slice(i-1,i+1))
    }
  }
  return words
}

function fields([id, card]) {
  const [, summary = '', ...lines] = card.text.split(/\r?\n/).filter(Boolean)
  const locator = lines.find(line => line.startsWith('- 定位词'))?.split('　')[1] ?? ''
  const context = lines.filter(line => !/^-\s*(?:出处|复听窗口|定位词)/.test(line))
    .map(line => line.replace(/^-[^　]*　/, '')).join(' ')
  const title = clean(card.title)
  const key = clean(locator)
  const focus = clean(summary)
  const body = clean(context)
  return {id, title, key, focus, body, headlines: tokens(title+' '+key), summary: tokens(focus),
    all: tokens([title,key,focus,body].join(' '))}
}

// English and mixed dictation use whole phrases. "Swarm" may be a quoted
// command. A statement about progress matters more than the keyword itself.
const mixed = new Map([
  [1, /\b(?:map|level|world)\b.{0,22}\b(?:no gameplay|nothing to do|what do i do)\b/],
  [4, /\b(?:too dark|cant see)\b.{0,22}\b(?:love|like|keep)\b/],
  [11, /\b(?:blind test|hide the (?:names|models)|dont tell me which)\b/],
  [17, /\b(?:art style|visual style|style board|mood ?board)\b/],
  [22, /\b(?:spawn (?:me|the)|start (?:all over|from scratch) (?:just )?to (?:test|try)|reproduce (?:a|the) bug)\b/],
  [30, /\b(?:ill (?:publish|ship|deploy)|dont (?:ship|publish|deploy) (?:this|it|yet))\b/],
  [34, /\b(?:did (?:you|it) (?:actually )?(?:run|play|test)|it compiles)\b/],
  [39, /\b(?:old (?:build|version)|wrong (?:build|version)|nothing changed)\b/],
  [42, /\b(?:show me (?:what|something)|let me see (?:the|what)|where (?:is|are) (?:the|my) (?:results|assets|build))\b/],
  [43, /\b(?:talking to each other|spamming (?:each other|messages))\b/],
  [46, /\b(?:stop (?:explaining|talking|saying)|less talk|shut up)\b/],
  [47, /\b(?:wasnt talking to you|talking to (?:him|her|chat|myself)|thinking out loud|that was for (?:him|her|chat))\b/],
  [48, /\b(?:run (?:the|your|this) (?:damn |fucking )?(?:code|script)|do your job|i (?:just )?prompt|slop prompts?)\b/],
  [49, /\b(?:screenshot|fix (?:it|this) yourself)\b/],
  [50, /\bleave (?:some )?blanks?\b/],
  [51, /\b(?:wait|actually)\b.{0,15}\b(?:keep|like)\b/],
  [53, /\b(?:handoff|hand ?over|ask (?:him|her) yourself|talk to (?:him|her))\b/],
  [54, /\b(?:let me finish|dont interrupt|when i say (?:swarm|zerg)|what (?:swarm|zerg) means)\b/],
  [55, /\b(?:who (?:said|asked)|why (?:is|did)|never (?:asked|said)|didnt (?:ask|say))\b.{0,30}\b(?:web ?(?:site|app)?|browser)\b/],
  [56, /\b(?:surprise me|use your imagination|go crazy)\b/],
  [57, /\b(?:no progress|any progress|(?:is|are) (?:it|they|you) (?:even |actually |still )?(?:running|working|doing)|cant (?:see|tell) (?:what|if|anything)|nothing(?: is|s)? (?:happening|moving))\b/],
  [58, /\b(?:over ?prompting|over ?prompted|first (?:one|version) was better)\b/],
  [59, /\b(?:nice packaging|just (?:the )?audio|mute the music)\b/],
])
for (const [id, re] of mixed) actions.set(id, actions.has(id) ? any(actions.get(id), re) : re)

export function search(query, cards, pairs) {
  const q = clean(query)
  if (q.length < 2) return []
  const speech = q.replace(/(?<=\p{Script=Han}) +(?=\p{Script=Han})/gu, '')
  const words = tokens(q.replace(filler,' '))
  const docs = Array.from(cards, fields)
  const aliases = new Map(pairs.map(([id,,hints]) => [id, hints.split(' ')]))
  const weights = new Map()
  for (const word of words) {
    const count = docs.filter(doc => doc.all.has(word)).length
    if (count) weights.set(word, Math.log((docs.length+1)/(count+1))/Math.log(docs.length+1))
  }

  // Keep supporting evidence below the weight of an explicit action. Exact
  // titles and source phrases remain directly searchable across the archive.
  const ranked = docs.map(({id,title,key,focus,body,headlines,summary,all}) => {
    const exact = q.length >= 2 && (q === title || q === key)
    const pattern = actions.get(id)
    let action
    if (pattern) {
      for (const match of speech.matchAll(new RegExp(pattern, 'g'))) action = match
    }
    if (id === 42 && action?.[0] === 'show me' && !/swarm|zerg|show me$|show me (?:what|the|a build|something)/.test(speech)) action = null
    const topic = aliases.get(id)?.some(term => /^[a-z]/.test(term)
      ? (' '+q+' ').includes(' '+term.replaceAll('-', ' ')+' ') : speech.includes(term))
    let overlap = 0
    let shared = 0
    for (const [word,weight] of weights) {
      if (!all.has(word)) continue
      shared++
      overlap += weight * (headlines.has(word) ? 2.6 : summary.has(word) ? 1.8 : 1)
    }
    if (words.size && [title,key,focus,body].some(field => field.includes(q)) &&
        [...words].every(word => all.has(word))) overlap += 3
    // A question about only a time or place needs more than fuzzy text.
    if (!exact && !action && !topic && /几点|哪天|几号|多少钱|哪里可以买|what time|how much/.test(speech)) return {id, score: 0}
    // A few stray pairs in a long utterance aren't enough (e.g. 我看不
    // in 我看不到月亮). Require both specificity and coverage for fuzzy hits.
    if (!exact && !action && !topic &&
        (shared < Math.min(2, words.size) || shared < words.size * 0.34)) return {id, score: 0}
    // When two requests compete, later corrections outweigh earlier context.
    const request = action ? 12 + 5 * action.index / speech.length : 0
    const refers = /参考|参照|只要.{0,3}(动作|节奏)/.test(speech)
    const targeted = (id === 44 && action && /(?:口述|gpt|视频里|几分钟|半小时).{0,12}(?:动画|动漫|短片)|口述.{0,5}(?:分钟|小时)/.test(speech))
      || (id === 48 && action && /(?:踢|甩|推).{0,5}(?:给我|回来)|(?:我只|只负责).{0,12}(?:动嘴|说|提示词)|做你的工作/.test(speech))
      || (id === 25 && refers && action) || (id === 47 && action && /没让你|不是(和|跟|喊|叫|讲|对)|刚才那句|你继续|别理我/.test(speech))
    const support = (topic ? 3 : 0) + Math.min(6, overlap)
    const signal = action ? support / 2 : support
    const score = (exact ? 32 : 0) + request + signal + (targeted ? 4 : 0)
    return {id, score}
  }).filter(hit => hit.score >= 2.1).sort((a,b) => b.score-a.score)
  if (!ranked.length) return []
  const [first, second] = ranked
  if (first.id === 61 && /口癖|爆粗|脏话|说话方式|比喻|发火/.test(speech)) return [61, 51]
  if (first.id === 44 && /动画|口述.{0,5}(?:分|小时)/.test(speech)) return [44, 45]
  if (first.id === 48 && /(?:找|搜|下载).{0,8}(?:素材|材料|原片|视频|参考|资料)/.test(speech)) return [48, 64]
  if (first.id === 57 && !second?.score) return [57, 42]
  if (first.id === 57 && /干了|做了|做出来|看到.{0,6}(干|做|忙)|see what/.test(speech)) return [57, 42]
  return second && second.score >= Math.max(3, first.score*0.4) ? [first.id,second.id] : [first.id]
}
