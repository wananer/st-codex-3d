// 躯壳观测台 · 共享数据结构与 SillyTavern 状态引擎
// 严格对齐 DIMENSION_FILL_PLAN.md：11 主部位、12 次级热点、3 深层器官、33+1 轨、9 组 chips、5 种槽位

export const AXES = {
  S: { code: 'S', name: '感度', color: '#f43f5e' },
  H: { code: 'H', name: '容纳', color: '#a855f7' },
  F: { code: 'F', name: '形态', color: '#3b82f6' },
  U: { code: 'U', name: '使用度', color: '#f59e0b' },
  A: { code: 'A', name: '外观', color: '#10b981' },
  P: { code: 'P', name: '分泌', color: '#06b6d4' },
  M: { code: 'M', name: '认知', color: '#ec4899' } // 扩展：常识修改 / 脑部透视示意
};

// 透视器官注册表（可插拔，未来可直接替换为精细子模型或 2D 透视图）
export const XRAY_REGISTRY = {
  brain: {
    id: 'brain',
    name: '脑部透视',
    sub: '脑域 · 认知与常识层',
    anchor: [0, 0.945, 0.0],
    camOffset: [0.12, 0.02, 0.54],
    color: '#ec4899'
  },
  throat: {
    id: 'throat',
    name: '咽喉透视',
    sub: '咽喉 · 深度通道层',
    anchor: [0, 0.855, 0.008],
    camOffset: [0.14, 0.01, 0.58],
    color: '#38bdf8'
  },
  stomach: {
    id: 'stomach',
    name: '肠胃透视',
    sub: '腹腔 · 胃肠容积层',
    anchor: [0.0, 0.655, 0.01],
    camOffset: [0.04, 0.01, 0.72],
    color: '#f59e0b'
  },
  uterus: {
    id: 'uterus',
    name: '子宫透视',
    sub: '盆腔 · 深层容积层',
    anchor: [0, 0.565, 0.005],
    camOffset: [0.0, 0.02, 0.68],
    color: '#a855f7'
  },
  pelvis_deep: {
    id: 'pelvis_deep',
    name: '盆腔内构',
    sub: '盆腔 · 内腔与腺体层',
    anchor: [0, 0.515, 0.01],
    camOffset: [0.08, 0.01, 0.64],
    color: '#06b6d4'
  }
};

// 11 主部位（归一化坐标 y: 0=脚底, 1=头顶）
export const ZONES = [
  {
    id: 'ALL',
    name: '总览',
    en: 'OVERVIEW',
    anchor: [0, 0.50, 0.0],
    camOffset: [0, 0.04, 3.05],
    gauges: [
      { id: 'g_all_arousal', name: '整体敏感', value: 42, unit: '%' },
      { id: 'g_all_fatigue', name: '躯壳负荷', value: 18, unit: '%' }
    ],
    counter: { id: 'c_all', name: '总记录次', value: 12 },
    pages: [
      { id: 'ALL-main', label: '基础体表' },
      { id: 'ALL-tol', label: '耐受五维' }
    ]
  },
  {
    id: 'M',
    name: '头面',
    en: 'HEAD & MIND',
    anchor: [0, 0.90, 0.05],
    camOffset: [0.22, 0.04, 0.78],
    gauges: [{ id: 'g_m_sens', name: '头面开发', value: 55, unit: '%' }],
    counter: { id: 'c_m', name: '头面计数', value: 7 },
    pages: [
      { id: 'M-brain', label: '常识·脑部', xray: 'brain' },
      { id: 'M-face', label: '口腔·表层' },
      { id: 'M-throat', label: '咽喉·深层', xray: 'throat' },
      { id: 'M-ear', label: '耳颈·发' }
    ]
  },
  {
    id: 'B',
    name: '躯干',
    en: 'TORSO',
    anchor: [0, 0.72, 0.08],
    camOffset: [0.25, 0.03, 0.88],
    gauges: [{ id: 'g_b_sens', name: '胸部感度', value: 64, unit: '%' }],
    counter: { id: 'c_b', name: '躯干计数', value: 9 },
    pages: [
      { id: 'B-main', label: '胸廓维度' },
      { id: 'B-back', label: '背腋·细部' }
    ]
  },
  {
    id: 'BL',
    name: '左臂',
    en: 'LEFT ARM',
    anchor: [0.16, 0.66, 0.02],
    camOffset: [0.52, 0.04, 0.78],
    gauges: [{ id: 'g_bl_bal', name: '左侧响应', value: 30, unit: '%' }],
    counter: { id: 'c_bl', name: '左臂计数', value: 2 },
    pages: [{ id: 'BL-main', label: '单侧记录' }]
  },
  {
    id: 'BR',
    name: '右臂',
    en: 'RIGHT ARM',
    anchor: [-0.16, 0.66, 0.02],
    camOffset: [-0.52, 0.04, 0.78],
    gauges: [{ id: 'g_br_bal', name: '右侧响应', value: 34, unit: '%' }],
    counter: { id: 'c_br', name: '右臂计数', value: 3 },
    pages: [{ id: 'BR-main', label: '单侧记录' }]
  },
  {
    id: 'W',
    name: '腰腹',
    en: 'WAIST & ABDOMEN',
    anchor: [0, 0.60, 0.07],
    camOffset: [0.24, 0.02, 0.86],
    gauges: [{ id: 'g_w_sens', name: '腰腹感度', value: 48, unit: '%' }],
    counter: { id: 'c_w', name: '腰腹计数', value: 5 },
    pages: [
      { id: 'W-outer', label: '腰腹·表层' },
      { id: 'W-deep', label: '胃腔·深层', xray: 'stomach' }
    ]
  },
  {
    id: 'C',
    name: '盆腔',
    en: 'PELVIS',
    anchor: [0, 0.535, 0.04],
    camOffset: [0.16, 0.02, 0.78],
    gauges: [{ id: 'g_c_sens', name: '盆腔开发', value: 72, unit: '%' }],
    counter: { id: 'c_c', name: '盆腔计数', value: 18 },
    pages: [
      { id: 'C-outer', label: '表层外显' },
      { id: 'C-inner', label: '深腔·子宫', xray: 'uterus' },
      { id: 'C-fluid', label: '分泌', xray: 'pelvis_deep' },
      { id: 'C-use', label: '开发度', xray: 'pelvis_deep' }
    ]
  },
  {
    id: 'U',
    name: '左腿',
    en: 'LEFT THIGH',
    anchor: [0.08, 0.37, 0.05],
    camOffset: [0.38, 0.02, 0.92],
    gauges: [{ id: 'g_u_sens', name: '左臀腿感', value: 38, unit: '%' }],
    counter: { id: 'c_u', name: '左腿计数', value: 4 },
    pages: [{ id: 'U-main', label: '臀腿维度' }]
  },
  {
    id: 'V',
    name: '右腿',
    en: 'RIGHT THIGH',
    anchor: [-0.08, 0.37, 0.05],
    camOffset: [-0.38, 0.02, 0.92],
    gauges: [{ id: 'g_v_sens', name: '右臀腿感', value: 40, unit: '%' }],
    counter: { id: 'c_v', name: '右腿计数', value: 4 },
    pages: [{ id: 'V-main', label: '臀腿维度' }]
  },
  {
    id: 'A',
    name: '小腿',
    en: 'CALVES',
    anchor: [0, 0.20, 0.05],
    camOffset: [0.25, 0.02, 0.95],
    gauges: [{ id: 'g_a_sens', name: '小腿感度', value: 26, unit: '%' }],
    counter: { id: 'c_a', name: '小腿计数', value: 2 },
    pages: [{ id: 'A-main', label: '小腿维度' }]
  },
  {
    id: 'F',
    name: '双足',
    en: 'FEET',
    anchor: [0, 0.05, 0.07],
    camOffset: [0.28, 0.08, 0.72],
    gauges: [{ id: 'g_f_sens', name: '足部感度', value: 52, unit: '%' }],
    counter: { id: 'c_f', name: '双足计数', value: 6 },
    pages: [{ id: 'F-main', label: '双足维度' }]
  }
];

