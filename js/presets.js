export const ENERGY_TYPES = [
  { id: 'food', label: '干饭', emoji: '🐟', orb: ['#ffb636', '#f47b1c'], base: ['#ffe852', '#f7b922', '#df8e0b'], bright: true, ink: '#14171c' },
  { id: 'swift', label: '疾风', emoji: '⚡', orb: ['#3fe0a8', '#15986d'], base: ['#4de896', '#21b66c', '#0e7844'], bright: true, ink: '#0d1912' },
  { id: 'brawl', label: '念斗', emoji: '🥊', orb: ['#a76bff', '#5b28c4'], base: ['#b573fb', '#7a33d8', '#4d1a99'], bright: false, ink: '#f2f5fb' },
  { id: 'charm', label: '魅惑', emoji: '✨', orb: ['#ff7ebb', '#d83b84'], base: ['#ff96c8', '#ec4796', '#b81d6d'], bright: true, ink: '#260818' },
  { id: 'dark', label: '夜行', emoji: '🌙', orb: ['#63519e', '#26184a'], base: ['#3b2561', '#22153c', '#120b22'], bright: false, ink: '#f2f5fb' },
  { id: 'normal', label: '百变', emoji: '🐾', orb: ['#e4e8f0', '#9ea9bd'], base: ['#f5f7fa', '#dbe0ea', '#b6bfd0'], bright: true, ink: '#14171c' }
];

export const CARD_LAYOUT_PRESETS = [
  { id: 'auto', name: '智能排版', desc: '按主体形态自动选版', icon: '🪄' },
  { id: 'halfBreakout', name: '半面破框 ex', desc: '主体跃出画框+流光跨界', icon: '💥' },
  { id: 'fullArt', name: '全幅满画', desc: '整卡满版背景+全息浮雕', icon: '🌌' },
  { id: 'classicFrame', name: '经典有框', desc: '元祖方框画窗+复古星箔', icon: '🖼' }
];

export const CARD_FRAME_SHAPES = [
  { id: 'auto', name: '智能画窗', desc: '按形态自动选框', icon: '✨' },
  { id: 'roundedRect', name: '经典方框', desc: '标准 TCG 圆角画窗', icon: '▭' },
  { id: 'arch', name: '拱门弧框', desc: '柔美穹顶半圆拱窗', icon: '⌒' },
  { id: 'ellipse', name: '椭圆徽章', desc: '复古肖像椭圆画框', icon: '◯' },
  { id: 'diagonal', name: '斜切动感', desc: '凌厉斜角战斗切窗', icon: '▱' },
  { id: 'wave', name: '波浪柔弧', desc: '底边波浪灵动曲线', icon: '〰' }
];

export const CARD_BREAKOUT_LEVELS = [
  { id: 'subtle', name: '小破窗', winX: 15, winY: 42, winW: 296, winH: 186, petScale: 1.08, popY: 8 },
  { id: 'normal', name: '标准大窗', winX: 13, winY: 41, winW: 300, winH: 204, petScale: 1.12, popY: 10 },
  { id: 'mega', name: '巨幅破窗', winX: 11, winY: 40, winW: 304, winH: 222, petScale: 1.14, popY: 12 }
];

export const CARD_PANEL_STYLES = [
  { id: 'auto', name: '智能适配', desc: '随版式与明暗自动选', icon: '✨' },
  { id: 'glassDark', name: '暗夜磨砂', desc: '深邃毛玻璃+亮白锐字', icon: '🖤' },
  { id: 'glassLight', name: '奶油柔光', desc: '通透浅色玻璃+深墨字', icon: '🤍' },
  { id: 'tcgClassic', name: '元祖金属', desc: '经典宝可梦银灰档案条', icon: '🪙' },
  { id: 'neonCyber', name: '霓虹光边', desc: '深蓝赛博+青粉霓虹框', icon: '💠' },
  { id: 'goldRoyal', name: '黑金典藏', desc: '黑丝绒底+鎏金双线框', icon: '👑' },
  { id: 'minimalClear', name: '极简透明', desc: '去底框·最大露图露宠', icon: '🫧' }
];

export const BORDER_PRESETS = [
  { id: 'auto', name: '智能随性', desc: '跟随属性自动匹配', grad: ['#ffe97a', '#d7a832'], rim: '#e4bd46' },
  { id: 'classicGold', name: '经典流金', desc: 'TCG 元祖暖金雕边', grad: ['#fff085', '#e4b228', '#c68d16'], rim: '#e7b93a' },
  { id: 'platinumEx', name: '银白钻铬', desc: '高罕镀铬金属白金', grad: ['#ffffff', '#bfc7d5', '#8b95a8'], rim: '#d8dee8' },
  { id: 'glitterSilver', name: '碎钻星银', desc: '30周年满天星碎闪银边', grad: ['#f6f9ff', '#cdd6e6', '#9aa6bc', '#eef3fc'], rim: '#dde6f5', glitter: 'silver' },
  { id: 'retroGoldGlitter', name: '复古鎏金闪', desc: '元祖金箔碎钻星芒边', grad: ['#fff4a8', '#f0be38', '#c98d14', '#ffe778'], rim: '#f0c446', glitter: 'gold', innerGold: true },
  { id: 'auraRibbonBorder', name: '波导极光边', desc: '超级进化红青金流光边', grad: ['#e2ebf8', '#9eb4d4', '#dce6f6'], rim: '#b4c9e8', auraRibbon: true },
  { id: 'blackObsidian', name: '黑金曜石', desc: '暗黑奢华双金细线', grad: ['#2d313d', '#151820', '#0a0c11'], rim: '#242732', innerGold: true },
  { id: 'roseGold', name: '玫瑰樱金', desc: '柔和金属暖粉铜边', grad: ['#ffd2c9', '#d7847d', '#a95854'], rim: '#e49891' },
  { id: 'prismaticRainbow', name: '幻彩极光', desc: '七彩 HR 折射棱框', grad: ['#5be9ff', '#f76de0', '#ffe455', '#4df0a4'], rim: '#8cd3ff' },
  { id: 'bronzeVintage', name: '复古青铜', desc: '古董铜鎏立体压边', grad: ['#cc955c', '#7a4f28', '#523117'], rim: '#a8703b', innerGold: true }
];

