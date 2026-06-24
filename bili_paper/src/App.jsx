import { ArrowRight, Clock3, Play, Sparkles } from 'lucide-react';

const featuredStories = [
  {
    issue: '01',
    category: '封面专题',
    title: '每周必看正在从推荐列表，变成一份可被翻阅的文化样本',
    summary: '把热度、封面、标题、观看动作重新排版之后，视频不再只是一个个卡片，而更像一组带情绪的编目。',
  },
  {
    issue: '02',
    category: '观察',
    title: '从“追更”到“归档”，中文视频站点值得拥有自己的数字刊物界面',
    summary: '传统信息流强调效率，编辑型界面强调记忆点。bili_paper 选择后者，并用版式去组织内容节奏。',
  },
  {
    issue: '03',
    category: '人物',
    title: '当 UP 主被放进杂志语境，封面、署名和标题重新获得重量',
    summary: '作者、栏目、精选语句和刊号被前置，界面更像一本连续出版物，而不是即时消费流。',
  },
];

const digestRows = [
  { label: '本期主题', value: '春夜剪辑、城市漫游与未完成档案' },
  { label: '刊物节奏', value: '周更 / 专题策展 / 编辑导读' },
  { label: '阅读时长', value: '约 08 分钟' },
  { label: '收藏建议', value: '适合桌面浏览，也适合夜间慢读' },
];

const notes = [
  {
    kicker: '编者按',
    title: '把“视频浏览”重写成“刊物阅读”',
    text: '首页不再铺满同质卡片，而是先给出封面叙事、再进入栏目式分发，最后把精选条目整理成可扫读的文摘区。',
  },
  {
    kicker: '版式原则',
    title: '标题要有重量，信息要有呼吸',
    text: '大标题采用更接近纸媒的纵深层级，正文区则压低颜色对比，用留白和分栏而不是堆叠边框来建立秩序。',
  },
  {
    kicker: '视觉语气',
    title: '不是科技感，而是印刷感',
    text: '底色接近暖纸张，强调墨色、红棕色和旧档案标签的关系，让用户第一眼就知道它不是一个普通后台。',
  },
];