// 12 次级部位热点（聚焦父主部位时自动展开，防手机端拥挤）
export const SUB_HOTSPOTS = [
  { id: 'sub_lip', name: '唇', parent: 'M', anchor: [0, 0.885, 0.075], note: '挂载：感度·口' },
  { id: 'sub_tongue', name: '舌', parent: 'M', anchor: [0.015, 0.875, 0.08], note: '挂载：分泌·口腔' },
  { id: 'sub_ear', name: '耳后', parent: 'M', anchor: [0.065, 0.91, -0.01], note: '敏感次级挂点' },
  { id: 'sub_nape', name: '后颈', parent: 'M', anchor: [0, 0.845, -0.05], note: '控制/敏感挂点' },
  { id: 'sub_nipple', name: '乳首', parent: 'B', anchor: [0.058, 0.735, 0.095], note: '挂载：感度·胸' },
  { id: 'sub_areola', name: '乳晕', parent: 'B', anchor: [-0.058, 0.735, 0.095], note: '挂载：形态·胸' },
  { id: 'sub_armpit', name: '腋下', parent: 'B', anchor: [0.12, 0.76, 0.02], note: '体味/敏感挂点' },
  { id: 'sub_dimple', name: '腰窝', parent: 'W', anchor: [0.045, 0.58, -0.065], note: '背部次级热点' },
  { id: 'sub_groin', name: '腿根', parent: 'U', anchor: [0.065, 0.45, 0.065], note: '挂载：感度·臀腿' },
  { id: 'sub_knee', name: '膝窝', parent: 'A', anchor: [0.055, 0.27, -0.055], note: '背部次级热点' },
  { id: 'sub_ankle', name: '脚踝', parent: 'F', anchor: [0.055, 0.08, 0.02], note: '束缚/痕迹挂点' },
  { id: 'sub_instep', name: '脚背', parent: 'F', anchor: [-0.045, 0.035, 0.095], note: '挂载：感度·足' }
];