export const BACKGROUND_PRESETS = [
  { id: 'auto', name: '智能随宠', desc: '按姿态气质自动贴合', colors: ['#187be0', '#f7b922', '#ff7ebb'], glyph: '✨', bright: true, mood: 'auto' },
  // 战斗/爆发 (battle & energetic)
  { id: 'neonCityBolt', name: '霓虹雷都', desc: '赛博紫夜都市+裂空雷电', colors: ['#191042', '#4c1d95', '#ffcf33'], glyph: '⚡', bright: false, mood: 'battle' },
  { id: 'abyssalOcean', name: '怒涛霸主', desc: '深海赤蓝冲击+狂涌气泡', colors: ['#072a45', '#0e7490', '#e11d48'], glyph: '🦈', bright: false, mood: 'battle' },
  { id: 'flameCanyon', name: '炎狱熔岩', desc: '赤红火星炽烈战斗舞台', colors: ['#3b080d', '#cf2b15', '#ffab28'], glyph: '🔥', bright: false, mood: 'battle' },
  // 活泼庆典 (energetic)
  { id: 'festivalConfetti', name: '庆典晴空', desc: '碧空日光爆发+缤纷彩纸', colors: ['#1e90ff', '#56ccf2', '#ffe066'], glyph: '🎉', bright: true, mood: 'energetic' },
  { id: 'retroGalaxyFoil', name: '复古星海', desc: '元祖宇宙碎闪+彩虹星尘', colors: ['#3b1b6b', '#d946ef', '#facc15'], glyph: '🌠', bright: false, mood: 'energetic' },
  { id: 'solarCelebration', name: '炽阳流金', desc: '盛典琥珀日光跃动射线', colors: ['#ff6a00', '#ffa726', '#fff29e'], glyph: '🌤', bright: true, mood: 'energetic' },
  { id: 'waveRiderCyan', name: '碧浪疾风', desc: '晴空波导疾速青蓝浪涌', colors: ['#0268d6', '#16b8f3', '#b8f4ff'], glyph: '🌊', bright: true, mood: 'energetic' },
  { id: 'emeraldGale', name: '翡翠风暴', desc: '疾风翠刃狂涌绿宝石旋涡', colors: ['#042f2a', '#09a87a', '#8affc1'], glyph: '🌪', bright: false, mood: 'energetic' },
  { id: 'sunburstArena', name: '烈日光环', desc: '金橙放射斗技光芒', colors: ['#1674e0', '#ffc42b', '#fff494'], glyph: '☀', bright: true, mood: 'energetic' },
  { id: 'rainbowPrismHolo', name: '彩虹流璃', desc: '七彩炫光菱晶折射星雨', colors: ['#ff6ec7', '#ffd644', '#49e5ff'], glyph: '🌈', bright: true, mood: 'energetic' },
  // 文静优雅 (serene)
  { id: 'sunlitMeadow', name: '暖阳森野', desc: '林间斑驳日光+清新草木', colors: ['#2d6a4f', '#74c69d', '#fefae0'], glyph: '🌳', bright: true, mood: 'serene' },
  { id: 'silkChampagne', name: '丝绸暖昼', desc: '柔缎暖金流水涟漪氛围', colors: ['#fff5d9', '#f2cf88', '#d39a48'], glyph: '🪷', bright: true, mood: 'serene' },
  { id: 'sakuraPastel', name: '春樱粉梦', desc: '奶油粉黛落樱氛围', colors: ['#ffd5e6', '#fa93bf', '#db6ebb'], glyph: '🌸', bright: true, mood: 'serene' },
  { id: 'azurePaperGlow', name: '青金琉璃', desc: '皇家钴蓝金沙诗意典雅', colors: ['#0f2d70', '#1f57c3', '#80b5ff'], glyph: '💠', bright: false, mood: 'serene' },
  { id: 'frozenCrystal', name: '冰晶雪域', desc: '凛冬棱冰折射寒光', colors: ['#1d59ad', '#54d0f5', '#ddf8ff'], glyph: '❄', bright: true, mood: 'serene' },
  { id: 'emeraldForest', name: '翠林秘境', desc: '晨雾竹影草木光晕', colors: ['#0d4239', '#11ac7b', '#a8f282'], glyph: '🌿', bright: true, mood: 'serene' },
  // 高冷酷飒 (mystic)
  { id: 'cyberNeonViolet', name: '电光幻紫', desc: '霓虹紫品夜幕棱镜星流', colors: ['#15082e', '#6f22d2', '#ff47b8'], glyph: '⚡', bright: false, mood: 'mystic' },
  { id: 'abyssStarlight', name: '深渊星眸', desc: '午夜幽蓝双星轨道凝视', colors: ['#050a1f', '#143266', '#46d8ff'], glyph: '👁', bright: false, mood: 'mystic' },
  { id: 'cosmosNebula', name: '星云深空', desc: '银河紫蓝轨道星幕', colors: ['#120b3d', '#5c24c2', '#2dc6f5'], glyph: '🪐', bright: false, mood: 'mystic' },
  { id: 'obsidianStudio', name: '极简暗棚', desc: '轻烟雾霭聚光突出毛色', colors: ['#12141a', '#242936', '#101218'], glyph: '◐', bright: false, mood: 'mystic' }
];

export const PET_MOOD_PRESETS = [
  { id: 'auto', label: '智能识别', emoji: '✨', badge: '姿态+形态自动分析' },
  { id: 'battle', label: '战斗霸气', emoji: '🔥', badge: '爪击光弧+眼芒特效' },
  { id: 'energetic', label: '活泼好动', emoji: '⚡', badge: '适配炫彩动感场景' },
  { id: 'serene', label: '文静优雅', emoji: '🌸', badge: '适配柔光丝绸雅景' },
  { id: 'mystic', label: '高冷酷飒', emoji: '🌙', badge: '适配深邃霓虹夜幕' }
];

export const FX_PRESETS = [
  { id: 'auto', name: '智能融宠', desc: '按姿态自动配爪击/眼芒/流光', icon: '🪄' },
  { id: 'clawSlash', name: '利爪斩击', desc: '爪部能量弧光+瞳孔战意眼芒', icon: '⚔️' },
  { id: 'flameClaws', name: '烈焰爆裂', desc: '炙热火翼焰爪+火星飞溅', icon: '🔥' },
  { id: 'auraRibbons', name: '波导缠绕', desc: '前后3D穿插极光能量丝带', icon: '🎀' },
  { id: 'partyConfetti', name: '庆典彩纸', desc: '飘落彩带+电光腮红星芒', icon: '🎊' },
  { id: 'eyeGlintAura', name: '霸气眼芒', desc: '眼神十字星爆+压迫速度线', icon: '👁️' },
  { id: 'retroStarburst', name: '复古星爆', desc: '全卡放射金芒+微距碎钻箔', icon: '🌟' },
  { id: 'lightningSurge', name: '狂暴雷电', desc: '金色高频闪电脉冲', icon: '⚡' },
  { id: 'psychicOrbit', name: '念力星轨', desc: '霓虹双环飘带光束', icon: '🪩' },
  { id: 'speedBlades', name: '疾风斩刃', desc: '青绿切风弧形刃芒', icon: '🌀' },
  { id: 'rainbowSparkles', name: '彩虹四芒', desc: '琉璃碎钻十字星雨', icon: '✦' },
  { id: 'crackedIce', name: '碎冰晶箔', desc: '多面菱形碎片折射', icon: '💎' },
  { id: 'cosmosSwirl', name: '银河涡箔', desc: '同心星环涡旋闪箔', icon: '🌌' },
  { id: 'none', name: '纯净无遮', desc: '只留主子与底层光泽', icon: '◎' }
];

export const PERSONALITY_TYPES = [
  {
    id: 'clingy',
    name: '亲人黏人型',
    icon: 'heartPaw',
    symbol: '💗',
    colors: ['#ff7aa2', '#e11d64'],
    desc: '喜欢陪伴在人身边，爱撒娇、求抚摸，最享受与你共享空间。',
    defaultTitle: '干饭粘人精'
  },
  {
    id: 'curious',
    name: '好奇探索型',
    icon: 'magnifierStar',
    symbol: '🔍',
    colors: ['#38bdf8', '#0284c7'],
    desc: '精力旺盛，喜欢巡视角落、研究新事物，聪明且容易感到无聊。',
    defaultTitle: '脑洞永动机'
  },
  {
    id: 'hunter',
    name: '狩猎活跃型',
    icon: 'boltPaw',
    symbol: '⚡',
    colors: ['#34d399', '#059669'],
    desc: '狩猎本能强，对逗猫棒等移动玩具反应热烈，热爱追逐玩耍。',
    defaultTitle: '凌晨跑酷王'
  },
  {
    id: 'aloof',
    name: '高冷独立型',
    icon: 'crescentEye',
    symbol: '🌙',
    colors: ['#a78bfa', '#6d28d9'],
    desc: '领地与边界感强，偏爱独处与安静空间，保持优雅的贵族距离。',
    defaultTitle: '高冷贵族派'
  },
  {
    id: 'timid',
    name: '胆小敏感型',
    icon: 'umbrellaShield',
    symbol: '☂️',
    colors: ['#818cf8', '#4f46e5'],
    desc: '面对陌生人或突然声响容易躲藏紧张，需要温柔耐心的安抚。',
    defaultTitle: '软萌小团子'
  },
  {
    id: 'social',
    name: '同伴社交型',
    icon: 'doublePaw',
    symbol: '🤝',
    colors: ['#fbbf24', '#d97706'],
    desc: '容易与其他毛孩子相处，在多宠家庭中从容自在，自带好人缘。',
    defaultTitle: '机灵小话痨'
  },
  {
    id: 'tsundere',
    name: '傲娇霸王型',
    icon: 'flameCrown',
    symbol: '👑',
    colors: ['#fb7185', '#dc2626'],
    desc: '领地意识强、自带小辣椒脾气，不熟别乱摸，只对信任的人卸防。',
    defaultTitle: '赤胆护院'
  },
  {
    id: 'grooming',
    name: '精致臭美型',
    icon: 'sparkleGem',
    symbol: '💎',
    colors: ['#f472b6', '#c026d3'],
    desc: '极度注重仪表与洁净，随时随地精心舔毛理妆，自带偶像包袱。',
    defaultTitle: '聚宝进祥'
  },
  {
    id: 'messy',
    name: '随性小邋遢',
    icon: 'whirlPaw',
    symbol: '🌀',
    colors: ['#f59e0b', '#b45309'],
    desc: '天性自由不羁、不拘小节，日常全凭心情，偶尔留点调皮小惊喜。',
    defaultTitle: '大橘为重'
  }
];

export const PERSONALITY_TYPE_NAMES = new Set(PERSONALITY_TYPES.map((p) => p.name));

