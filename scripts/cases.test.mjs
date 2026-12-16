import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('cases.mjs', import.meta.url))
const cwd = new URL('../references/', import.meta.url)
const book = readFileSync(new URL('casebook.md', cwd), 'utf8')
const originals = book.split(/^## /m).slice(1).map(card => '## ' + card.trim())
const ids = output => [...output.matchAll(/^## (C\d+)/gm)].map(m => m[1])
function run(...args) {
  const result = spawnSync(process.execPath, [script, ...args], {cwd, encoding: 'utf8'})
  assert.equal(result.status, 0, result.stderr)
  return result.stdout.trim()
}

test('两句口述从终端直接进入原片和对照', () => {
  const first = run('Swarm', 'harder', '兄弟，怎么还是看不到你们干了啥')
  assert.deepEqual(ids(first), ['C57', 'C42'])
  assert.ok(first.startsWith(originals[56]))
  assert.ok(first.endsWith(originals[41]))
  assert.ok(run('等一下，我刚才那句在跟他讲，你继续').startsWith(originals[46]))
})

test('说到同一个词，后面的要求不同', () => {
  for (const [q, expected] of [
    ['ＳＷＡＲＭ！！！这都半天了，做好的先摆出来让我瞧瞧', 'C42'],
    ['swarm zerg，干了这么久，拿点出来看看啊', 'C42'],
    ['别解释什么叫 swarm，先把干完的端出来', 'C42'],
    ['swarm swarm，到底有没有在跑？一点动静都没有', 'C57'],
    ['在讲 swarm 这个暗号，等我说完别插嘴', 'C54'],
    ['swarm 开了一堆人，互相发消息，谁在推进', 'C43'],
    ['刚是对旁边的人说的，忙你的', 'C47'],
    ['我在和我朋友聊天，没让你操作', 'C47'],
    ['我跟弹幕聊两句，手头的别停', 'C47'],
    ['我跟弹幕吐槽两句你别真给我改了啊', 'C47'],
    ['你自己去问他，别让我重讲流程', 'C53'],
    ['都删了吧，诶等等，第二个留下', 'C51'],
    ['先别删，最后再玩一把', 'C31'],
    ['图都发你了还得我告诉你哪坏了？', 'C49'],
    ['放开想是说点子，谁让你锁死成网页的', 'C55'],
    ['部署我自己来，别替我发', 'C30'],
    ['指的是闪的时候那声音，灯光别动', 'C35'],
    ['不是让它瞬移到手里啊，得像真的抓取', 'C32'],
    ['debug panel', 'C22'],
  ]) assert.equal(ids(run(q))[0], expected, q)
})

test('编号优先，单卡保留对照，多卡按输入顺序去重且全文不变', () => {
  assert.deepEqual(ids(run('ＳＷＡＲＭ，查ｃ４７')), ['C47', 'C53'])
  assert.deepEqual(ids(run('c7 C02 C07')), ['C07', 'C02'])
  assert.equal(run(...ids(book)), originals.join('\n\n'))
  const bad = spawnSync(process.execPath, [script, 'C01 C999'], {cwd, encoding: 'utf8'})
  assert.equal(bad.status, 2)
  assert.equal(bad.stdout, '')
  assert.match(bad.stderr, /编号不存在/)
})

test('目录、帮助和空结果', () => {
  const titles = originals.map(c => c.split(/\r?\n/)[0].slice(3).replace(' · ', '　'))
  assert.equal(run('--list'), titles.join('\n'))
  assert.equal(run(), run('-h'))
  assert.equal(run(), run('--help'))
  for (const q of ['兄弟等一下啊', '继续', '今天的天气预报', '!!!', 'swarmish', 'foobar']) {
    assert.match(run(q), /^没有直接匹配/, q)
  }
})

test('每个标题和定位词都能查回原卡', () => {
  for (const original of originals) {
    const title = original.match(/^## C\d+ · (.*)/)[1]
    const key = original.match(/^- 定位词(?:或意译)?　(.*)/m)[1]
    for (const q of [title, key]) assert.ok(run(q).startsWith(original), q)
  }
})
test('口语、省略和中英夹杂仍按真正的请求找', () => {
  for (const [query, expected] of [
    ['整个地图都快做好了，我都没想好让人进去玩什么', 'C01'],
    ['试个特效又得从头过，想快点调好', 'C22'],
    ['画风说不上来，怎么跟美术交流', 'C17'],
    ["Bro, I didn't ask for a web app", 'C55'],
    ["I was talking to chat. Keep going.", 'C47'],
    ['Swarm it, show me what you made!', 'C42'],
    ['I just prompt. Run the fucking code.', 'C48'],
    ['Swarm harder! Is it even working?', 'C57'],
    ['我在自言自语呢，你继续', 'C47'],
    ['刚那话是讲给小王听的，继续', 'C47'],
    ['一边玩一边讲，走查那段', 'C60'],
    ['那音色不搭，听着像虎吼', 'C61'],
    ['一句话做完一个游戏呢？', 'C63'],
    ['别人的提示词里有个平台限制', 'C64'],
    ['先不提示，仔细看哪儿错', 'C62'],
  ]) assert.equal(ids(run(query))[0], expected, query)
  for (const q of ['几点能看到月亮', '我看不到今晚的月亮，是不是云太厚了',
    '有没有适合讲给小朋友听的睡前故事', '今天晚上做什么菜好呢',
    '我在和同事聊周末去哪儿玩，有推荐吗', 'show me a recipe']) {
    assert.match(run(q), /^没有直接匹配/, q)
  }
})

test('口语委托、原片和开麦，能分开查', () => {
  for (const [q, where] of [
    ['我只管扔想法，你做你的工作，我做我的工作', 'C48'],
    ['这也要我干？不许把活儿踢给我', 'C48'],
    ['工具随你，只要把事给我办了', 'C48'],
    ['没素材就自己上网找素材去', 'C48'],
    ['视频里他拿 GPT 做了一段动画', 'C44'],
    ['口述30分钟', 'C44'],
    ['怎么把口癖和突然爆粗那一下说自然', 'C61'],
    ['网页谁让你给我固定死的', 'C55'],
    ['这玩意儿太屎了，给我整好一点', 'C46'],
  ]) assert.equal(ids(run(q))[0], where, q)
})