// 档位型轨道（覆盖表 1、表 2、表 3 + 常识修改示意轨，每页严格 ≤ 4 轨）
export const TRACKS = [
  // ALL 总览
  {
    id: 't_skin_sense', zone: 'ALL', page: 'ALL-main', axis: 'S', name: '肤感·全身',
    levels: ['迟钝', '微敏', '清晰', '敏感', '一触即发'],
    hints: [
      '表皮对外界触碰反应平缓，需持续刺激才有感知。',
      '轻触可察觉温差与纹理，情绪波动时略微升温。',
      '全身皮肤反馈清晰，指尖划过便会泛起细微战栗。',
      '肌肤处于高度敏锐态，微风或衣料摩擦皆有强烈存在感。',
      '表皮神经近乎过载，任何轻触都会立刻引发连锁反应。'
    ],
    value: 2
  },
  {
    id: 't_skin_qual', zone: 'ALL', page: 'ALL-main', axis: 'A', name: '肤质·全身',
    levels: ['粗粝', '常态', '细腻', '凝脂', '透光柔滑'],
    hints: [
      '表面略显干燥粗糙，带有风霜或劳作留下的质感。',
      '健康自然的常态肤质，触感温润平稳。',
      '毛孔细密柔和，光照下呈现均匀的哑光质感。',
      '如温玉般柔滑细腻，指腹按压回弹轻盈。',
      '近乎瓷釉般的通透光泽，极易留存红印与温度。'
    ],
    value: 3
  },
  {
    id: 't_tolerance', zone: 'ALL', page: 'ALL-main', axis: 'U', name: '耐受',
    levels: ['极脆弱', '偏低', '常规', '高耐受', '极限适应'],
    hints: [
      '阈值极低，轻微负荷便会触发明显回避或过载。',
      '耐受度偏弱，需要循序渐进的节奏与缓冲。',
      '处于标准承受区间，能稳定应对常规强度。',
      '具备较高承受阈值，高强度刺激下仍可保持清明。',
      '已建立极高适应度，可在极端负荷下维持稳定输出。'
    ],
    value: 2
  },

  // M 头面 - 脑部（常识修改 · 触发脑部透视）
  {
    id: 't_mind_commonsense', zone: 'M', page: 'M-brain', axis: 'M', name: '常识覆写',
    xray: 'brain',
    levels: ['原初常识', '轻度松动', '认知偏移', '深度重构', '完全改写'],
    hints: [
      '保持原有世界观与道德基线，对异常指令抱有戒心。',
      '边缘认知出现缝隙，特定语境下会顺从新设定。',
      '已将部分覆写规则视为合理日常，质疑频率显著下降。',
      '核心逻辑完成重构，主动以新常识解释自身处境。',
      '旧有认知彻底沉眠，覆写后的规则即唯一自然真理。'
    ],
    value: 2
  },
  {
    id: 't_mind_obedience', zone: 'M', page: 'M-brain', axis: 'M', name: '指令顺从',
    xray: 'brain',
    levels: ['抗拒', '犹豫', '配合', '主动迎合', '条件反射'],
    hints: [
      '对外部指令本能抵触，会寻找理由拒绝或拖延。',
      '心存动摇，但在压力或引导下会勉强执行。',
      '能够顺畅接受指令并按要求完成大部分动作。',
      '不仅服从，还会主动揣摩意图并提前给出反馈。',
      '听到特定关键词即刻响应，无需经过表层理性思考。'
    ],
    value: 2
  },

  // M 头面 - 口腔表层
  {
    id: 't_mouth_sens', zone: 'M', page: 'M-face', axis: 'S', name: '感度·口',
    levels: ['常态', '微热', '敏锐', '濡软', '极敏'],
    hints: [
      '唇舌维持日常感知，无额外异样敏感。',
      '唇瓣微温，轻触时呼吸节奏会短暂紊乱。',
      '口腔内壁与舌尖触觉放大，细节清晰可辨。',
      '轻微刺激即可令唇舌发软，难以维持清晰吐字。',
      '口腔成为核心敏感带之一，细微动作便牵动全身。'
    ],
    value: 1
  },
  {
    id: 't_mouth_fluid', zone: 'M', page: 'M-face', axis: 'P', name: '分泌·口腔',
    levels: ['干燥', '常态', '湿润', '溢流', '失控'],
    hints: [
      '口唇偏干，吞咽频率偏低。',
      '正常唾液分泌水平，言语清晰自然。',
      '津液明显增多，唇角泛着细微水光。',
      '来不及吞咽而顺着嘴角滑落，发声夹杂湿润气音。',
      '持续大量分泌，呼吸与吞咽节奏完全被打乱。'
    ],
    value: 1
  },

  // M 头面 - 咽喉深层（触发咽喉透视）
  {
    id: 't_throat_hold', zone: 'M', page: 'M-throat', axis: 'H', name: '喉深·容纳',
    xray: 'throat',
    levels: ['浅咽', '半深', '过喉', '深纳', '贯通'],
    hints: [
      '仅能停留于口腔前段，触及软腭便会触发反射。',
      '可适应中段停留，咽反射开始明显减弱。',
      '能够平稳越过咽峡，呼吸切换趋于可控。',
      '深度容纳时喉部放松，几乎不再产生本能排斥。',
      '通道完全适应深层进入，可维持长时间稳定状态。'
    ],
    value: 1
  },
  {
    id: 't_throat_use', zone: 'M', page: 'M-throat', axis: 'U', name: '使用度·咽喉',
    xray: 'throat',
    levels: ['未启', '初尝', '熟稔', '惯性', '彻底驯熟'],
    hints: [
      '尚未经历深层使用，保持原始生理反射。',
      '仅有少量记录，结束后仍会有短暂不适感。',
      '已掌握呼吸与放松技巧，动作衔接自然。',
      '形成稳定肌肉记忆，能迅速进入配合状态。',
      '咽喉肌群完全驯熟，几乎不受强度与时长限制。'
    ],
    value: 1
  },

  // B 躯干
  {
    id: 't_chest_sens', zone: 'B', page: 'B-main', axis: 'S', name: '感度·胸',
    levels: ['平缓', '微敏', '高敏', '悸动', '极度敏感'],
    hints: [
      '胸部触觉与普通肌肤相近，反应克制。',
      '轻抚时会泛起轻微酥麻，乳首开始立起。',
      '隔着衣物摩擦即可带来清晰刺激与呼吸急促。',
      '持续刺激会令胸口发烫并伴随明显颤栗。',
      '单靠胸部刺激便足以逼近承受阈值。'
    ],
    value: 2
  },
  {
    id: 't_chest_form', zone: 'B', page: 'B-main', axis: 'F', name: '形态·胸',
    levels: ['纤平', '小巧', '匀称', '丰腴', '极丰满'],
    hints: [
      '线条纤细利落，贴合修长身形。',
      '弧度轻盈小巧，轮廓紧致干净。',
      '比例匀称饱满，呈现自然柔和曲线。',
      '分量感十足，动作时带有明显柔软起伏。',
      '视觉存在感极强，衣料难以完全遮掩轮廓。'
    ],
    value: 2
  },
  {
    id: 't_chest_fluid', zone: 'B', page: 'B-main', axis: 'P', name: '分泌·胸',
    levels: ['无', '微渗', '滴落', '涌出', '充盈溢流'],
    hints: [
      '无任何分泌迹象，保持干爽。',
      '受刺激时顶端泛起极少量湿润微珠。',
      '轻压即可见细小液滴缓慢渗出。',
      '受触碰后迅速涌出，浸湿贴身织物。',
      '持续充盈且极易溢出，需频繁处理。'
    ],
    value: 0
  },

  // BL / BR 左右臂
  {
    id: 't_arm_l_diff', zone: 'BL', page: 'BL-main', axis: 'S', name: '单侧差·左',
    levels: ['均衡', '略强', '偏敏', '显著偏移', '极端单侧'],
    hints: [
      '左右两侧感知与肌力基本对称。',
      '左臂反馈略高于右侧，触碰更易察觉。',
      '左侧神经响应明显偏快，易留红痕。',
      '与右侧形成清晰落差，单侧敏感特征突出。',
      '左臂呈现极高独立敏感度，轻握即引发颤抖。'
    ],
    value: 0
  },
  {
    id: 't_arm_r_diff', zone: 'BR', page: 'BR-main', axis: 'S', name: '单侧差·右',
    levels: ['均衡', '略强', '偏敏', '显著偏移', '极端单侧'],
    hints: [
      '左右两侧感知与肌力基本对称。',
      '右臂反馈略高于左侧，惯用手响应灵敏。',
      '右侧神经响应明显偏快，触碰反应直接。',
      '与左侧形成清晰落差，单侧特征突出。',
      '右臂呈现极高独立敏感度，动作极易受牵动。'
    ],
    value: 1
  },

  // W 腰腹 - 表层 & 深层胃部
  {
    id: 't_waist_sens', zone: 'W', page: 'W-outer', axis: 'S', name: '感度·腰腹',
    levels: ['常态', '怕痒', '敏锐', '绷紧', '一触即软'],
    hints: [
      '腰腹触觉平稳，无明显敏感反应。',
      '轻挠侧腰会本能躲闪并伴随轻微颤笑。',
      '指尖划过腰线即可令小腹微微收紧。',
      '腰窝与小腹高度敏感，轻按便会失去支撑力。',
      '腰腹被环抱或轻抚瞬间就会彻底发软贴靠。'
    ],
    value: 2
  },
  {
    id: 't_abdomen_form', zone: 'W', page: 'W-outer', axis: 'F', name: '小腹·外观',
    levels: ['紧致平坦', '柔和微弧', '微隆', '饱满鼓起', '显著撑形'],
    hints: [
      '线条紧实流畅，隐约可见自然腹肌轮廓。',
      '小腹柔软平顺，带有温和的少女弧度。',
      '下腹呈现轻微隆起，贴身衣物下隐约可见。',
      '腹部明显圆润饱满，触感紧绷微温。',
      '轮廓显著撑起，外观变化一眼可辨。'
    ],
    value: 1
  },
  {
    id: 't_stomach_hold', zone: 'W', page: 'W-deep', axis: 'H', name: '容纳·胃',
    xray: 'stomach',
    levels: ['空腹', '半饱', '充盈', '胀满', '极限扩容'],
    hints: [
      '胃腔处于空置平稳态，内部轮廓收缩。',
      '容纳适量内容物，胃壁舒展自然。',
      '腔体接近饱和，轻压上腹能感到温热实感。',
      '胃壁显著扩张，呼吸幅度随之变浅。',
      '达到极限扩容态，透视轮廓明显放大并伴随高负荷。'
    ],
    value: 1
  },

  // C 盆腔 - C-外 (3 轨)
  {
    id: 't_c_front_sens', zone: 'C', page: 'C-outer', axis: 'S', name: '感度·前端',
    levels: ['沉睡', '初醒', '高敏', '灼热', '过载'],
    hints: [
      '表层感知尚在沉睡，反应较为克制。',
      '轻触即可唤醒明显热意与心跳加速。',
      '神经反馈极其敏锐，细微节奏便能引发战栗。',
      '持续处于充血微热状态，触碰即触发强烈波纹。',
      '处于过载边缘，哪怕极轻刺激都会瞬间崩溃。'
    ],
    value: 2
  },
  {
    id: 't_c_urethra_sens', zone: 'C', page: 'C-outer', axis: 'S', name: '感度·尿道',
    xray: 'pelvis_deep',
    levels: ['未启', '异样', '清晰', '高敏', '失控'],
    hints: [
      '尚未开发，仅保留原始防卫反应。',
      '触碰产生陌生酸胀感，伴随本能缩紧。',
      '已能分辨细微压力变化，刺激感逐渐转化为快感。',
      '高度敏感，轻微探索便令下腹剧烈收缩。',
      '完全转化为核心敏感通道，极易引发连锁失控。'
    ],
    value: 0
  },
  {
    id: 't_c_front_form', zone: 'C', page: 'C-outer', axis: 'F', name: '形态·前端',
    levels: ['常态', '饱满', '肥大', '异构', '超常'],
    hints: [
      '外观收束紧致，轮廓洁净素雅，保持原始常态。',
      '充血饱满度明显升高，色泽转暖且对触压高度诚实。',
      '组织显著肥大外显，衣料摩擦便有清晰存在感。',
      '经历改造或异变后呈现异构形态，细节特征一眼可辨。',
      '彻底突破常规尺度，呈现极具冲击力的超常形态。'
    ],
    value: 1
  },

  // C 盆腔 - C-内 (4 轨，含子宫 7 档触发子宫透视)
  {
    id: 't_c_uterus_hold', zone: 'C', page: 'C-inner', axis: 'H', name: '容纳·子宫',
    xray: 'uterus',
    levels: ['闭合', '轻叩', '松动', '半启', '纳受', '深拓', '极限扩容'],
    hints: [
      '深层腔室完全闭合，处于未受扰动的原始态。',
      '入口处偶有轻触感，腔壁仍紧闭防守。',
      '深层肌理开始松动，偶尔伴随隐约热流。',
      '通道半启，能够感知到明显的内部压力与扩张。',
      '已可稳定纳受，透视轮廓呈现清晰充盈波纹。',
      '腔壁深度拓展，容积显著增大并伴随高频脉动。',
      '进入极限扩容状态，深层结构完全适应高负荷。'
    ],
    value: 2
  },
  {
    id: 't_c_front_hold', zone: 'C', page: 'C-inner', axis: 'H', name: '容纳·前腔',
    xray: 'pelvis_deep',
    levels: ['紧致', '适配', '舒展', '宽容', '完全适应'],
    hints: [
      '内壁收束紧密，初次进入需充分放松。',
      '已能平稳贴合常规尺度，弹性回缩良好。',
      '腔壁柔软舒展，可轻松容纳较大起伏。',
      '延展性极强，几乎不再受尺寸限制。',
      '完全驯熟为高弹性空间，进出毫无阻碍。'
    ],
    value: 2
  },
  {
    id: 't_c_back_hold', zone: 'C', page: 'C-inner', axis: 'H', name: '容纳·后庭',
    xray: 'pelvis_deep',
    levels: ['紧闭', '初启', '可纳', '深适', '无阻'],
    hints: [
      '括约肌紧闭，排斥任何外部探入。',
      '经过充分舒缓后可勉强开启浅层通道。',
      '能够稳定接纳中段深度，紧绷感明显减退。',
      '深层肌理柔和顺从，可承受持续节奏。',
      '通道完全适应，收放自如且极少产生阻力。'
    ],
    value: 1
  },
  {
    id: 't_c_urethra_hold', zone: 'C', page: 'C-inner', axis: 'H', name: '容纳·尿道',
    xray: 'pelvis_deep',
    levels: ['极细', '微扩', '顺通', '深容'],
    hints: [
      '保持原始细窄通道，极难探入。',
      '仅能适应极细规格的短暂试探。',
      '通道顺滑松弛，可平稳完成中段深入。',
      '完成深度扩容，能够稳定维持容纳状态。'
    ],
    value: 0
  },

  // C 盆腔 - C-液 (3 轨)
  {
    id: 't_c_front_fluid', zone: 'C', page: 'C-fluid', axis: 'P', name: '分泌·前腔',
    xray: 'pelvis_deep',
    levels: ['干爽', '微润', '濡湿', '溢流', '泉涌'],
    hints: [
      '保持日常干爽状态。',
      '情绪波动时泛起薄薄一层湿润。',
      '迅速变得顺滑濡湿，触感细腻温热。',
      '大量分泌溢出，沿腿根滑落清晰水痕。',
      '近乎失控地持续涌出，完全浸湿周围织物。'
    ],
    value: 2
  },
  {
    id: 't_c_back_fluid', zone: 'C', page: 'C-fluid', axis: 'P', name: '分泌·后庭',
    xray: 'pelvis_deep',
    levels: ['干燥', '微湿', '滑润', '充盈', '溢湿'],
    hints: [
      '无额外分泌，需外部辅助润泽。',
      '受刺激后内壁泛起少量温热湿意。',
      '自身分泌足以提供明显顺滑度。',
      '内部充盈滑润，动作时带出清晰水声。',
      '持续溢湿，松弛度与敏感度同步飙升。'
    ],
    value: 1
  },
  {
    id: 't_c_squirt', zone: 'C', page: 'C-fluid', axis: 'P', name: '潮吹',
    xray: 'pelvis_deep',
    levels: ['未触发', '临界', '偶发', '易发', '高频喷涌'],
    hints: [
      '尚未出现该反应，处于平稳阈值内。',
      '高潮边缘常伴随明显下腹酸胀与失禁错觉。',
      '在特定深度刺激下偶发短暂释放。',
      '触发门槛显著降低，常规节奏即可引动。',
      '极易进入连续释放态，下腹收缩剧烈。'
    ],
    value: 1
  },

  // C 盆腔 - C-度 (4 轨)
  {
    id: 't_c_front_use', zone: 'C', page: 'C-use', axis: 'U', name: '使用度·前腔',
    levels: ['初态', '浅历', '熟稔', '频密', '烙印'],
    hints: [
      '近乎空白的初始记录。',
      '留有少量早期体验，仍带青涩反应。',
      '已非常熟悉各种节奏与深浅变化。',
      '高频使用留下清晰肌肉记忆与条件反射。',
      '身体完全记住既有习惯，难以回到初始态。'
    ],
    value: 2
  },
  {
    id: 't_c_back_use', zone: 'C', page: 'C-use', axis: 'U', name: '使用度·后庭',
    levels: ['未启', '初尝', '习惯', '熟稔', '惯性'],
    hints: [
      '尚无深层记录。',
      '仅有零星尝试，紧张感尚未完全消散。',
      '逐步习惯该路径，心理防线显著降低。',
      '身心配合默契，进入状态迅速平稳。',
      '已成为日常习惯之一，主动迎合节奏。'
    ],
    value: 1
  },
  {
    id: 't_c_urethra_use', zone: 'C', page: 'C-use', axis: 'U', name: '使用度·尿道',
    levels: ['空白', '试探', '适应', '熟练'],
    hints: [
      '无任何历史记录。',
      '仅经历极浅试探，警觉度高。',
      '已度过排斥期，能配合呼吸放松。',
      '完全适应并掌握节奏，无明显不适。'
    ],
    value: 0
  },

  {
    id: 't_c_combo_use', zone: 'C', page: 'C-use', axis: 'U', name: '使用度·穴肛',
    levels: ['未启', '单路', '交替', '协同', '全通'],
    hints: [
      '双通道均处于低频初始态。',
      '以单通道为主，双侧协同尚未建立。',
      '可承受前后交替节奏，转换顺畅。',
      '双侧刺激产生明显叠加共振效果。',
      '完全适应协同负荷，反馈强度成倍放大。'
    ],
    value: 1
  },
  // U / V / A / F 下肢
  {
    id: 't_leg_l_sens', zone: 'U', page: 'U-main', axis: 'S', name: '感度·臀腿',
    levels: ['常态', '微敏', '清晰', '发软', '极敏'],
    hints: [
      '臀腿感知自然平稳。',
      '大腿内侧与臀线对轻触开始敏感。',
      '指尖游走腿根会令双膝不自觉并拢。',
      '持续抚摸会导致腿部发软难以站稳。',
      '轻捏臀肉或腿根即可引发全身震颤。'
    ],
    value: 1
  },
  {
    id: 't_hip_form', zone: 'U', page: 'U-main', axis: 'A', name: '臀型·外观',
    levels: ['纤薄', '紧翘', '圆润', '丰满', '蜜桃弧度'],
    hints: [
      '线条偏直纤瘦，利落轻盈。',
      '肌肉线条紧致上提，富有弹性。',
      '曲线柔和圆润，比例舒适自然。',
      '肉感丰腴柔软，视觉饱满度高。',
      '饱满挺翘且弹性极佳，极具存在感。'
    ],
    value: 2
  },
  {
    id: 't_leg_r_sens', zone: 'V', page: 'V-main', axis: 'S', name: '感度·臀腿',
    levels: ['常态', '微敏', '清晰', '发软', '极敏'],
    hints: [
      '右侧臀腿感知自然平稳。',
      '右腿内侧对温度与轻触响应加快。',
      '抚触腿根会立刻带来明显酥麻感。',
      '持续刺激令右侧支撑力明显下降。',
      '轻触即颤，极易牵动盆腔反应。'
    ],
    value: 1
  },
  {
    id: 't_calf_sens', zone: 'A', page: 'A-main', axis: 'S', name: '感度·小腿',
    levels: ['常态', '微痒', '敏锐', '绷紧', '战栗'],
    hints: [
      '小腿肌群与膝窝反应平缓。',
      '轻触膝窝会引起细微缩腿反应。',
      '小腿肚与跟腱上方触感清晰敏感。',
      '受刺激时足尖会不自觉绷直。',
      '膝窝轻吻即可令下肢瞬间发软。'
    ],
    value: 1
  },
  {
    id: 't_foot_sens', zone: 'F', page: 'F-main', axis: 'S', name: '感度·足',
    levels: ['迟钝', '怕痒', '敏锐', '蜷趾', '极敏'],
    hints: [
      '足底与脚背反应平淡。',
      '轻划足心会立刻触发怕痒躲避。',
      '脚背与脚踝触觉细密，易泛淡红。',
      '受触碰时脚趾会明显蜷缩发力。',
      '足部成为高敏末端，轻握脚踝便呼吸急促。'
    ],
    value: 2
  },

  // === 参考 Obsidian Wiki `02 身\耐受` 补充：耐受四维独立轨 ===
  {
    id: 't_tol_pain', zone: 'ALL', page: 'ALL-tol', axis: 'U', name: '痛觉耐受',
    levels: ['畏痛', '常人', '忍耐', '耐痛', '痛感钝化'],
    hints: [
      '对细微刺痛便反应剧烈，极易因疼痛崩溃退缩。',
      '维持常人痛觉阈值，轻伤会立刻触发本能回避。',
      '能够咬牙忍受中度痛楚而不显露过多声色。',
      '长期驯化或体质使然，高强度痛感下仍保持清醒。',
      '痛觉阈值极高，甚至在特定暗示下会滑向异样快意。'
    ],
    value: 1
  },
  {
    id: 't_tol_shame', zone: 'ALL', page: 'ALL-tol', axis: 'U', name: '羞耻耐受',
    levels: ['极易羞赧', '矜持', '松动', '麻木', '无耻感'],
    hints: [
      '稍涉隐秘或失仪便耳根通红、语无伦次。',
      '保有常规礼教矜持，会在外人面前竭力维持体面。',
      '羞耻防线出现松动，反复经历后抗拒明显减弱。',
      '对寻常袒露与盘问趋于麻木，不再泛起剧烈波动。',
      '常规羞耻感几近消散，视公开核验为稀松平常。'
    ],
    value: 1
  },
  {
    id: 't_tol_fatigue', zone: 'ALL', page: 'ALL-tol', axis: 'U', name: '疲劳耐受',
    levels: ['易乏', '常规', '韧性', '高耐力', '透支无感'],
    hints: [
      '体力见底极快，持续片刻便气息紊乱、双腿发软。',
      '常规体能区间，长时间负荷后会自然显现倦色。',
      '具备良好体力韧性，能撑过连续多轮观测与调校。',
      '恢复极快且耐力出众，高负荷下仍维持动作稳定。',
      '即便躯壳濒临透支，仍能凭借意志或暗示强撑不倒。'
    ],
    value: 2
  },
  {
    id: 't_tol_drug', zone: 'ALL', page: 'ALL-tol', axis: 'U', name: '药物与耐药',
    levels: ['极易受药', '敏感', '常规', '耐药', '抗药体质'],
    hints: [
      '微量药剂或熏香便会迅速起效，几乎毫无抵抗。',
      '对魔导药剂吸收偏快，起效时间短且余韵绵长。',
      '常规代谢速率，按标准剂量呈现预期药效。',
      '因反复服药已生出明显耐药性，需加量方可见效。',
      '天生或后天养成抗药体质，寻常药剂难以奏效。'
    ],
    value: 1
  },

  // === 参考 Obsidian Wiki `02 身\开发` 补充：耳颈 / 发 / 背 / 腋 / 膝 ===
  {
    id: 't_dev_ear_neck', zone: 'M', page: 'M-ear', axis: 'U', name: '开发·耳颈',
    levels: ['未启', '初通', '敏锐', '惯用', '成熟'],
    hints: [
      '耳廓与后颈维持寻常触觉，仅觉微痒。',
      '轻吻耳后或吹气已能引发清晰战栗与缩颈反应。',
      '耳颈成为显著敏感带，低语贴近便令思绪发散。',
      '已习惯被轻咬后颈或摩挲耳垂，身体会主动偏头配合。',
      '耳颈完全开发成熟，单靠贴耳低语便足以令其失力。'
    ],
    value: 1
  },
  {
    id: 't_dev_hair', zone: 'M', page: 'M-ear', axis: 'U', name: '开发·发梢',
    levels: ['未启', '初通', '敏感', '惯用', '驯熟'],
    hints: [
      '拉扯或梳理长发仅带来普通头皮牵拉感。',
      '被轻拽发束时会生出隐约屈从感与微弱酥麻。',
      '头皮与发根触觉放大，轻抚发顶便令呼吸放缓。',
      '习惯被握住长发牵引方向，顺从度随牵引力陡升。',
      '牵发即成控制开关，轻握发束便彻底放弃抵抗。'
    ],
    value: 0
  },
  {
    id: 't_dev_back', zone: 'B', page: 'B-back', axis: 'U', name: '开发·背脊',
    levels: ['未启', '初通', '敏锐', '惯用', '成熟'],
    hints: [
      '背脊线条平稳，轻抚并无特殊波动。',
      '指尖沿脊椎滑落会引发细微战栗与塌腰反应。',
      '肩胛与脊沟对温差和轻触高度敏锐。',
      '背部已形成清晰条件反射，轻按脊背便主动俯身。',
      '整条脊线皆成高敏带，一触即引发全身连锁震颤。'
    ],
    value: 1
  },
  {
    id: 't_dev_armpit', zone: 'B', page: 'B-back', axis: 'U', name: '开发·腋下',
    levels: ['未启', '初通', '怕痒转敏', '惯用', '成熟'],
    hints: [
      '腋下仅留寻常怕痒本能，被触碰会立刻夹紧双臂。',
      '反复轻抚后抗拒减弱，开始夹杂微弱异样热意。',
      '怕痒感逐步转化为清晰敏感，抬臂暴露带来强烈羞耻。',
      '已习惯主动举臂展示，触碰便伴随急促喘息。',
      '腋下完全开发成熟，体味与敏感度同步放大。'
    ],
    value: 0
  },
  {
    id: 't_dev_knee', zone: 'A', page: 'A-main', axis: 'U', name: '开发·膝窝',
    levels: ['未启', '初通', '发软', '惯用', '成熟'],
    hints: [
      '膝窝触觉平缓，无明显异样。',
      '轻划膝窝会立刻引起小腿微缩与失衡感。',
      '膝窝受触碰瞬间便令双膝发软、难以久立。',
      '已习惯被轻抵膝窝令其屈膝跪坐，动作顺从自然。',
      '膝窝成为下肢核心开关，轻触即溃。'
    ],
    value: 1
  }
];