export function getPersonalityConfig(typeId) {
  return PERSONALITY_TYPES.find((p) => p.id === typeId) || PERSONALITY_TYPES[0];
}

export function damageToIconRating(damage) {
  const d = Number(damage || 0);
  if (d <= 50) return 1;
  if (d <= 90) return 2;
  if (d <= 130) return 3;
  if (d <= 170) return 4;
  return 5;
}

export function inferPersonalityTypeId(card = {}) {
  const explicit = String(card.personalityType || '').trim();
  if (PERSONALITY_TYPES.some((p) => p.id === explicit)) return explicit;
  const byName = PERSONALITY_TYPES.find((p) => p.name === explicit);
  if (byName) return byName.id;

  const hay = [
    card.abilityName,
    card.personalityTag,
    card.petTitle,
    card.abilityDesc,
    card.flavorText,
    card.stage
  ].filter(Boolean).join(' ');

  if (/邋遢|埋砂|拆家|调皮|泥点|破坏|拨下桌|不拘小节/.test(hay)) return 'messy';
  if (/臭美|舔毛|洁癖|梳毛|丝绒|颜值|镜子|仙气|偶像/.test(hay)) return 'grooming';
  if (/胆小|懦弱|躲藏|紧张|怂|怕生|小心翼翼/.test(hay)) return 'timid';
  if (/敌视|霸王|护院|小辣椒|霸主|暴走|战神|猛|警觉|酷行/.test(hay)) return 'tsundere';
  if (/高冷|独立|傲娇|贵族|墨镜|教父|暗夜|独行|沉稳/.test(hay)) return 'aloof';
  if (/社交|同伴|社牛|外交|微笑|迎宾|好人缘|多猫|多宠|话痨/.test(hay)) return 'social';
  if (/狩猎|活跃|跑酷|飞盘|追|扑|闪电|冲刺|疾风|抓/.test(hay)) return 'hunter';
  if (/好奇|探索|纸箱|情报|探测|脑洞|永动机|键盘|巡视|歪头/.test(hay)) return 'curious';
  if (/亲人|黏人|粘人|撒娇|贴贴|呼噜|踩奶|暖炉|干饭|软萌|温柔|甜/.test(hay)) return 'clingy';

  const byEnergy = {
    food: 'clingy',
    swift: 'hunter',
    brawl: 'tsundere',
    charm: 'grooming',
    dark: 'aloof',
    normal: 'curious'
  };
  return byEnergy[card.energyType] || 'clingy';
}

export function resolvePersonalityConfig(card = {}) {
  return getPersonalityConfig(inferPersonalityTypeId(card));
}

const GENERIC_STAGES = new Set(['基础', '基礎', '基础形态', '基础宝可猫', '一阶', '进阶一阶', '猫咪 EX']);

export function resolvePetTitle(card = {}) {
  const direct = String(card.petTitle || '').trim();
  if (direct && !PERSONALITY_TYPE_NAMES.has(direct)) return direct;
  const tag = String(card.personalityTag || '').trim();
  if (tag && !PERSONALITY_TYPE_NAMES.has(tag)) return tag;
  const ab = String(card.abilityName || '').trim();
  if (ab && !PERSONALITY_TYPE_NAMES.has(ab)) return ab;
  const st = String(card.stage || '').trim();
  if (st && !GENERIC_STAGES.has(st) && !PERSONALITY_TYPE_NAMES.has(st)) return st;
  return resolvePersonalityConfig(card).defaultTitle;
}

export function migrateCardToV3(card) {
  if (!card || typeof card !== 'object') return card;
  const pCfg = resolvePersonalityConfig(card);
  const petTitle = resolvePetTitle(card);
  return {
    ...card,
    schemaVersion: 3,
    personalityType: pCfg.id,
    petTitle,
    stage: petTitle,
    personalityTag: petTitle,
    abilityName: pCfg.name,
    abilityDesc: pCfg.desc
  };
}

export const BADGE_PRESETS = [
  { id: 'auto', name: '性格章', symbol: '★' },
  { id: 'heartPaw', name: '黏人爪', symbol: '💗' },
  { id: 'magnifierStar', name: '探索镜', symbol: '🔍' },
  { id: 'boltPaw', name: '狩猎闪', symbol: '⚡' },
  { id: 'crescentEye', name: '高冷月', symbol: '🌙' },
  { id: 'umbrellaShield', name: '守护伞', symbol: '☂️' },
  { id: 'doublePaw', name: '社交爪', symbol: '🤝' },
  { id: 'flameCrown', name: '霸王冠', symbol: '👑' },
  { id: 'sparkleGem', name: '臭美钻', symbol: '💎' },
  { id: 'whirlPaw', name: '随性风', symbol: '🌀' }
];

export function resolveAdaptiveFX(card) {
  const ox = Number(card.subjectOffsetX || 0);
  const oy = Number(card.subjectOffsetY || 0);
  const sc = Number(card.subjectScale || 1);

  if (sc >= 1.24) {
    return { zone: 'closeupBurst', title: '四角全景星爆', hint: '特写放大构图 · 特效自动外扩至四角避让脸部' };
  }
  if (ox <= -0.09) {
    return { zone: 'rightSurge', title: '右翼超频破空', hint: '主子偏左占位 · 右侧自动补强高能流光' };
  }
  if (ox >= 0.09) {
    return { zone: 'leftSurge', title: '左翼狂涌电光', hint: '主子偏右占位 · 左侧自动展开平衡能量弧光' };
  }
  if (oy <= -0.09) {
    return { zone: 'groundWave', title: '贴地聚能基座', hint: '主子高位靠顶 · 特效下沉底部托起整体重心' };
  }
  if (oy >= 0.09) {
    return { zone: 'orbitCrown', title: '头顶星环光冠', hint: '主子低位留白 · 顶部自动亮起炫彩星轨光环' };
  }
  return { zone: 'centerApex', title: '黄金居中星阵', hint: '标准黄金比例 · 全卡立体光学折射已启用' };
}

export const PERSONALITY_ABILITY_POOL = [
  { name: '干饭雷达满格', desc: '只要听见开罐头或拆零食袋的响动，0.3 秒内必定闪现到脚边。', species: 'all' },
  { name: '午后踩奶大师', desc: '在柔软毛毯上自带节拍器，踩奶力度温柔均匀、治愈力满分。', species: 'cat' },
  { name: '凌晨三点跑酷王', desc: '夜深人静时瞬间开启涡轮增压，在客厅与窗台之间飞檐走壁。', species: 'cat' },
  { name: '纸箱战略家', desc: '无论快递盒多小都要先钻进去占领高地，露出一双警觉大眼睛。', species: 'cat' },
  { name: '高冷反差萌', desc: '表面维持端庄贵族距离，关灯后却悄悄贴在枕头边打起小呼噜。', species: 'all' },
  { name: '呼噜低音炮', desc: '轻轻一摸下巴就会启动 40Hz 治愈系低频马达，令人瞬间放松。', species: 'cat' },
  { name: '窗台情报局长', desc: '每天准点巡视楼下飞鸟与路人动向，掌握整条街区的最新情报。', species: 'all' },
  { name: '贴腿粘人精', desc: '自带磁吸属性，走到哪儿跟到哪儿，绝不放过任何一次贴贴机会。', species: 'all' },
  { name: '键盘占领者', desc: '精准识别主人正在忙着加班，第一时间大字摊开霸占整个键盘。', species: 'cat' },
  { name: '日光浴充电宝', desc: '哪里有阳光就挪到哪里摊成一块暖呼呼毛绒大饼，充电效率拉满。', species: 'all' },
  { name: '暗夜巡逻侠', desc: '眼神锐利步伐轻盈，夜里独自巡查家里每一个角落守护和平。', species: 'cat' },
  { name: '软肚皮陷阱', desc: '主动翻开毛茸茸小肚皮诱敌深入，摸满三秒随机触发温柔抱手手。', species: 'all' },
  { name: '歪头杀狙击手', desc: '听见好奇的声音立刻把小脑袋歪成 30 度，精准击中人类心巴。', species: 'all' },
  { name: '毛绒减压团', desc: '圆润饱满宛如刚出炉的舒芙蕾，看一眼就能清空一整天的疲惫。', species: 'all' },
  { name: '傲娇贵族派', desc: '绝不主动承认想被抱，但会悄悄把尾巴尖搭在你的手背上暗示。', species: 'cat' },
  { name: '玄关迎宾官', desc: '听见电梯门响就提前端坐在门垫上，摇尾或蹭腿迎接主人回家。', species: 'all' },
  { name: '被窝暖炉精', desc: '降温天自动解锁恒温暖手宝形态，钻进被窝贴着脚边呼呼大睡。', species: 'all' },
  { name: '零食听觉专家', desc: '哪怕在卧室深睡，也能穿透三道门精准识别撕开冻干袋的频率。', species: 'all' },
  { name: '拆箱质检员', desc: '家里所有新到的快递与购物袋，必须先经过本尊闻香和试躺验收。', species: 'all' },
  { name: '社牛外交官', desc: '见到客人丝毫不怯场，主动上前闻一闻并送上热情的蹭蹭见面礼。', species: 'all' },
  { name: '发呆哲学家', desc: '常常对着墙角光斑陷入长达十分钟的沉思，仿佛看透了宇宙奥秘。', species: 'all' },
  { name: '温柔跟脚保镖', desc: '上厕所和倒水都要寸步不离守在门外，主打一个全方位贴身护卫。', species: 'all' },
  { name: '草坪闪电侠', desc: '一踏上草地立刻解锁百米冲刺模式，风驰电掣连影子都追不上。', species: 'dog' },
  { name: '飞盘拦截大师', desc: '眼光极准弹跳惊人，半空中一个转身就能稳稳叼住飞来的玩具。', species: 'dog' },
  { name: '微笑治愈师', desc: '嘴角永远挂着阳光灿烂的弧度，自带让路人频频回头的好人缘。', species: 'dog' },
  { name: '摇尾永动机', desc: '只要眼神对上，小尾巴就会立刻变成高速螺旋桨拍出开心节拍。', species: 'dog' },
  { name: '短腿冲锋手', desc: '底盘虽低但气场两米八，迈着小碎步冲过来自带喜剧与可爱特效。', species: 'dog' },
  { name: '沉稳学霸派', desc: '坐下握手一学就会，安静端坐时散发着令人放心的乖巧气质。', species: 'all' },
  { name: '猫爬架霸主', desc: '牢牢占据房间最高制高点，居高临下俯瞰全屋尽显王者风范。', species: 'cat' },
  { name: '好奇探测仪', desc: '对一切会晃动、会发光的新鲜玩意充满探索欲，伸出小爪先拍两下。', species: 'all' }
];

