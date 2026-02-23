// WeChat emoticon style presets extracted from the frontend source

export interface WechatStyle {
  readonly id: string;
  readonly nameKey: string;
  readonly prompt: string;
  readonly styleDescription: string;
}

export const WECHAT_STYLES: readonly WechatStyle[] = [
  {
    id: 'anime-style',
    nameKey: 'aitools.wechat.styles.anime',
    prompt: 'anime style',
    styleDescription: '日系动漫画风，明亮色彩，大眼睛，流畅线条',
  },
  {
    id: 'chibi-style',
    nameKey: 'aitools.wechat.styles.chibi',
    prompt: 'chibi style',
    styleDescription: 'Q版超可爱风格，LINE表情包风格，大头小身，萌系夸张表情',
  },
  {
    id: 'cartoon-style',
    nameKey: 'aitools.wechat.styles.cartoon',
    prompt: 'cartoon style',
    styleDescription: '美式卡通风格，夸张表情，鲜艳色彩，流畅曲线',
  },
  {
    id: 'black-and-white-manga',
    nameKey: 'aitools.wechat.styles.blackAndWhiteManga',
    prompt: 'black and white manga',
    styleDescription: '黑白漫画风格，强调线条和阴影，无彩色，日式漫画质感',
  },
  {
    id: 'flat-illustration',
    nameKey: 'aitools.wechat.styles.flatIllustration',
    prompt: 'flat illustration',
    styleDescription: '扁平插画风格，简洁几何形状，现代设计感，无阴影',
  },
  {
    id: 'paper-art',
    nameKey: 'aitools.wechat.styles.paperArt',
    prompt: 'Paper art',
    styleDescription: '手工纸艺风格，剪纸层叠效果，立体层次感，手作质感',
  },
  {
    id: 'chinese-painting',
    nameKey: 'aitools.wechat.styles.chinesePainting',
    prompt: 'chinese painting / guofeng',
    styleDescription: '中国传统水墨画风格，国风国潮元素，东方美学意境，写意笔触',
  },
  {
    id: 'watercolor',
    nameKey: 'aitools.wechat.styles.watercolor',
    prompt: 'watercolor',
    styleDescription: '水彩画风格，柔和渐变，绘本质感，透明叠加，自然晕染',
  },
  {
    id: 'concept-art',
    nameKey: 'aitools.wechat.styles.conceptArt',
    prompt: 'concept art',
    styleDescription: '概念艺术风格，细节丰富，氛围感强，电影级质感',
  },
  {
    id: 'fantasy-style',
    nameKey: 'aitools.wechat.styles.fantasy',
    prompt: 'fantasy style',
    styleDescription: '奇幻魔法风格，梦幻色彩，魔法光效，童话世界',
  },
  {
    id: 'cyberpunk',
    nameKey: 'aitools.wechat.styles.cyberpunk',
    prompt: 'cyberpunk',
    styleDescription: '赛博朋克风格，霓虹灯光，高科技元素，暗色调，电子美学',
  },
  {
    id: 'steampunk',
    nameKey: 'aitools.wechat.styles.steampunk',
    prompt: 'steampunk',
    styleDescription: '蒸汽朋克风格，齿轮机械元素，维多利亚时代美学，复古科幻',
  },
  {
    id: '3d-doll',
    nameKey: 'aitools.wechat.styles.3dDoll',
    prompt: '3d doll',
    styleDescription: '3D玩偶手办风格，立体塑料质感，精致光泽，手办造型',
  },
  {
    id: 'knitted-doll',
    nameKey: 'aitools.wechat.styles.knittedDoll',
    prompt: 'Knitted doll style',
    styleDescription: '毛线编织玩偶风格，温馨可爱，针织纹理质感，手工编织感',
  },
  {
    id: 'clay-animation',
    nameKey: 'aitools.wechat.styles.clayAnimation',
    prompt: 'Clay animation style',
    styleDescription: '黏土动画风格，手作质感，圆润软萌造型，定格动画感',
  },
  {
    id: 'felt-wind',
    nameKey: 'aitools.wechat.styles.felt',
    prompt: 'Felt wind',
    styleDescription: '毛毡风格，温暖柔软，手工艺缝制质感，绒毛触感',
  },
  {
    id: 'minimalist-ink',
    nameKey: 'aitools.wechat.styles.minimalistInk',
    prompt: 'Minimalist freehand ink-wash style',
    styleDescription: '极简写意水墨风格，大量留白，简约线条意境，禅意美学',
  },
  {
    id: 'crayon-style',
    nameKey: 'aitools.wechat.styles.crayon',
    prompt: 'Crayon style',
    styleDescription: '蜡笔画风格，童趣质感，自然涂抹笔触，儿童画感',
  },
  {
    id: 'printing-style',
    nameKey: 'aitools.wechat.styles.printing',
    prompt: 'Printing style',
    styleDescription: '复古印刷风格，网点效果，版画质感，CMYK色彩',
  },
  {
    id: 'pixel-art',
    nameKey: 'aitools.wechat.styles.pixelArt',
    prompt: 'pixel art / 8bit',
    styleDescription: '像素艺术风格，8位复古游戏风格，方块马赛克感，怀旧电子游戏',
  },
  {
    id: 'line-art',
    nameKey: 'aitools.wechat.styles.lineArt',
    prompt: 'Line art',
    styleDescription: '简笔线条风格，极简主义，纯线条黑白表现，简洁勾勒',
  },
  {
    id: 'puffy-style',
    nameKey: 'aitools.wechat.styles.puffy',
    prompt: 'Puffy style',
    styleDescription: '胖胖棉花糖风格，软萌蓬松，圆润膨胀可爱，充气质感',
  },
  {
    id: 'sticker-style',
    nameKey: 'aitools.wechat.styles.sticker',
    prompt: 'Sticker Style',
    styleDescription: '贴纸胶带风格，白色描边，装饰元素丰富，可爱贴纸感',
  },
  {
    id: 'wobble-style',
    nameKey: 'aitools.wechat.styles.wobble',
    prompt: 'Wobble style',
    styleDescription: '弹性摇摆风格，动态弹跳感，活泼Q弹，果冻质感',
  },
] as const;