// 标签型词条（全面对齐 Obsidian Wiki `02 身` 词库，支持自定义增删）
export const CHIP_GROUPS = [
  {
    id: 'cg_status', name: '状态', zone: 'ALL', mode: 'multi', wikiCount: 286,
    items: ['微醺', '失神', '亢奋', '温顺', '发情期', '羞耻', '虚脱', '催眠中', '警戒解除', '依赖', '潮红', '呼吸急促', '瞳孔涣散', '余韵未消'],
    active: ['微醺', '温顺', '潮红']
  },
  {
    id: 'cg_bodytype', name: '体型', zone: 'ALL', mode: 'single', wikiCount: 18,
    items: ['苗条', '娇小', '高个子', '丰满', '成熟的女人', '肌肉', '性感', 'C罩杯', 'D罩杯', 'E罩杯', 'F罩杯', 'G罩杯', '孕妇'],
    active: ['苗条']
  },
  {
    id: 'cg_scent', name: '体味', zone: 'ALL', mode: 'multi', wikiCount: 18,
    items: ['无味', '皂香', '洗护残留', '香水·淡', '香水·浓', '薄荷', '乳香', '薄汗', '闷汗', '冷汗', '酒气', '腥甜', '铁锈', '药与血', '乳臭', '酸腐'],
    active: ['皂香']
  },
  {
    id: 'cg_stamina', name: '体能', zone: 'ALL', mode: 'multi', wikiCount: 11,
    items: ['芭蕾功底', '柔韧', '耐力', '恢复快', '抗药', '缺氧耐受', '疼痛耐受', '失禁控制', '病弱', '体力见底'],
    active: ['柔韧']
  },
  {
    id: 'cg_mutation', name: '深层异变', zone: 'ALL', mode: 'multi', wikiCount: 10,
    items: ['瘢缚', '常沥', '断络', '漏窦', '蚀疽', '脱窍', '剜夺', '脏陷', '粘着', '自溢'],
    active: []
  },
  {
    id: 'cg_feature', name: '特征', zone: 'M', mode: 'multi', wikiCount: 16,
    items: ['长发', '黑发', '卷发', '虎牙', '猫眼', '素颜', '美肌', '美白', '小麦色', '晒痕', '多毛', '无毛', '萝莉塔', '神颜', '万人迷', '笨蛋美人'],
    active: ['长发', '美肌']
  },
  {
    id: 'cg_sextrait', name: '性征', zone: 'B', mode: 'multi', wikiCount: 14,
    items: ['微乳', '贫乳', '美乳', '巨乳', '爆乳', '超乳', '美臀', '巨臀', '美腿', '美穴', '大阴蒂'],
    active: ['美乳', '美腿']
  },
  {
    id: 'cg_cycle', name: '周期', zone: 'W', mode: 'single', wikiCount: 19,
    items: ['排卵期', '经期', '经前', '经期紊乱', '备孕期', '避孕期', '假孕', '孕早期', '孕中期', '孕晚期', '产后', '哺乳期', '断奶', '用药延后', '闭经'],
    active: ['排卵期']
  },
  {
    id: 'cg_injury', name: '损伤', zone: 'BY_ZONE', mode: 'multi', wikiCount: 28,
    items: ['擦伤', '淤青', '肿胀', '撕裂', '撕裂未愈', '出血', '疤痕', '旧伤复发', '骨裂', '脱臼', '烫伤', '冻伤', '发热', '发炎', '感染', '过敏', '脱水', '麻木'],
    activeByZone: { B: ['肿胀'], C: ['擦伤'] }
  },
  {
    id: 'cg_mark', name: '痕迹', zone: 'BY_ZONE', mode: 'multi', wikiCount: 10,
    items: ['吻痕与指痕', '臀腿手印', '乳头痕迹', '红肿与充血', '落书（身体涂写）', '项圈印', '发光魔纹', '精液痕迹', '气味残留', '衣物上的证据'],
    activeByZone: { M: ['项圈印'], W: ['发光魔纹'] }
  }
];