export const HOBBY_ATTACK_POOL = [
  { hobby: '晒太阳踩奶', attack: '暖阳踩奶连击', dmg: 150, species: 'cat' },
  { hobby: '钻快递纸箱', attack: '纸箱伏击突袭', dmg: 160, species: 'cat' },
  { hobby: '追逗猫棒飞跃', attack: '凌空连环猫猫拳', dmg: 180, species: 'cat' },
  { hobby: '趴键盘监工', attack: '精准敲出乱码', dmg: 140, species: 'cat' },
  { hobby: '揣手手发呆', attack: '端庄揣手凝视', dmg: 130, species: 'cat' },
  { hobby: '翻肚皮求摸', attack: '软绵肚皮诱惑', dmg: 160, species: 'all' },
  { hobby: '窗台看飞鸟', attack: '哒哒哒学鸟叫', dmg: 140, species: 'cat' },
  { hobby: '半夜客厅飙车', attack: '凌晨三点涡轮漂移', dmg: 190, species: 'cat' },
  { hobby: '守门等主人', attack: '玄关飞扑抱腿', dmg: 170, species: 'all' },
  { hobby: '偷喝杯中水', attack: '悄咪咪沾爪偷饮', dmg: 130, species: 'cat' },
  { hobby: '躲被窝打呼噜', attack: '呼噜共振催眠', dmg: 150, species: 'cat' },
  { hobby: '追激光小红点', attack: '光速红点扑杀', dmg: 180, species: 'cat' },
  { hobby: '叼玩具球贴贴', attack: '满怀热情叼球杀', dmg: 160, species: 'dog' },
  { hobby: '公园撒欢奔跑', attack: '草坪旋风冲刺', dmg: 190, species: 'dog' },
  { hobby: '极速叼飞盘', attack: '凌空稳接飞盘斩', dmg: 200, species: 'dog' },
  { hobby: '歪头讨零食', attack: '无敌歪头零食波', dmg: 150, species: 'all' },
  { hobby: '蹭裤脚撒娇', attack: '绕圈贴贴暴击', dmg: 160, species: 'all' },
  { hobby: '沙发靠背打盹', attack: '云端蓬松伸懒腰', dmg: 140, species: 'all' },
  { hobby: '抓猫抓板磨爪', attack: '疾风利爪三连斩', dmg: 180, species: 'cat' },
  { hobby: '听罐头声冲刺', attack: '干饭闪现冲击', dmg: 190, species: 'all' },
  { hobby: '梳毛后美美入睡', attack: '丝绒毛发光环', dmg: 150, species: 'all' },
  { hobby: '阳台晒午阳', attack: '琥珀日光蓄能', dmg: 160, species: 'all' },
  { hobby: '把小物件拨下桌', attack: '重力测试轻推', dmg: 170, species: 'cat' },
  { hobby: '跟着拖鞋巡逻', attack: '贴地潜行奇袭', dmg: 150, species: 'all' },
  { hobby: '抱毛绒玩具踢踢', attack: '兔蹬连环无影脚', dmg: 180, species: 'cat' },
  { hobby: '草地打滚晒背', attack: '翻滚泥点旋风', dmg: 170, species: 'dog' },
  { hobby: '对着镜子端详', attack: '颜值自信闪耀', dmg: 160, species: 'all' },
  { hobby: '趴脚背取暖', attack: '恒温毛绒压制', dmg: 150, species: 'all' },
  { hobby: '钻购物袋探险', attack: '袋中突刺惊吓', dmg: 160, species: 'cat' },
  { hobby: '摇尾巴转圈圈', attack: '快乐螺旋桨风暴', dmg: 170, species: 'dog' }
];

export const FLAVOR_QUOTE_POOL = [
  '珍藏级全息萌宠闪卡 · 专属日常印记。',
  '一旦对上眼神，就再也移不开目光的街区人气王。',
  '把平凡日子变成毛茸茸童话的独家小太阳。',
  '自带满格治愈光环，摸一下电量瞬间回满。',
  '每根胡须和毛尖都在阳光下闪耀着可爱光芒。',
  '表面端庄淡定，内心早已锁定了下一顿小鱼干。',
  '用一万次贴贴与呼噜，签下永不过期的陪伴契约。',
  '天生上镜的闪卡主角，随手一拍都是高罕画报。',
  '脚步轻盈、气场十足，是家里当之无愧的小霸王。',
  '把慵懒和元气拿捏得恰到好处的软萌收藏家。',
  '不管今天有多忙，回家看见它就会忍不住笑出来。',
  '毛色如画、眼神清澈，被镜头定格的限定级萌主。'
];

let _recentAbilityNames = [];
let _recentHobbyNames = [];

export function pickRandomPetTraits({ species = 'cat', excludeAbility = '', excludeHobby = '' } = {}) {
  const sp = species === 'dog' ? 'dog' : (species === 'cat' ? 'cat' : 'all');
  const abPool = PERSONALITY_ABILITY_POOL.filter((item) => item.species === 'all' || item.species === sp);
  const hbPool = HOBBY_ATTACK_POOL.filter((item) => item.species === 'all' || item.species === sp);

  const pickAvoid = (pool, recentArr, excludeKey, keyField) => {
    const filtered = pool.filter((it) => it[keyField] !== excludeKey && !recentArr.includes(it[keyField]));
    const src = filtered.length > 0 ? filtered : pool.filter((it) => it[keyField] !== excludeKey);
    const list = src.length > 0 ? src : pool;
    const chosen = list[Math.floor(Math.random() * list.length)];
    recentArr.push(chosen[keyField]);
    if (recentArr.length > 10) recentArr.shift();
    return chosen;
  };

  const ab = pickAvoid(abPool, _recentAbilityNames, excludeAbility, 'name');
  const hb = pickAvoid(hbPool, _recentHobbyNames, excludeHobby, 'hobby');
  const flavor = FLAVOR_QUOTE_POOL[Math.floor(Math.random() * FLAVOR_QUOTE_POOL.length)];
  const pCfg = PERSONALITY_TYPES[Math.floor(Math.random() * PERSONALITY_TYPES.length)];
  return {
    personalityType: pCfg.id,
    petTitle: ab.name,
    stage: ab.name,
    personalityTag: ab.name,
    abilityName: pCfg.name,
    abilityDesc: pCfg.desc,
    hobbyTag: hb.hobby,
    attackName: hb.attack,
    attackDamage: hb.dmg,
    flavorText: flavor
  };
}