const App = () => (
  <div className="min-h-screen bg-paper text-ink">
    <div className="paper-grain pointer-events-none fixed inset-0 opacity-50" />

    <header className="border-b border-black/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-editorial text-black/45">Digital Editorial Archive</div>
          <div className="mt-2 flex items-end gap-3">
            <span className="font-[Baskerville,Songti_SC,STSong,serif] text-3xl italic tracking-tight sm:text-4xl">bili_paper</span>
            <span className="pb-1 font-mono text-xs uppercase tracking-[0.32em] text-black/40">Issue 001</span>
          </div>
        </div>

        <nav className="hidden items-center gap-8 text-sm text-black/60 md:flex">
          <a href="#cover" className="transition hover:text-black">封面</a>
          <a href="#stories" className="transition hover:text-black">专题</a>
          <a href="#digest" className="transition hover:text-black">文摘</a>
        </nav>
      </div>
    </header>

    <main className="mx-auto max-w-7xl px-5 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-8">
      <section
        id="cover"
        className="grid gap-6 border-b border-black/10 pb-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch lg:gap-10"
      >
        <article className="relative overflow-hidden rounded-[32px] border border-black/10 bg-[#ece2cf] p-6 shadow-editorial sm:p-10">
          <div className="absolute inset-y-0 right-0 hidden w-24 border-l border-dashed border-black/10 lg:block" />
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/15 px-3 py-1 font-mono text-[11px] uppercase tracking-editorial text-black/55">
              <Sparkles className="h-3.5 w-3.5" />
              Editorial Cover
            </div>

            <h1 className="mt-6 max-w-[12ch] font-[Baskerville,Songti_SC,STSong,serif] text-5xl leading-[0.92] tracking-[-0.04em] text-[#241b19] sm:text-6xl lg:text-7xl">
              让视频首页长出纸张、注脚和封面感
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-black/68 sm:text-lg">
              bili_paper 不是传统的信息流改色，而是一份可被翻阅的中文视频刊物。
              它把热门内容、编辑注释与专题编排合成一个前端首页，让浏览更像阅读。
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href="#stories"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1c1614] px-6 py-3 text-sm text-[#f6efe4] transition hover:bg-black"
              >
                浏览本期专题
                <ArrowRight className="h-4 w-4" />
              </a>
              <div className="inline-flex items-center gap-2 text-sm text-black/55">
                <Clock3 className="h-4 w-4" />
                适合桌面端沉浸浏览
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {notes.map((note) => (
              <div key={note.title} className="rounded-[24px] border border-black/10 bg-white/60 p-4 backdrop-blur">
                <div className="font-mono text-[10px] uppercase tracking-editorial text-[#7b5b4d]">{note.kicker}</div>
                <h2 className="mt-2 font-[Baskerville,Songti_SC,STSong,serif] text-2xl leading-tight text-[#241b19]">{note.title}</h2>
                <p className="mt-3 text-sm leading-7 text-black/62">{note.text}</p>
              </div>
            ))}
          </div>
        </article>

        <aside className="grid gap-6">
          <div className="rounded-[32px] border border-black/10 bg-[#2b211e] p-6 text-[#f2e9da] shadow-editorial sm:p-8">
            <div className="font-mono text-[11px] uppercase tracking-editorial text-[#dcbba8]">Issue Digest</div>
            <div className="mt-4 font-[Baskerville,Songti_SC,STSong,serif] text-4xl leading-none sm:text-5xl">Vol.001</div>
            <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
              {digestRows.map((row) => (
                <div key={row.label} className="grid grid-cols-[84px_1fr] gap-4 text-sm leading-7 text-white/72">
                  <span className="text-[#dcbba8]">{row.label}</span>
                  <span>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-black/10 bg-[#f2e8d8] p-6 shadow-editorial sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-editorial text-black/45">Featured Clip</div>
                <div className="mt-2 font-[Baskerville,Songti_SC,STSong,serif] text-3xl leading-tight">一条视频，也可以被设计成封面故事的起点</div>
              </div>
              <div className="hidden h-14 w-14 items-center justify-center rounded-full border border-black/10 md:flex">
                <Play className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-6 aspect-[4/3] rounded-[28px] bg-[linear-gradient(135deg,#5a3035_0%,#2e2220_45%,#9d7b58_100%)] p-5 text-[#f5efe2]">
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-white/15 p-5">
                <div className="max-w-[12rem] font-mono text-xs uppercase tracking-editorial text-white/65">Cover Still / Urban Night Archive</div>
                <div>
                  <div className="font-[Baskerville,Songti_SC,STSong,serif] text-4xl leading-none">03</div>
                  <p className="mt-3 max-w-[14rem] text-sm leading-6 text-white/70">用更像杂志内页的构图方式，给内容展示区留出戏剧性。</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section id="stories" className="grid gap-6 border-b border-black/10 py-10 lg:grid-cols-[0.34fr_1fr] lg:gap-10">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-editorial text-black/45">Section A</div>
          <h2 className="mt-3 font-[Baskerville,Songti_SC,STSong,serif] text-4xl leading-none sm:text-5xl">本期专题</h2>
          <p className="mt-4 max-w-xs text-sm leading-7 text-black/58">
            三篇主文构成首页中段骨架，每篇都故意避免标准资讯卡片的样式，而更接近目录页与栏目的混合体。
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {featuredStories.map((story, index) => (
            <article
              key={story.title}
              className={`group flex min-h-[340px] flex-col justify-between rounded-[30px] border border-black/10 p-6 transition duration-300 hover:-translate-y-1 ${
                index === 1 ? 'bg-[#dbc9b0]' : 'bg-white/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-black/45">
                  <span className="font-mono text-[11px] uppercase tracking-editorial">{story.category}</span>
                  <span className="font-[Baskerville,Songti_SC,STSong,serif] text-4xl italic text-black/30">{story.issue}</span>
                </div>
                <h3 className="mt-8 font-[Baskerville,Songti_SC,STSong,serif] text-3xl leading-tight text-[#241b19]">
                  {story.title}
                </h3>
              </div>
              <div className="mt-8 border-t border-black/10 pt-5">
                <p className="text-sm leading-7 text-black/62">{story.summary}</p>
                <button className="mt-6 inline-flex items-center gap-2 text-sm text-[#7d3e34] transition group-hover:gap-3">
                  阅读栏目
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="digest" className="grid gap-6 py-10 lg:grid-cols-[1fr_0.75fr] lg:gap-10">
        <div className="rounded-[32px] border border-black/10 bg-white/50 p-6 sm:p-8">
          <div className="font-mono text-[11px] uppercase tracking-editorial text-black/45">Reading Digest</div>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="font-[Baskerville,Songti_SC,STSong,serif] text-4xl leading-none sm:text-5xl">今日导读</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-black/62">
                这一区不是推荐算法的结果，而是编辑式首页会出现的“导读页”。它负责建立阅读顺序，而不是只展示数量。
              </p>
            </div>
            <div className="space-y-4">
              {['封面故事先建立主题', '中段栏目负责展开观点', '底部文摘用于快速扫读与留存'].map((item) => (
                <div key={item} className="rounded-[22px] border border-black/10 bg-paper px-4 py-4 text-sm text-black/68">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[32px] border border-black/10 bg-[#592f33] p-6 text-[#f5ecdf] sm:p-8">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-editorial text-[#dcb7a8]">Archive Note</div>
            <h2 className="mt-4 font-[Baskerville,Songti_SC,STSong,serif] text-4xl leading-none sm:text-5xl">
              一页就能说明
              <br />
              类型和视觉方向
            </h2>
          </div>
          <p className="mt-8 max-w-md text-sm leading-7 text-white/74">
            类型上它是“内容展示站”，因为首页由封面、专题、导读和文摘构成。
            视觉上它是“编辑杂志风”，因为它更像一份可被翻阅的数字刊物，而不是常见的产品落地页。
          </p>
        </div>
      </section>
    </main>
  </div>
);

export default App;