// 创建可响应式操作的独立状态实例
export function createStore() {
  const initial = {
    characterName: '躯壳观测体 · No.07',
    gauges: {},
    counters: {},
    tracks: {},
    chips: {},       // cgId -> Set/Array (对于 BY_ZONE 为 `${cgId}:${zoneId}`)
    customChips: {}  // cgId -> Array of user-added tags
  };

  ZONES.forEach(z => {
    z.gauges.forEach(g => { initial.gauges[g.id] = g.value; });
    if (z.counter) initial.counters[z.counter.id] = z.counter.value;
  });
  TRACKS.forEach(t => { initial.tracks[t.id] = t.value; });
  CHIP_GROUPS.forEach(cg => {
    initial.customChips[cg.id] = [];
    if (cg.zone === 'BY_ZONE') {
      ZONES.forEach(z => {
        const key = `${cg.id}:${z.id}`;
        initial.chips[key] = [...(cg.activeByZone?.[z.id] || [])];
      });
    } else {
      initial.chips[cg.id] = [...(cg.active || [])];
    }
  });

  const state = structuredClone(initial);
  const listeners = new Set();
  const notify = () => listeners.forEach(fn => fn(state));

  return {
    state,
    initial,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    setGauge(id, val) {
      state.gauges[id] = Math.max(0, Math.min(100, Math.round(val)));
      notify();
    },
    setCounter(id, val) {
      state.counters[id] = Math.max(0, Math.round(val));
      notify();
    },
    setTrack(id, levelIdx) {
      state.tracks[id] = levelIdx;
      notify();
    },

    getChipKey(cg, zoneId) {
      return cg.zone === 'BY_ZONE' ? `${cg.id}:${zoneId}` : cg.id;
    },
    getChipList(cg) {
      return [...cg.items, ...(state.customChips[cg.id] || [])];
    },
    getActiveChips(cg, zoneId) {
      return state.chips[this.getChipKey(cg, zoneId)] || [];
    },
    toggleChip(cg, zoneId, tag) {
      const key = this.getChipKey(cg, zoneId);
      const arr = state.chips[key] || [];
      if (cg.mode === 'single') {
        state.chips[key] = arr.includes(tag) ? [] : [tag];
      } else {
        state.chips[key] = arr.includes(tag) ? arr.filter(x => x !== tag) : [...arr, tag];
      }
      notify();
    },
    addCustomChip(cg, zoneId, rawTag) {
      const tag = rawTag.trim();
      if (!tag) return false;
      const all = this.getChipList(cg);
      if (!all.includes(tag)) {
        state.customChips[cg.id] = [...(state.customChips[cg.id] || []), tag];
      }
      const key = this.getChipKey(cg, zoneId);
      const arr = state.chips[key] || [];
      if (cg.mode === 'single') state.chips[key] = [tag];
      else if (!arr.includes(tag)) state.chips[key] = [...arr, tag];
      notify();
      return true;
    },
    removeCustomChip(cg, zoneId, tag) {
      state.customChips[cg.id] = (state.customChips[cg.id] || []).filter(x => x !== tag);
      // 同步从所有激活列表移除
      Object.keys(state.chips).forEach(k => {
        if (k === cg.id || k.startsWith(`${cg.id}:`)) {
          state.chips[k] = state.chips[k].filter(x => x !== tag);
        }
      });
      notify();
    },

    resetAll() {
      const fresh = structuredClone(initial);
      Object.assign(state.gauges, fresh.gauges);
      Object.assign(state.counters, fresh.counters);
      Object.assign(state.tracks, fresh.tracks);
      state.chips = fresh.chips;
      state.customChips = fresh.customChips;
      notify();
    },

    // 计算与初始态的差异（用于 SillyTavern 变更提示）
    getDiffs() {
      const diffs = [];
      ZONES.forEach(z => {
        z.gauges.forEach(g => {
          if (state.gauges[g.id] !== initial.gauges[g.id]) {
            diffs.push(`${z.name}·${g.name}: ${initial.gauges[g.id]}→${state.gauges[g.id]}%`);
          }
        });
        if (z.counter && state.counters[z.counter.id] !== initial.counters[z.counter.id]) {
          diffs.push(`${z.name}·${z.counter.name}: ${initial.counters[z.counter.id]}→${state.counters[z.counter.id]}`);
        }
      });
      TRACKS.forEach(t => {
        if (state.tracks[t.id] !== initial.tracks[t.id]) {
          diffs.push(`${t.name}: ${t.levels[initial.tracks[t.id]]}→${t.levels[state.tracks[t.id]]}`);
        }
      });
      CHIP_GROUPS.forEach(cg => {
        if (cg.zone === 'BY_ZONE') {
          ZONES.forEach(z => {
            const k = `${cg.id}:${z.id}`;
            const a = (initial.chips[k] || []).join(',');
            const b = (state.chips[k] || []).join(',');
            if (a !== b) diffs.push(`${z.name}·${cg.name}: [${state.chips[k].join(' / ') || '无'}]`);
          });
        } else {
          const a = (initial.chips[cg.id] || []).join(',');
          const b = (state.chips[cg.id] || []).join(',');
          if (a !== b) diffs.push(`${cg.name}: [${state.chips[cg.id].join(' / ') || '无'}]`);
        }
      });
      return diffs;
    },

    // 导出 SillyTavern 友好的状态摘要文本
    exportSTPrompt() {
      const lines = [`[角色躯壳状态 · ${state.characterName}]`];
      const globalTags = [];
      CHIP_GROUPS.filter(c => c.zone === 'ALL').forEach(cg => {
        const vals = state.chips[cg.id] || [];
        if (vals.length) globalTags.push(`${cg.name}:${vals.join('/')}`);
      });
      if (globalTags.length) lines.push(`• 基线词条：${globalTags.join(' | ')}`);

      // 按部位汇总
      ZONES.forEach(z => {
        const zTracks = TRACKS.filter(t => t.zone === z.id);
        const parts = [];
        zTracks.forEach(t => {
          const lv = state.tracks[t.id];
          if (lv > 0 || t.id === 't_mind_commonsense' || t.id === 't_c_uterus_hold') {
            parts.push(`${t.name}=${t.levels[lv]}(${lv + 1}/${t.levels.length})`);
          }
        });
        const zChips = [];
        CHIP_GROUPS.forEach(cg => {
          if (cg.zone === z.id) {
            const v = state.chips[cg.id] || [];
            if (v.length) zChips.push(`${cg.name}:${v.join('/')}`);
          } else if (cg.zone === 'BY_ZONE') {
            const v = state.chips[`${cg.id}:${z.id}`] || [];
            if (v.length) zChips.push(`${cg.name}:${v.join('/')}`);
          }
        });
        if (parts.length || zChips.length) {
          lines.push(`• ${z.name}：${[...parts, ...zChips].join('；')}`);
        }
      });
      return lines.join('\n');
    },

    // 古代魔导实验手稿体摘要（SillyTavern 叙事沉浸彩蛋）
    exportCodexLog() {
      const count = state.counters.c_all || 0;
      const mindLv = TRACKS.find(t => t.id === 't_mind_commonsense');
      const wombLv = TRACKS.find(t => t.id === 't_c_uterus_hold');
      const stomachLv = TRACKS.find(t => t.id === 't_stomach_hold');
      const statusTags = (state.chips.cg_status || []).join('、') || '平稳';
      const bodyType = (state.chips.cg_bodytype || [])[0] || '常规';
      const marks = [];
      ZONES.forEach(z => {
        const m = state.chips[`cg_mark:${z.id}`] || [];
        if (m.length) marks.push(`${z.name}留有「${m.join('、')}」`);
      });
      const lines = [
        `【魔导躯壳观测录 · 第 ${count} 次记档】`,
        `受试体代号：${state.characterName}（体型：${bodyType}；表层敏感 ${state.gauges.g_all_arousal}% / 负荷 ${state.gauges.g_all_fatigue}%）。`,
        `当前外显状态呈「${statusTags}」。`,
        `• 脑域内视：常识覆写处于「${mindLv.levels[state.tracks[mindLv.id]]}」阶——${mindLv.hints[state.tracks[mindLv.id]]}`,
        `• 腹腔内视：胃部容积录为「${stomachLv.levels[state.tracks[stomachLv.id]]}」阶；盆腔子宫呈「${wombLv.levels[state.tracks[wombLv.id]]}」态。`
      ];
      if (marks.length) lines.push(`• 外显痕迹：${marks.join('；')}。`);
      const diffs = this.getDiffs();
      if (diffs.length) lines.push(`• 本次朱砂补录（${diffs.length} 项）：${diffs.join('；')}。`);
      return lines.join('\n');
    },

    exportJSON() {
      return JSON.stringify({
        character: state.characterName,
        updatedAt: new Date().toISOString(),
        gauges: state.gauges,
        counters: state.counters,
        tracks: Object.fromEntries(TRACKS.map(t => [t.id, { name: t.name, level: state.tracks[t.id], label: t.levels[state.tracks[t.id]] }])),
        chips: state.chips,
        customChips: state.customChips
      }, null, 2);
    }
  };
}