export const PERSONALITY_CHIPS = [
  '大橘为重',
  '赤胆护院',
  '机灵小话痨',
  '干饭粘人精',
  '聚宝进祥',
  '脑洞永动机',
  '初生小软萌',
  '呼噜低音炮',
  '纸箱战略家',
  '窗台情报员'
];

export const HOBBY_CHIPS = [
  '晒太阳踩奶',
  '钻快递纸箱',
  '追逗猫棒飞跃',
  '翻肚皮求摸',
  '守门等主人',
  '极速叼飞盘',
  '趴键盘监工',
  '半夜客厅飙车',
  '歪头讨零食',
  '阳台晒午阳'
];

export const BREED_QUICK_PICKS = [
  { label: '边境牧羊犬', species: 'dog', coat: '黑白玄冠', energy: 'swift', hobby: '极速叼飞盘', personality: '眼神控场大师' },
  { label: '威尔士柯基犬', species: 'dog', coat: '金鞍伏地', energy: 'food', hobby: '蜜桃电臀跑', personality: '短腿小太阳' },
  { label: '金毛寻回犬', species: 'dog', coat: '流金碎玉', energy: 'food', hobby: '叼飞盘贴贴', personality: '暖心大暖男' },
  { label: '日本柴犬', species: 'dog', coat: '赤柴红云', energy: 'food', hobby: '傲娇歪头杀', personality: '表情包大师' },
  { label: '哈士奇(雪橇犬)', species: 'dog', coat: '黑白三把火', energy: 'swift', hobby: '雪地撒欢跑', personality: '脑洞永动机' },
  { label: '萨摩耶犬', species: 'dog', coat: '雪域白仙', energy: 'charm', hobby: '微笑大抱抱', personality: '治愈微笑团' },
  { label: '中华橘猫', species: 'cat', coat: '金被银床', energy: 'food', hobby: '翻肚皮晒太阳', personality: '干饭粘人精' },
  { label: '中华狸花猫', species: 'cat', coat: '铁尺鱼骨', energy: 'swift', hobby: '追逗猫棒飞跃', personality: '警觉酷行者' },
  { label: '奶牛猫', species: 'cat', coat: '乌云盖雪', energy: 'brawl', hobby: '客厅跑酷巡游', personality: '脑洞永动机' },
  { label: '布偶猫', species: 'cat', coat: '海豹双色开脸', energy: 'charm', hobby: '贴腿软呼噜', personality: '仙气柔骨团' },
  { label: '英短蓝猫', species: 'cat', coat: '雾霾丝绒蓝', energy: 'normal', hobby: '揣手晒午阳', personality: '敦厚绅士派' },
  { label: '三花猫', species: 'cat', coat: '三花锦绣', energy: 'charm', hobby: '暖被窝打盹', personality: '福气小甜饼' }
];

export const SAMPLE_CARDS = [
  {
    id: 'sample-orange-ex',
    serialNumber: '001/165 ★',
    stage: '猫中霸王',
    name: '大橘',
    customNickname: '',
    suffix: 'ex',
    hp: 280,
    energyType: 'food',
    breedName: '中华橘猫',
    coatPattern: '金被银床',
    personalityTag: '干饭粘人精',
    hobbyTag: '晒太阳踩奶',
    abilityName: '干饭粘人精',
    abilityDesc: '只要听见开罐头声就立刻闪现贴腿，最爱把肚皮摊在太阳下。',
    attackName: '圆肚皮晒太阳',
    attackDamage: 180,
    flavorText: '常年盘踞地下车库 5 号柱旁，拥有把整只猫摊成暖呼呼大饼的绝技。',
    locationName: '抓宠大作战 示范馆',
    cutoutSrc: 'assets/cat-orange.png',
    borderStyle: 'blackObsidian',
    backgroundStyle: 'solarCelebration',
    petMood: 'energetic',
    fxPreset: 'crackedIce',
    badgeIcon: 'crown',
    foilIntensity: 1.15,
    subjectOffsetX: 0,
    subjectOffsetY: 0,
    subjectScale: 1.0,
    tnrClipped: true,
    showBackQRCode: true,
    cardBackStyle: 'fullArtPet',
    cardBackOrientation: 'auto',
    createdAt: 1764100000000
  },
  {
    id: 'sample-lihua-ex',
    serialNumber: '024/165 ★',
    stage: '疾风侠客',
    name: '中华狸花',
    customNickname: '',
    suffix: 'ex',
    hp: 240,
    energyType: 'swift',
    breedName: '中华狸花猫',
    coatPattern: '铁尺鱼骨',
    personalityTag: '警觉酷行者',
    hobbyTag: '追逗猫棒',
    abilityName: '警觉酷行者',
    abilityDesc: '独立聪明又极有分寸感，习惯站在猫爬架最高层暗中观察。',
    attackName: '草丛飞扑抓球',
    attackDamage: 160,
    flavorText: '眼神锐利、花纹清晰，被国际爱猫界认证的东方自然猫王。',
    locationName: '抓宠大作战 示范馆',
    cutoutSrc: 'assets/cat-lihua.png',
    borderStyle: 'platinumEx',
    backgroundStyle: 'emeraldGale',
    petMood: 'energetic',
    fxPreset: 'speedBlades',
    badgeIcon: 'bolt',
    foilIntensity: 1.05,
    subjectOffsetX: 0,
    subjectOffsetY: 0,
    subjectScale: 1.0,
    tnrClipped: true,
    showBackQRCode: true,
    cardBackStyle: 'fullArtPet',
    cardBackOrientation: 'auto',
    createdAt: 1764090000000
  },
  {
    id: 'sample-cow-ex',
    serialNumber: '068/165 ★',
    stage: '霓虹超梦',
    name: '奶牛猫',
    customNickname: '',
    suffix: 'ex',
    hp: 220,
    energyType: 'brawl',
    breedName: '奶牛猫',
    coatPattern: '乌云盖雪',
    personalityTag: '脑洞永动机',
    hobbyTag: '客厅夜间跑酷',
    abilityName: '脑洞永动机',
    abilityDesc: '精力充沛满脑奇思妙想，每天凌晨三点准时巡游全屋。',
    attackName: '垂直墙头跑酷',
    attackDamage: 150,
    flavorText: '背黑如墨、四蹄踏雪，专注在窗台与纸箱间表演搞笑特技。',
    locationName: '抓宠大作战 示范馆',
    cutoutSrc: 'assets/cat-cow.png',
    borderStyle: 'prismaticRainbow',
    backgroundStyle: 'cyberNeonViolet',
    petMood: 'mystic',
    fxPreset: 'psychicOrbit',
    badgeIcon: 'moon',
    foilIntensity: 1.2,
    subjectOffsetX: 0,
    subjectOffsetY: 0,
    subjectScale: 1.0,
    tnrClipped: false,
    showBackQRCode: true,
    cardBackStyle: 'fullArtPet',
    cardBackOrientation: 'auto',
    createdAt: 1764080000000
  },
  {
    id: 'sample-shades-vstar',
    serialNumber: '099/165 ★',
    stage: '复古教父',
    name: '墨镜蓝虎斑',
    customNickname: '',
    suffix: 'VSTAR',
    hp: 290,
    energyType: 'dark',
    breedName: '苏格兰折耳',
    coatPattern: '烟灰琥珀',
    personalityTag: '高冷傲娇派',
    hobbyTag: '揣手晒午阳',
    abilityName: '高冷傲娇派',
    abilityDesc: '无论旁边有多少罐头晃过，始终墨镜一戴保持贵族淡定。',
    attackName: '琥珀墨镜歪头',
    attackDamage: 210,
    flavorText: '戴上复古圆框琥珀墨镜之后，连胡须都透着慵懒贵族气场。',
    locationName: '抓宠大作战 示范馆',
    cutoutSrc: 'assets/cat-shades.png',
    borderStyle: 'classicGold',
    backgroundStyle: 'abyssStarlight',
    petMood: 'mystic',
    fxPreset: 'cosmosSwirl',
    badgeIcon: 'diamond',
    foilIntensity: 1.25,
    subjectOffsetX: 0,
    subjectOffsetY: 0,
    subjectScale: 1.0,
    tnrClipped: false,
    showBackQRCode: true,
    cardBackStyle: 'fullArtPet',
    cardBackOrientation: 'auto',
    createdAt: 1764070000000
  }
];