export interface WechatBackgroundColor {
  readonly id: string;
  readonly value: string;
  readonly name: string;
  readonly nameZh: string;
}

// 14 solid colors + transparent
export const WECHAT_BACKGROUND_COLORS: readonly WechatBackgroundColor[] = [
  { id: 'transparent', value: 'transparent', name: 'Transparent', nameZh: '透明' },
  { id: 'white', value: '#FFFFFF', name: 'White', nameZh: '白色' },
  { id: 'black', value: '#000000', name: 'Black', nameZh: '黑色' },
  { id: 'light-gray', value: '#F3F4F6', name: 'Light Gray', nameZh: '浅灰' },
  { id: 'warm-gray', value: '#E5E3DF', name: 'Warm Gray', nameZh: '暖灰' },
  { id: 'sky-blue', value: '#BFDBFE', name: 'Sky Blue', nameZh: '天蓝' },
  { id: 'mint-green', value: '#BBF7D0', name: 'Mint Green', nameZh: '薄荷绿' },
  { id: 'cream-yellow', value: '#FEF3C7', name: 'Cream Yellow', nameZh: '奶油黄' },
  { id: 'lavender', value: '#E9D5FF', name: 'Lavender', nameZh: '薰衣草紫' },
  { id: 'soft-pink', value: '#FBCFE8', name: 'Soft Pink', nameZh: '柔粉' },
  { id: 'peach', value: '#FED7AA', name: 'Peach', nameZh: '蜜桃橙' },
  { id: 'rose', value: '#FDA4AF', name: 'Rose', nameZh: '玫瑰红' },
  { id: 'teal', value: '#99F6E4', name: 'Teal', nameZh: '青碧' },
  { id: 'cornflower', value: '#A5B4FC', name: 'Cornflower', nameZh: '矢车菊蓝' },
  { id: 'sand', value: '#D6D3D1', name: 'Sand', nameZh: '沙石' },
] as const;
