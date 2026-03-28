const orderedCategoryGroups = [
  { label: '动物', children: ['喵星人', '汪星人', '野生动物', '动物二创', '小宠异宠', '动物综合'] },
  { label: '番剧国创', children: ['国产原创相关', '国产动画'] },
  { label: '电影', children: ['影视剪辑', '影视杂谈', '影视整活', '电影'] },
  { label: '综艺', children: ['综艺', '娱乐资讯'] },
  { label: '动画', children: ['动漫杂谈', '动画'] },
  { label: '游戏', children: ['单机游戏', '手机游戏', '网络游戏', '桌游棋牌', '电子竞技', '竞技体育'] },
  { label: '鬼畜', children: ['鬼畜调教', '鬼畜剧场', '音MAD', 'MAD·AMV', 'GMV', '人力VOCALOID'] },
  {
    label: '音乐',
    children: ['翻唱', '音乐综合', '原创音乐', '音乐现场', '音乐教学', '乐评盘点', '音乐粉丝饭拍'],
  },
  {
    label: '舞蹈',
    children: ['街舞', '舞蹈综合', '国风舞蹈', '明星舞蹈', '宅舞', '颜值·网红舞'],
  },
  {
    label: '影视娱乐',
    children: ['明星综合', '娱乐杂谈', '娱乐粉丝创作', '综艺', '影视整活', '娱乐资讯'],
  },
  {
    label: '知识',
    children: ['社科·法律·心理', '科学科普', '计算机技术', '财经商业', '社会', '三农', '人文历史', '设计·创意'],
  },
  { label: '科技', children: ['数码', '科工机械', '新能源车', '汽车知识科普'] },
  { label: '数码', children: ['数码', '电子竞技'] },
  {
    label: '美食',
    children: ['美食制作', '美食记录', '美食测评', '田园美食', '美食侦探', '社会·美食·旅行'],
  },
  { label: '汽车', children: ['汽车生活', '汽车知识科普', '汽车', '改装玩车', '赛车', '摩托车', '购车攻略', '房车'] },
  { label: '时尚', children: ['时尚潮流', '穿搭'] },
  { label: '美妆', children: ['美妆护肤', '仿妆cos'] },
  { label: '体育运动', children: ['足球', '篮球', '运动综合', '运动文化', '健身'] },
];

const rawToDisplayCategory = orderedCategoryGroups.reduce((accumulator, group) => {
  group.children.forEach((child) => {
    accumulator[child] = group.label;
  });

  accumulator[group.label] = group.label;
  return accumulator;
}, {});

export const categoryGroups = orderedCategoryGroups.map((group) => ({
  label: group.label,
  children: [...new Set(group.children)],
}));

export const topLevelCategories = categoryGroups.map((group) => group.label);

export const toDisplayCategory = (category) => {
  if (!category) {
    return '';
  }

  return rawToDisplayCategory[category] || category;
};

export const orderDisplayCategories = (categories = []) => {
  const uniqueCategories = [...new Set(categories.map(toDisplayCategory).filter(Boolean))];
  const categorySet = new Set(uniqueCategories);

  const ordered = categoryGroups.map((group) => group.label).filter((label) => categorySet.has(label));
  const rest = uniqueCategories.filter((category) => !ordered.includes(category)).sort((left, right) => left.localeCompare(right));

  return [...ordered, ...rest];
};