export const BACK_STYLES = [
  { id: 'fullArtPet', name: '全幅萌宠（新）', desc: '极简炫彩底 + 全身放大萌宠' },
  { id: 'collectorOrb', name: '抓宠球徽章', desc: '经典双宠徽章球 + 纪念档案卡' }
];

export const BACK_ORIENTATIONS = [
  { id: 'auto', name: '智能识别' },
  { id: 'portrait', name: '立式竖版' },
  { id: 'landscape', name: '横向画幅' }
];

export const CAT_SNACKS = [
  { id: 'fish', name: '深海小鱼干', img: 'assets/snacks/snack_fish.png', tag: 'HP+10', hpBonus: 10, exBoost: 5, tone: 'amber' },
  { id: 'can', name: '鲜肉猫罐头', img: 'assets/snacks/snack_can.png', tag: 'HP+15', hpBonus: 15, exBoost: 8, tone: 'coral' },
  { id: 'puree', name: '鲜肉猫条', img: 'assets/snacks/snack_puree.png', tag: 'ex↑', hpBonus: 10, exBoost: 15, tone: 'rose' },
  { id: 'catnip', name: '天然猫薄荷', img: 'assets/snacks/snack_catnip.png', tag: 'HP+20', hpBonus: 20, exBoost: 10, tone: 'jade' }
];

export const DOG_SNACKS = [
  { id: 'bone', name: '原味大骨棒', img: 'assets/snacks/snack_bone.png', tag: 'HP+15', hpBonus: 15, exBoost: 6, tone: 'amber' },
  { id: 'beef_jerky', name: '纯牛肉干', img: 'assets/snacks/snack_beef_jerky.png', tag: 'ex↑', hpBonus: 10, exBoost: 14, tone: 'rose' },
  { id: 'cheese_roll', name: '芝士鸡肉卷', img: 'assets/snacks/snack_cheese_roll.png', tag: 'HP+20', hpBonus: 20, exBoost: 10, tone: 'amber' },
  { id: 'carrot', name: '香脆胡萝卜', img: 'assets/snacks/snack_carrot.png', tag: 'HP+10', hpBonus: 10, exBoost: 8, tone: 'jade' }
];

const BATTLE_KW = ['抓', '扑', '咬', '霸王', '战', '斗', '狂', '斩', '冲刺', '警觉', '暴走', '跑酷', '利爪', '拆家', '猎', '猛', '恶', '鲨', '龙', '电光', '怒', '伏特'];
const ENERGETIC_KW = ['飞盘', '跑酷', '永动机', '奔', '跳', '飞扑', '冲刺', '太阳', '撒欢', '追', '闹', '皮', '电臀', '干饭', '边牧', '柯基', '哈士奇', '柴犬', '金毛', '橘猫', '狸花', '虎斑', '活泼', '好动', '顽皮', '好奇'];
const SERENE_KW = ['温柔', '呼噜', '晒午阳', '打盹', '安静', '恬静', '仙女', '绅士', '暖被窝', '发呆', '甜', '舒缓', '淑女', '睡觉', '守门', '贴贴', '学霸', '沉稳', '布偶', '银渐层', '金渐层', '蓝猫', '折耳', '狮子猫', '萨摩耶', '比熊', '龙猫', '文静', '优雅', '呆萌'];
const MYSTIC_KW = ['高冷', '傲娇', '暗影', '夜瞳', '保镖', '神秘', '侦探', '独行', '教父', '墨镜', '酷', '玄猫', '黑猫', '暹罗', '无毛', '德文', '霸总'];

export function inferPetMoodProfile(input = {}, trimMetrics = null) {
  const explicitMood = input.petMood;
  if (explicitMood === 'battle' || explicitMood === 'energetic' || explicitMood === 'serene' || explicitMood === 'mystic') {
    const preset = PET_MOOD_PRESETS.find((m) => m.id === explicitMood) || PET_MOOD_PRESETS[1];
    return { mood: explicitMood, label: preset.label, reason: preset.badge, explicit: true };
  }

  let battleScore = 0;
  let energeticScore = 0;
  let sereneScore = 0;
  let mysticScore = 0;

  if (input.visionMood === 'battle') battleScore += 4.0;
  else if (input.visionMood === 'energetic') energeticScore += 3.5;
  else if (input.visionMood === 'serene') sereneScore += 3.5;
  else if (input.visionMood === 'mystic') mysticScore += 3.5;

  if (trimMetrics) {
    const { solidity = 0.62, trimAspect = 1.0, warmRatio = 0, pastelRatio = 0, darkRatio = 0, limbSpread = 0 } = trimMetrics;
    // 张牙舞爪 / 伸爪飞扑姿态：剪影分散度高 (solidity 低) 且左右/上方有明显探出的肢体
    if (solidity < 0.54 || limbSpread > 0.34) battleScore += 2.6;
    if (solidity < 0.58 || trimAspect >= 1.24 || trimAspect <= 0.60) energeticScore += 2.1;
    else if (solidity >= 0.65 && trimAspect >= 0.78 && trimAspect <= 1.15) sereneScore += 2.1;
    if (warmRatio > 0.24) energeticScore += 1.2;
    if (pastelRatio > 0.35) sereneScore += 1.3;
    if (darkRatio > 0.44) mysticScore += 2.0;
  }

  const hay = [
    input.breedName, input.personalityTag, input.hobbyTag,
    input.abilityName, input.attackName, input.flavorText, input.coatPattern, input.stage
  ].filter(Boolean).join(' ');

  BATTLE_KW.forEach((kw) => { if (hay.includes(kw)) battleScore += 1.35; });
  ENERGETIC_KW.forEach((kw) => { if (hay.includes(kw)) energeticScore += 1.15; });
  SERENE_KW.forEach((kw) => { if (hay.includes(kw)) sereneScore += 1.25; });
  MYSTIC_KW.forEach((kw) => { if (hay.includes(kw)) mysticScore += 1.45; });

  if (input.energyType === 'swift') { energeticScore += 1.2; battleScore += 0.9; }
  else if (input.energyType === 'food') energeticScore += 0.9;
  else if (input.energyType === 'charm' || input.energyType === 'normal') sereneScore += 1.1;
  else if (input.energyType === 'brawl') { battleScore += 1.6; mysticScore += 0.8; }
  else if (input.energyType === 'dark') mysticScore += 1.5;

  let mood = 'energetic';
  const scores = [
    { id: 'battle', val: battleScore },
    { id: 'energetic', val: energeticScore },
    { id: 'serene', val: sereneScore },
    { id: 'mystic', val: mysticScore }
  ].sort((a, b) => b.val - a.val);

  if (scores[0].val > 0) mood = scores[0].id;

  const preset = PET_MOOD_PRESETS.find((m) => m.id === mood) || PET_MOOD_PRESETS[1];
  const reason = mood === 'battle'
    ? '识别到动态张爪/战意姿态 · 自动配爪击与眼芒'
    : mood === 'energetic'
      ? (trimMetrics && (trimMetrics.solidity < 0.56 || trimMetrics.trimAspect >= 1.24) ? '动态舒展姿态 · 活泼元气' : '活泼好动气质 · 炫彩适配')
      : mood === 'serene'
        ? (trimMetrics && trimMetrics.solidity >= 0.65 ? '乖巧端坐仪态 · 文静优雅' : '温婉恬静气质 · 柔光适配')
        : '沉稳深邃毛色 · 高冷酷飒';

  return { mood, label: preset.label, reason, explicit: false };
}

export function resolveSmartLayoutForPet(card = {}, trimMetrics = null) {
  const explicit = card.cardLayout;
  if (explicit && explicit !== 'auto' && CARD_LAYOUT_PRESETS.some((l) => l.id === explicit)) {
    return explicit;
  }
  const { mood } = inferPetMoodProfile(card, trimMetrics);
  const solidity = trimMetrics?.solidity ?? 0.62;
  const trimAspect = trimMetrics?.trimAspect ?? 0.95;
  const isHighRarity = Boolean(card.suffix && card.suffix.trim()) || Number(card.hp || 0) >= 240;

  // 1. 强烈战斗/张牙舞爪/大伸展动作或高罕 VSTAR -> 全幅满画 (Full-Art Mega)
  if (mood === 'battle' && (solidity < 0.57 || isHighRarity)) return 'fullArt';
  if (String(card.suffix || '').toUpperCase() === 'VSTAR') return 'fullArt';
  // 2. 端庄静坐、紧凑矩形剪影且非 ex 高罕 -> 经典有框 (Classic Framed)
  if (mood === 'serene' && solidity >= 0.66 && trimAspect >= 0.78 && trimAspect <= 1.18 && !isHighRarity) {
    return 'classicFrame';
  }
  // 3. 绝大多数活力/ex 宠 -> 半面破框 ex 突刺版
  return 'halfBreakout';
}

