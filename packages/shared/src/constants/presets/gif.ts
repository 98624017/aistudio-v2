export const GIF_DEFAULTS = {
  spriteSheetSize: 1024,
  frameCount: 9,
  gridSize: '3x3',
  frameDuration: 300,
} as const;

export const GIF_PROMPT_SUGGESTIONS = {
  memeExpression: { en: 'meme expression packs, funny English words', zh: '制作meme表情包，文字使用英文，搞笑有趣' },
  wechatEncourage: { en: 'WeChat emoticons with text, text in English, to give encouragement to everyone', zh: '制作微信表情包，带有文字（文字使用英文），给大家鼓励加油' },
  kungfuDragon: { en: 'Performing Chinese Kung Fu and hitting the Dragon Falling Eighteen Palms with cool special effects', zh: '表演中国功夫，施展降龙十八掌，炫酷特效' },
  textParticles: { en: 'A portrait of a woman with her thoughts visualized as spiraling text particles, cool monochrome tones with glowing typography.', zh: '女性肖像画，她的思绪可视化为螺旋状的文字粒子（文字使用英文），酷炫的黑白色调搭配发光的文字排版' },
  photoMovie: { en: 'Shoot creative photo movies. The background is decorated with playful hand drawn purple graffiti and text, including "A", "ANNISA", paper airplanes, and flowers, in the style of K-pop photo boards or doujinshi magazine covers. The bright and soft lighting creates a cute and affectionate atmosphere. Use the exact same face as in the uploaded image without any changes, 100% unchanged. Take off her earrings.', zh: '拍摄创意照片电影。背景装饰有俏皮的手绘紫色涂鸦和文字（文字使用英文），包括"A"、"ANNISA"、纸飞机和花朵，韩流照片墙或同人杂志封面风格。明亮柔和的光线营造出可爱温馨的氛围。使用上传图片中完全相同的面孔，100%不改变。摘掉她的耳环。' },
  animeOpener: { en: 'Japanese anime opener featuring beautiful characters, Chinese lyrics, a well conveyed worldview, and a very modern and energetic aesthetic that combines high contrast character silhouettes, dot patterns, and a lot of dynamic typography to create a very dynamic and visually striking sequence. The text in the image is in English. The image needs to be coherent.', zh: '日本动漫片头，精美角色，中文歌词，完整传达的世界观，非常现代且充满活力的美学，结合高对比度角色剪影、点状图案和大量动态文字排版，创造出非常动感且视觉冲击力强的画面序列。图像中的文字使用英文。画面需要连贯。' },
  robot: { en: 'Make a cool micro sci-fi story spanning a Millenia about a robot and its maker', zh: '创作一个微型科幻故事，关于机器人和它的创造者，跨越千年' },
  idea: { en: 'I just had a great idea! in style of a hand-drawn pencil sketch', zh: '我刚想到一个好主意！手绘铅笔素描风格' },
  stopMotion: { en: 'Tell a little story using the objects in the image, in style of stop-motion animation', zh: '用图片中的物体讲一个小故事，定格动画风格' },
  spin: { en: 'Spin the scene 360 degrees in 3D', zh: '360度3D旋转场景' },
  flower: { en: 'Flower up the scene', zh: '让场景开满鲜花' },
  onMyWay: { en: 'Tell them I\'m "On my way!", 80s video game style', zh: '告诉他们我\'在路上了！\'，80年代电子游戏风格' },
  ghibli: { en: 'I am the main character in the Ghibli manga', zh: '我是吉卜力漫画的主角' },
} as const;

export const GIF_PRESETS = {
  walk: { en: 'Walking: Natural walking cycle', zh: '行走动画：自然的步行循环' },
  run: { en: 'Running: Fast running motion', zh: '奔跑动画：快速奔跑动作' },
  idle: { en: 'Idle: Breathing and swaying stance', zh: '待机动画：呼吸摇摆的待机姿态' },
  attack: { en: 'Attack: Wind-up and strike action', zh: '攻击动画：蓄力攻击动作' },
  jump: { en: 'Jump: Full takeoff to landing', zh: '跳跃动画：起跳到着地的完整跳跃' },
  damage: { en: 'Damage: Hit reaction motion', zh: '受伤动画：受击反应动作' },
  magic: { en: 'Magic Cast: Spell casting action', zh: '魔法动画：魔法释放动作' },
  victory: { en: 'Victory: Celebration pose', zh: '胜利动画：欢庆胜利姿态' },
} as const;