export function resolveSmartFXForPet(card = {}, trimMetrics = null, { forBack = false } = {}) {
  const raw = forBack ? card.backFXPreset : card.fxPreset;
  if (raw && raw !== 'auto') return raw;
  const moodInput = forBack ? { ...card, petMood: card.backPetMood || 'auto' } : card;
  const { mood } = inferPetMoodProfile(moodInput, trimMetrics);
  if (mood === 'battle') {
    if (card.energyType === 'food' || card.energyType === 'brawl') return 'flameClaws';
    return 'clawSlash';
  }
  if (mood === 'mystic') {
    return card.energyType === 'dark' ? 'eyeGlintAura' : 'auraRibbons';
  }
  if (mood === 'serene') {
    return card.energyType === 'food' ? 'retroStarburst' : 'rainbowSparkles';
  }
  // energetic
  const map = {
    food: 'partyConfetti',
    swift: 'speedBlades',
    brawl: 'auraRibbons',
    charm: 'partyConfetti',
    dark: 'eyeGlintAura',
    normal: 'retroStarburst'
  };
  return map[card.energyType] || 'lightningSurge';
}

export function resolveSmartBackgroundForPet(card = {}, trimMetrics = null, { forBack = false } = {}) {
  const explicitBg = forBack ? card.backBackgroundStyle : card.backgroundStyle;
  if (explicitBg && explicitBg !== 'auto') {
    const exists = BACKGROUND_PRESETS.some((b) => b.id === explicitBg);
    if (exists) return explicitBg;
  }

  const moodInput = forBack ? { ...card, petMood: card.backPetMood || 'auto' } : card;
  const { mood } = inferPetMoodProfile(moodInput, trimMetrics);
  const pools = {
    battle: {
      swift: ['neonCityBolt', 'emeraldGale'],
      food: ['flameCanyon', 'neonCityBolt'],
      brawl: ['abyssalOcean', 'neonCityBolt'],
      dark: ['abyssalOcean', 'cyberNeonViolet'],
      default: ['neonCityBolt', 'flameCanyon', 'abyssalOcean']
    },
    energetic: {
      swift: ['emeraldGale', 'waveRiderCyan', 'festivalConfetti'],
      food: ['festivalConfetti', 'solarCelebration', 'retroGalaxyFoil'],
      brawl: ['rainbowPrismHolo', 'flameCanyon'],
      charm: ['festivalConfetti', 'rainbowPrismHolo'],
      default: ['festivalConfetti', 'solarCelebration', 'waveRiderCyan', 'retroGalaxyFoil']
    },
    serene: {
      charm: ['sakuraPastel', 'silkChampagne'],
      normal: ['sunlitMeadow', 'frozenCrystal', 'azurePaperGlow'],
      food: ['silkChampagne', 'sunlitMeadow'],
      swift: ['sunlitMeadow', 'emeraldForest'],
      default: ['sunlitMeadow', 'silkChampagne', 'sakuraPastel', 'azurePaperGlow']
    },
    mystic: {
      brawl: ['cyberNeonViolet', 'cosmosNebula'],
      dark: ['abyssStarlight', 'retroGalaxyFoil', 'cyberNeonViolet'],
      default: ['abyssStarlight', 'cyberNeonViolet', 'retroGalaxyFoil']
    }
  };

  const bucket = pools[mood] || pools.energetic;
  const list = bucket[card.energyType] || bucket.default;
  const seedStr = `${card.name || ''}${card.breedName || ''}${card.coatPattern || ''}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return list[hash % list.length] || 'solarCelebration';
}

// 与 iOS PetBreed.allCases 1:1 对齐的全套 52 品种名录（21 猫 + 31 狗）
export const PET_CATALOG_BREEDS = [
  // 21 猫咪
  { name: '中华橘猫', shortName: '大橘', species: 'cat', coat: '金被银床', energy: 'food' },
  { name: '中华狸花猫', shortName: '中华狸花', species: 'cat', coat: '铁尺鱼骨', energy: 'swift' },
  { name: '奶牛猫', shortName: '奶牛猫', species: 'cat', coat: '乌云盖雪', energy: 'brawl' },
  { name: '三花猫', shortName: '三花猫', species: 'cat', coat: '玳瑁锦绣', energy: 'charm' },
  { name: '玄猫(纯黑)', shortName: '玄猫', species: 'cat', coat: '踏雪寻梅', energy: 'dark' },
  { name: '四川简州猫', shortName: '简州猫', species: 'cat', coat: '铁棒打樱桃', energy: 'swift' },
  { name: '临清狮子猫', shortName: '狮子猫', species: 'cat', coat: '雪里拖枪', energy: 'charm' },
  { name: '乌云盖雪', shortName: '礼服猫', species: 'cat', coat: '墨玉垂珠', energy: 'brawl' },
  { name: '混血田园喵', shortName: '街头浪喵', species: 'cat', coat: '百战灵纹', energy: 'normal' },
  { name: '英国短毛猫', shortName: '英国短毛猫', species: 'cat', coat: '蓝绒银辉', energy: 'normal' },
  { name: '英短蓝猫', shortName: '英短蓝猫', species: 'cat', coat: '雾霾丝绒蓝', energy: 'normal' },
  { name: '英短蓝白', shortName: '蓝白英短', species: 'cat', coat: '正八字蓝白', energy: 'swift' },
  { name: '英短金渐层', shortName: '金渐层', species: 'cat', coat: '鎏金黑绒', energy: 'food' },
  { name: '英短银渐层', shortName: '银渐层', species: 'cat', coat: '素裹霜雪', energy: 'charm' },
  { name: '异国短毛猫(加菲猫)', shortName: '加菲猫', species: 'cat', coat: '虎斑扁脸', energy: 'food' },
  { name: '美国短毛猫', shortName: '美国短毛猫', species: 'cat', coat: '银虎标斑', energy: 'swift' },
  { name: '布偶猫', shortName: '布偶猫', species: 'cat', coat: '海豹双色开脸', energy: 'charm' },
  { name: '暹罗猫', shortName: '暹罗猫', species: 'cat', coat: '挖煤重点色', energy: 'dark' },
  { name: '波斯猫', shortName: '波斯猫', species: 'cat', coat: '雪缎长毛', energy: 'charm' },
  { name: '缅因猫', shortName: '缅因猫', species: 'cat', coat: '荒野狮鬃', energy: 'dark' },
  { name: '斯芬克斯无毛猫', shortName: '无毛猫', species: 'cat', coat: '粉玉丝绒', energy: 'dark' },
  // 31 狗狗
  { name: '中华田园犬', shortName: '大黄/田园犬', species: 'dog', coat: '赤黄守望', energy: 'food' },
  { name: '松狮犬', shortName: '松狮犬', species: 'dog', coat: '狮鬃赤毛', energy: 'brawl' },
  { name: '西施犬', shortName: '西施犬', species: 'dog', coat: '双色长绒', energy: 'charm' },
  { name: '北京犬(京巴)', shortName: '京巴', species: 'dog', coat: '御前金缎', energy: 'charm' },
  { name: '巴哥犬', shortName: '巴哥犬', species: 'dog', coat: '黑面沙米', energy: 'food' },
  { name: '沙皮犬', shortName: '沙皮犬', species: 'dog', coat: '褶皱墨沙', energy: 'brawl' },
  { name: '贵州下司犬', shortName: '下司犬', species: 'dog', coat: '雪白虎爪', energy: 'swift' },
  { name: '藏獒', shortName: '藏獒', species: 'dog', coat: '铁包金鬃', energy: 'brawl' },
  { name: '昆明犬(狼青)', shortName: '昆明犬', species: 'dog', coat: '狼青铁脊', energy: 'swift' },
  { name: '重庆猎犬', shortName: '重庆猎犬', species: 'dog', coat: '赤褐竹尾', energy: 'swift' },
  { name: '金毛寻回犬', shortName: '金毛寻回犬', species: 'dog', coat: '流金碎玉', energy: 'food' },
  { name: '拉布拉多寻回犬', shortName: '拉布拉多', species: 'dog', coat: '奶昔米黄', energy: 'food' },
  { name: '威尔士柯基犬', shortName: '柯基犬', species: 'dog', coat: '金鞍伏地', energy: 'food' },
  { name: '日本柴犬', shortName: '日本柴犬', species: 'dog', coat: '赤柴红云', energy: 'food' },
  { name: '边境牧羊犬', shortName: '边境牧羊犬', species: 'dog', coat: '黑白玄冠', energy: 'swift' },
  { name: '哈士奇(雪橇犬)', shortName: '哈士奇', species: 'dog', coat: '黑白三把火', energy: 'swift' },
  { name: '萨摩耶犬', shortName: '萨摩耶', species: 'dog', coat: '雪域白仙', energy: 'charm' },
  { name: '德国牧羊犬', shortName: '德牧', species: 'dog', coat: '黑背金甲', energy: 'swift' },
  { name: '法国斗牛犬', shortName: '法斗', species: 'dog', coat: '奶油虎斑', energy: 'brawl' },
  { name: '贵宾犬(泰迪)', shortName: '泰迪', species: 'dog', coat: '焦糖卷毛', energy: 'charm' },
  { name: '博美犬', shortName: '博美犬', species: 'dog', coat: '蓬松金球', energy: 'charm' },
  { name: '杜宾犬', shortName: '杜宾犬', species: 'dog', coat: '墨金战甲', energy: 'swift' },
  { name: '罗威纳犬', shortName: '罗威纳', species: 'dog', coat: '乌金铠甲', energy: 'brawl' },
  { name: '迷你雪纳瑞', shortName: '雪纳瑞', species: 'dog', coat: '椒盐长须', energy: 'dark' },
  { name: '阿拉斯加雪橇犬', shortName: '阿拉斯加', species: 'dog', coat: '雪岭巨熊', energy: 'brawl' },
  { name: '比格犬', shortName: '比格犬', species: 'dog', coat: '三色垂耳', energy: 'swift' },
  { name: '吉娃娃', shortName: '吉娃娃', species: 'dog', coat: '杏眼小巧', energy: 'dark' },
  { name: '比熊犬', shortName: '比熊犬', species: 'dog', coat: '棉花糖白', energy: 'charm' },
  { name: '约克夏梗', shortName: '约克夏', species: 'dog', coat: '钢蓝鎏金', energy: 'charm' },
  { name: '腊肠犬', shortName: '腊肠犬', species: 'dog', coat: '琥珀短腿', energy: 'food' },
  { name: '马尔济斯犬', shortName: '马尔济斯', species: 'dog', coat: '白雪丝缎', energy: 'charm' },
  // 4 鹦鹉
  { name: '虎皮鹦鹉', shortName: '虎皮鹦鹉', species: 'parrot', coat: '翠羽云斑', energy: 'swift' },
  { name: '玄凤鹦鹉', shortName: '玄凤鹦鹉', species: 'parrot', coat: '太阳腮红冠', energy: 'charm' },
  { name: '牡丹鹦鹉', shortName: '牡丹鹦鹉', species: 'parrot', coat: '蜜桃彩虹羽', energy: 'charm' },
  { name: '和尚鹦鹉', shortName: '和尚鹦鹉', species: 'parrot', coat: '青羽银胸', energy: 'swift' },
  // 4 豚鼠
  { name: '短顺毛豚鼠', shortName: '短顺毛豚鼠', species: 'guineaPig', coat: '三色奶茶绒', energy: 'food' },
  { name: '冠毛豚鼠', shortName: '冠毛豚鼠', species: 'guineaPig', coat: '皇冠梅花顶', energy: 'charm' },
  { name: '泰迪豚鼠', shortName: '泰迪豚鼠', species: 'guineaPig', coat: '泰迪蓬松卷', energy: 'charm' },
  { name: '喜马拉雅豚鼠', shortName: '喜马拉雅豚鼠', species: 'guineaPig', coat: '丝绸缎面花', energy: 'dark' },
  // 4 其他萌宠
  { name: '垂耳兔', shortName: '垂耳兔', species: 'other', coat: '软垂奶茶耳', energy: 'charm' },
  { name: '金丝熊仓鼠', shortName: '金丝熊', species: 'other', coat: '琥珀鼓腮颊', energy: 'food' },
  { name: '龙猫', shortName: '龙猫', species: 'other', coat: '银雾天鹅绒', energy: 'normal' },
  { name: '星际小萌宠', shortName: '其他萌宠', species: 'other', coat: '星尘幻彩', energy: 'charm' }
];

export const PET_SPECIES_PRESETS = [
  { id: 'cat', label: '猫猫', emoji: '🐱' },
  { id: 'dog', label: '狗狗', emoji: '🐶' },
  { id: 'parrot', label: '鹦鹉', emoji: '🦜' },
  { id: 'guineaPig', label: '豚鼠', emoji: '🐹' },
  { id: 'other', label: '其他萌宠', emoji: '🐾' }
];

export const CARD_RARITY_PRESETS = [
  { id: 'common', label: '普通', symbol: '◆', rank: 0, color: '#8e99aa' },
  { id: 'uncommon', label: '罕见', symbol: '◆◆', rank: 1, color: '#59bff2' },
  { id: 'rare', label: '稀有', symbol: '◆◆◆', rank: 2, color: '#d973f2' },
  { id: 'epic', label: '史诗', symbol: '★★★', rank: 3, color: '#fac740' },
  { id: 'crown', label: '皇冠传说', symbol: '👑', rank: 4, color: '#ffd700' }
];

export function computeCardRarity(card = {}) {
  const hp = Number(card.hp || 0);
  const sfx = String(card.suffix || '').toLowerCase();
  if (hp >= 260 || sfx === 'ex' || sfx === 'vstar') return 'crown';
  if (hp >= 200) return 'epic';
  if ((card.abilityName || card.personalityTag) && card.attackName && hp >= 165) return 'rare';
  if (hp >= 140) return 'uncommon';
  return 'common';
}

export function matchCatalogBreed(card = {}) {
  const hay = `${card.breedName || ''} ${card.name || ''}`.toLowerCase();
  const exact = PET_CATALOG_BREEDS.find((b) => b.name.toLowerCase() === String(card.breedName || '').trim().toLowerCase());
  if (exact) return exact;
  return PET_CATALOG_BREEDS.find((b) =>
    hay.includes(b.shortName.toLowerCase()) ||
    hay.includes(b.name.replace(/\(.*?\)/g, '').toLowerCase())
  ) || null;
}

export function resolveCardSpecies(card = {}) {
  if (['cat', 'dog', 'parrot', 'guineaPig', 'other'].includes(card.species)) return card.species;
  const cat = matchCatalogBreed(card);
  if (cat) return cat.species;
  const hay = `${card.breedName || ''} ${card.name || ''}`.toLowerCase();
  if (hay.includes('鹦鹉') || hay.includes('玄凤') || hay.includes('虎皮') || hay.includes('牡丹')) return 'parrot';
  if (hay.includes('豚鼠') || hay.includes('荷兰猪')) return 'guineaPig';
  if (hay.includes('兔') || hay.includes('仓鼠') || hay.includes('龙猫') || hay.includes('小宠')) return 'other';
  if (hay.includes('犬') || hay.includes('狗') || hay.includes('牧羊') || hay.includes('柯基') || hay.includes('柴')) return 'dog';
  return 'cat';
}

/** 严格脱敏到城市/街道级：自动剥离门牌号、楼栋、单元、室、地库、垃圾桶等精确定位信息，保护宠物安全 */
export function sanitizeStreetLocation(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed === '保密街区' || trimmed === '隐藏位置') return '保密街区';
  let safe = trimmed
    .replace(/[A-Za-z]?[0-9一二三四五六七八九十百]+[号栋幢单元室层楼弄巷排座]+/g, '')
    .replace(/[0-9]+\s*#/g, '')
    .replace(/(?:地下车库|地库|充电桩|垃圾桶|水表井|快递柜|保安亭|西门|东门|南门|北门|侧门|后门|正门|窗口|窗台外机|台阶|楼下|门前|门口)[^\s·,]*/g, '')
    .replace(/[0-9]+(?:\.[0-9]+)?°?\s*[NSEW]?/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[·,\-_/\s]+|[·,\-_/\s]+$/g, '');
  if (!safe) return '本地街道周边';
  if (!/[街路道区镇乡市]/.test(safe)) return `${safe}街区`;
  return safe;
}

export function formatCardGeneratedTime(ts) {
  const d = new Date(Number(ts) || Date.now());
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

