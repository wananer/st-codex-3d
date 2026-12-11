// 状态分层规格（STATE_LAYER_SPEC.md · 完整新版）
// 覆盖：三面底层数据 + 8.3 六类意图 74 个人模式 & 10 世界开关 + 第十节五个玩家板块（简历/身体/背包/心理/服饰）+ 10.6 实时交叉重算 + 10.7 UI 呈现规则

import { ZONES, SUB_HOTSPOTS, TRACKS, CHIP_GROUPS, XRAY_REGISTRY } from './data.js';

export { ZONES, SUB_HOTSPOTS, TRACKS, CHIP_GROUPS, XRAY_REGISTRY };

export const HYPNO_STRENGTH = {
  1: { name: '轻', judge: '改一时一处读数，本人无感', unlock: '时间 / 提醒 / 一次触碰', color: '#1e4e79' },
  2: { name: '中', judge: '改一段体验，能察觉反常', unlock: '反证一次 / 换方式 / 独处', color: '#2b6cb0' },
  3: { name: '重', judge: '改行为与选择，自认合理', unlock: '关键反证 / 断供 / 当面指出', color: '#9a6b16' },
  4: { name: '极', judge: '改认知，会为新认知辩护', unlock: '身份级证据 / 旧文件对证', color: '#b45309' },
  5: { name: '绝', judge: '改前提，连解释都觉得多余', unlock: '特定人在场对证，否则永久', color: '#9e2a2b' }
};

// 六类魔导暗示意图
export const HYPNO_INTENTS = [
  { id: 'agree',    name: '令其应允', ask: '收束拒绝权，引导顺从与指令执行' },
  { id: 'want',     name: '令其渴求', ask: '放大感官、反射、容纳与本能驱力' },
  { id: 'accept',   name: '令其认下', ask: '偏移价值评判、身份归属与羞耻底线' },
  { id: 'misrem',   name: '令其错忆', ask: '改写过往印象、因果脉络与时间感知' },
  { id: 'unctrl',   name: '令其失控', ask: '接管表层神情、声线、步履与躯体节律' },
  { id: 'unseen',   name: '令其不觉', ask: '剥离事件分量，令所行之事不入其心账' }
];

// 尚未定档的深层概念草稿
export const UNSEEN_CONCEPTS = [
  { name: '现实权重剥离', dir: '事情确实发生过，但在她心里的分量被压至近乎为零', diff: '并非削弱感受，而是直接抹平这件事在她心中的轻重' },
  { name: '在场即应允', dir: '只要身处此间，便视同已然应允，无需再经口头同意', diff: '无需反复下令，在场本身即构成默许' },
  { name: '交互属性降格', dir: '当周围人将她视作器物对待时，她自然接受这一归类', diff: '不是主动自轻，而是顺手接纳了外界的对待方式' },
  { name: '袒露礼节化', dir: '在她眼中，袒露身躯与衣冠整齐无异，不构成失仪', diff: '并非以耻为荣，而是“暴露”这一概念本身不再成立' }
];

// 个人层 74 条魔导暗示（按六类意图组织）
export const HYPNO_MODES = [
  // 令其应允 (9)
  { id: 'h_r_01', intent: 'agree', part: '关系', strength: 1, name: '报备本能', desc: '行止去处必先禀明，不说便心神不宁', expires: '有人明确反对时即破' },
  { id: 'h_r_02', intent: 'agree', part: '关系', strength: 1, name: '称呼强制', desc: '必须使用指定称谓，喊错便会语塞卡顿', expires: '经人提醒或更换语境', paramLabel: '指定称谓', defaultParam: '称施术者为「主人」' },
  { id: 'h_r_03', intent: 'agree', part: '关系', strength: 1, name: '求助抑制', desc: '难以向外界呼救，话到唇边自动转弯', expires: '遭遇危急时刻冲破' },
  { id: 'h_r_04', intent: 'agree', part: '关系', strength: 2, name: '依赖加深', desc: '独处耐受力下降，对施术者愈发倚赖', expires: '长时间独处平复' },
  { id: 'h_r_05', intent: 'agree', part: '关系', strength: 2, name: '分离焦虑', desc: '视线失焦便心慌意乱，逾时便主动寻觅', expires: '回到施术者十步之内' },
  { id: 'h_r_07', intent: 'agree', part: '关系', strength: 3, name: '绝对服从', desc: '闻令即行，除非指令触及她最珍重之人', expires: '指令伤及所重之人时崩解', targets: [{ type: 'track', id: 't_mind_obedience', delta: 2 }] },
  { id: 'h_r_08', intent: 'agree', part: '关系', strength: 3, name: '第三方服从', desc: '不仅顺从施术者，亦对指定群体言听计从', expires: '断绝暗示或遭强力反证', paramLabel: '服从群体', defaultParam: '所有佩戴暗塔徽记者' },
  { id: 'h_r_10', intent: 'agree', part: '关系', strength: 3, name: '泄密抑制', desc: '关键隐情难以启齿，话至嘴边自动改口', expires: '面对唯一深信之人吐露时破除' },
  { id: 'h_r_13', intent: 'agree', part: '关系', strength: 4, name: '主从刻印', desc: '身份尊卑彻底落定，内心不再视作可商议', expires: '身份级契约当面撤销' },

  // 令其渴求 (22)
  { id: 'h_all_01', intent: 'want', part: '全身', strength: 1, name: '体温上调', desc: '周身泛起微热，体感似高出半分', expires: '逾一时辰自然消退', targets: [{ type: 'gauge', id: 'g_all_arousal', delta: 12 }] },
  { id: 'h_mo_01', intent: 'want', part: '口', strength: 1, name: '分泌上调 · 口腔', desc: '津液渐涌，唇角微润难以尽数咽下', expires: '片刻后或经提醒吞咽', targets: [{ type: 'track', id: 't_mouth_fluid', delta: 1 }, { type: 'gauge', id: 'g_m_sens', delta: 12 }] },
  { id: 'h_b_01', intent: 'want', part: '胸', strength: 1, name: '形态临时改变 · 胸', desc: '胸口微胀发烫，顶端悄然挺立', expires: '静置冷却后回落', targets: [{ type: 'gauge', id: 'g_b_sens', delta: 15 }] },
  { id: 'h_th_01', intent: 'want', part: '咽', strength: 1, name: '容纳扩张 · 咽喉', desc: '咽峡放松，深处容纳度临时抬升一阶', expires: '片刻后或经提醒回神', xray: 'throat', targets: [{ type: 'track', id: 't_throat_hold', delta: 1 }] },
  { id: 'h_c_01', intent: 'want', part: '盆腔', strength: 1, name: '容纳扩张 · 前腔/后庭', desc: '盆腔内壁松软舒展，容纳度临时抬升一阶', expires: '静置冷却后回落', xray: 'uterus', targets: [{ type: 'track', id: 't_c_front_hold', delta: 1 }, { type: 'track', id: 't_c_back_hold', delta: 1 }, { type: 'track', id: 't_c_uterus_hold', delta: 1 }] },
  { id: 'h_c_02', intent: 'want', part: '盆腔', strength: 1, name: '分泌上调 · 前腔/后庭', desc: '盆腔由干转润，分泌悄然增加', expires: '静置冷却后回落', xray: 'pelvis_deep', targets: [{ type: 'track', id: 't_c_front_fluid', delta: 1 }, { type: 'track', id: 't_c_back_fluid', delta: 1 }] },
  { id: 'h_all_04', intent: 'want', part: '全身', strength: 2, name: '感官敏化', desc: '全身肌肤感知放大，各处感度抬升一阶', expires: '独处平复或遭现实反证', targets: [{ type: 'gauge', id: 'g_all_arousal', delta: 24 }, { type: 'track', id: 't_skin_sense', delta: 1 }, { type: 'track', id: 't_chest_sens', delta: 1 }, { type: 'track', id: 't_waist_sens', delta: 1 }] },
  { id: 'h_all_05', intent: 'want', part: '全身', strength: 2, name: '触觉幻影', desc: '即便无人近身，肌肤仍似持续被轻抚', expires: '亲眼确认无触碰即破', targets: [{ type: 'gauge', id: 'g_all_arousal', delta: 16 }] },
  { id: 'h_all_06', intent: 'want', part: '全身', strength: 2, name: '体味改变', desc: '周身气息转为指定暗香', expires: '沐浴更衣或独处消散', paramLabel: '指定气息', defaultParam: '甜腻白麝香混微弱玫瑰味' },
  { id: 'h_b_02', intent: 'want', part: '胸', strength: 2, name: '分泌上调 · 胸', desc: '胸部受暗示催动，由无转渗', expires: '停止刺激并独处平复', targets: [{ type: 'track', id: 't_chest_fluid', delta: 2 }] },
  { id: 'h_th_02', intent: 'want', part: '咽', strength: 2, name: '使用度回溯 · 咽喉', desc: '咽喉唤起陌生惯性，宛若久经驯熟', expires: '独处回神或察觉反常', xray: 'throat', targets: [{ type: 'track', id: 't_throat_use', delta: 1 }] },
  { id: 'h_c_03', intent: 'want', part: '盆腔', strength: 2, name: '失禁阈值下调', desc: '自控防线显著松动，稍受压迫便难忍耐', expires: '忍耐越过底线后消散', xray: 'pelvis_deep', targets: [{ type: 'track', id: 't_c_squirt', delta: 1 }] },
  { id: 'h_c_04', intent: 'want', part: '盆腔', strength: 2, name: '绝顶阈值下调', desc: '承受上限骤降，稍加触动便逼近溃散', expires: '独处冷却后恢复', targets: [{ type: 'gauge', id: 'g_c_sens', delta: 22 }, { type: 'track', id: 't_c_front_sens', delta: 1 }] },
  { id: 'h_all_07', intent: 'want', part: '全身', strength: 3, name: '痛觉转译', desc: '细微刺痛在感知中翻转为酥麻快意', expires: '见血、骨裂或昏厥时即刻失效', targets: [{ type: 'track', id: 't_tolerance', delta: 1 }] },
  { id: 'h_all_08', intent: 'want', part: '全身', strength: 3, name: '定点锚定', desc: '唯有特定手法能唤起反馈，其余触碰皆如无物', expires: '改换另一种触碰方式', paramLabel: '锚定手法', defaultParam: '唯独耳后轻吻与指尖划过腰窝有效' },
  { id: 'h_all_09', intent: 'want', part: '全身', strength: 3, name: '条件反射', desc: '闻及特定铃音或字句，躯壳便先于思考进入预备', expires: '断绝暗示并遭关键反证', paramLabel: '触发信号 → 反应', defaultParam: '轻摇银铃 → 呼吸紊乱、双膝微软' },
  { id: 'h_mo_03', intent: 'want', part: '口', strength: 3, name: '渴求植入', desc: '唇舌生出难以按捺的焦渴驱力', expires: '断绝供应并冷静自持', paramLabel: '渴求对象', defaultParam: '执事亲手递来的温热蜜水', targets: [{ type: 'track', id: 't_mouth_sens', delta: 1 }] },
  { id: 'h_b_03', intent: 'want', part: '胸', strength: 3, name: '嗅觉绑定', desc: '将施术者气息深植为唯一安心锚点', expires: '长期隔离淡化' },
  { id: 'h_c_05', intent: 'want', part: '盆腔', strength: 3, name: '使用度回溯', desc: '躯壳涌现虚假熟稔感，仿佛早已历过无数次', expires: '遭遇明确事实反证', targets: [{ type: 'track', id: 't_c_front_use', delta: 2 }] },
  { id: 'h_c_06', intent: 'want', part: '盆腔', strength: 3, name: '不应期取消', desc: '余波连绵不绝，高潮后不落谷底', expires: '体力耗尽或断绝刺激', targets: [{ type: 'gauge', id: 'g_c_sens', delta: 18 }] },
  { id: 'h_all_10', intent: 'want', part: '全身', strength: 4, name: '余韵延长', desc: '极乐余韵长时间滞留高位，久久不散', expires: '遭遇强烈现实对证', targets: [{ type: 'gauge', id: 'g_all_arousal', delta: 30 }] },
  { id: 'h_c_07', intent: 'want', part: '盆腔', strength: 4, name: '周期 · 排卵被控', desc: '生理节律受魔导暗示牵引而偏移', expires: '经脉诊查或周期实证', paramLabel: '改写周期', defaultParam: '持续维持在易感排卵期', xray: 'uterus', targets: [{ type: 'track', id: 't_c_uterus_hold', delta: 2 }] },

  // 令其认下 (21)
  { id: 'h_p_01', intent: 'accept', part: '心理', strength: 1, name: '羞耻阈值整体下调', desc: '整条羞耻底线悄然下移，寻常窘迫不再刺耳', expires: '经人提醒或转换场合', xray: 'brain' },
  { id: 'h_p_02', intent: 'accept', part: '心理', strength: 1, name: '才能错觉', desc: '笃信自己擅长或完全不会某项技艺', expires: '亲手尝试验证即破', paramLabel: '错觉内容', defaultParam: '坚信自己毫无反抗与逃离之力' },
  { id: 'h_p_03', intent: 'accept', part: '心理', strength: 2, name: '审美倒转', desc: '将粗陋视作雅致，异味亦觉芬芳', expires: '旁人点破反证一次' },
  { id: 'h_p_04', intent: 'accept', part: '心理', strength: 2, name: '道德 · 宗教许可', desc: '坚信所行之事已蒙圣谕允准', expires: '对照教典或神职反证' },
  { id: 'h_r_06', intent: 'accept', part: '关系', strength: 2, name: '占有欲植入', desc: '心底生出强烈的独占执念', expires: '遭现实反证一次' },
  { id: 'h_p_06', intent: 'accept', part: '心理', strength: 3, name: '自我叙述改写', desc: '深信自己仍如初见般清白无瑕', expires: '目睹无可辩驳之实证', paramLabel: '改写叙述', defaultParam: '坚信自己从未经历过深层核验', memoryImpact: 14, xray: 'brain' },
  { id: 'h_p_08', intent: 'accept', part: '心理', strength: 3, name: '常识裂缝', desc: '开始怀疑既有常识本身存有破绽，防线松动', expires: '被旁人当面指出反常', xray: 'brain', targets: [{ type: 'track', id: 't_mind_commonsense', delta: 1 }] },
  { id: 'h_p_11', intent: 'accept', part: '心理', strength: 3, name: '羞耻延迟', desc: '当下浑然不觉羞赧，事后独处才如潮水涌来', expires: '时辰推移后自行发作' },
  { id: 'h_r_09', intent: 'accept', part: '关系', strength: 3, name: '竞争心植入', desc: '见他人靠近便本能争胜，不论原意', expires: '被当面指出异样' },
  { id: 'h_r_11', intent: 'accept', part: '关系', strength: 3, name: '惩罚期待', desc: '久不受责反而心神不定，隐隐期盼管束', expires: '遭遇关键现实反证' },
  { id: 'h_p_12', intent: 'accept', part: '心理', strength: 4, name: '名字遗忘', desc: '一时记不起原本真名，仿佛本无此称', expires: '亲眼见到身份文书或旧日亲笔', xray: 'brain' },
  { id: 'h_p_13', intent: 'accept', part: '心理', strength: 4, name: '身份置换', desc: '发自内心认作自己是另一个人', expires: '出示身份实证并当面对质', paramLabel: '置换身份', defaultParam: '自认为观测台世袭侍女', xray: 'brain' },
  { id: 'h_p_14', intent: 'accept', part: '心理', strength: 4, name: '价值倒转', desc: '荣辱尺度彻底翻转，以顺从失仪为荣', expires: '归返旧日机构或被当面指破', xray: 'brain' },
  { id: 'h_p_15', intent: 'accept', part: '心理', strength: 4, name: '公开私密倒错', desc: '该遮掩之处坦然示人，该坦荡之事反倒藏掖', expires: '当面身份级反证' },
  { id: 'h_p_16', intent: 'accept', part: '心理', strength: 4, name: '人格切换', desc: '言谈举止整体换作另一副性情', expires: '被高声直呼原本真名', paramLabel: '切换人格', defaultParam: '天真黏人、毫无戒心的娇柔少女', xray: 'brain' },
  { id: 'h_p_17', intent: 'accept', part: '心理', strength: 5, name: '常识置换', desc: '将荒诞失格之事视作天经地义的日常', expires: '连续三次被人当面指破反常', paramLabel: '置换常识', defaultParam: '接受身体核验与记录如同每日晨祷', xray: 'brain', targets: [{ type: 'track', id: 't_mind_commonsense', delta: 2 }] },
  { id: 'h_p_18', intent: 'accept', part: '心理', strength: 5, name: '常识植入', desc: '将虚构规则深植进幼年记忆，无旧识对证近乎永恒', expires: '与血亲或幼时玩伴当面对证', paramLabel: '植入记忆/规则', defaultParam: '自幼便在观测台受教，视服从执事为家训', memoryImpact: 22, irreversibleWhile: '无旧识对证即永久', xray: 'brain', targets: [{ type: 'track', id: 't_mind_commonsense', delta: 2 }] },
  { id: 'h_p_19', intent: 'accept', part: '心理', strength: 5, name: '法理豁免认知', desc: '深信世俗律法不再约束自身', expires: '权威当面对证裁决' },
  { id: 'h_p_20', intent: 'accept', part: '心理', strength: 5, name: '年龄错觉', desc: '自认仍停留在十七岁，言行随之全然改变', expires: '旧日文书与熟人共同对证' },
  { id: 'h_r_14', intent: 'accept', part: '关系', strength: 5, name: '财产感 · 物格', desc: '将自身视作归属他人的藏品而非独立之人', expires: '关键挚亲当面对证唤醒' },
  { id: 'h_r_15', intent: 'accept', part: '关系', strength: 5, name: '社交圈隔离', desc: '旧日人脉在心海中淡去，不再想起向外求助', expires: '旧友亲临当面对证' },

  // 令其错忆 (7)
  { id: 'h_p_05', intent: 'misrem', part: '心理', strength: 2, name: '时间感钝化', desc: '不知光阴流逝几许，仿佛只过片刻', expires: '瞥见怀表钟鸣或听人报时即破' },
  { id: 'h_p_07', intent: 'misrem', part: '心理', strength: 3, name: '记忆补写', desc: '在过往履历中凭空添入一段未曾发生之经历', expires: '对照书面记录拆穿', paramLabel: '补写片段', defaultParam: '记起昨晚系自己主动敲开静室之门', memoryImpact: 16, xray: 'brain' },
  { id: 'h_p_09', intent: 'misrem', part: '心理', strength: 3, name: '责任转移', desc: '将主动行过之事错记为遭人胁迫', expires: '被当面指出矛盾' },
  { id: 'h_p_10', intent: 'misrem', part: '心理', strength: 3, name: '因果倒置', desc: '将“被迫承受”在回忆里改写为“心甘情愿”', expires: '遭遇关键实证反驳' },
  { id: 'h_m_07', intent: 'misrem', part: '头面', strength: 3, name: '梦中接收', desc: '沉睡间悄然写入念头，醒后误以为出自本心', expires: '遭遇关键反证', paramLabel: '植入念头', defaultParam: '醒来后觉得理应主动向执事请安' },
  { id: 'h_m_08', intent: 'misrem', part: '头面', strength: 4, name: '时间断层', desc: '某段记忆被生生剜去，本人无法自行补全', expires: '对照旧录或物证还原', paramLabel: '剜去时段', defaultParam: '今晨钟鸣后半个时辰内的全部经过', memoryImpact: 20, xray: 'brain' },
  { id: 'h_p_21', intent: 'misrem', part: '心理', strength: 5, name: '人物抹除', desc: '某人的身影从她的记忆里彻底淡出抹平', expires: '本人当面现身对证', paramLabel: '抹除对象', defaultParam: '白塔导师的音容与旧日教诲', memoryImpact: 24, xray: 'brain' },

  // 令其失控 (15)
  { id: 'h_m_01', intent: 'unctrl', part: '头面', strength: 1, name: '表情冻结', desc: '面容定格于单一神情，难露破绽', expires: '受轻拍或惊动即解', paramLabel: '锁定神情', defaultParam: '温和克制的浅笑', touchesSurface: true },
  { id: 'h_m_02', intent: 'unctrl', part: '头面', strength: 1, name: '呼吸声外露', desc: '急促呼吸与细碎气音再难遮掩', expires: '经提醒刻意调息', touchesSurface: true },
  { id: 'h_all_02', intent: 'unctrl', part: '全身', strength: 1, name: '声音改调', desc: '嗓音不自觉转软，句尾裹挟微弱气音', expires: '经提醒或更换语境', touchesSurface: true },
  { id: 'h_all_03', intent: 'unctrl', part: '全身', strength: 1, name: '疲劳屏蔽', desc: '倦意被强行压平，浑然不觉躯壳透支', expires: '熟睡一觉后消散', targets: [{ type: 'gauge', id: 'g_all_fatigue', delta: -18 }] },
  { id: 'h_w_01', intent: 'unctrl', part: '腰腹', strength: 1, name: '肌张力丧失', desc: '腰膝发软难以久立，旁人一眼可察', expires: '经人搀扶歇息片刻', touchesSurface: true, targets: [{ type: 'gauge', id: 'g_w_sens', delta: 18 }] },
  { id: 'h_uv_01', intent: 'unctrl', part: '臀腿', strength: 1, name: '步态改变', desc: '迈步间姿态微滞，显露难以掩饰的异样', expires: '刻意放缓步履矫正', touchesSurface: true, targets: [{ type: 'gauge', id: 'g_u_sens', delta: 14 }, { type: 'gauge', id: 'g_v_sens', delta: 14 }] },
  { id: 'h_f_01', intent: 'unctrl', part: '足', strength: 1, name: '无意识跟随', desc: '不问去向，双足便顺着指引自行迈步', expires: '被高声叫停或伸手拦阻', targets: [{ type: 'gauge', id: 'g_f_sens', delta: 15 }] },
  { id: 'h_m_03', intent: 'unctrl', part: '头面', strength: 2, name: '平然状态', desc: '即便身躯正受拨弄，面容依旧静如止水', expires: '遭现实反证打破平静', touchesSurface: true },
  { id: 'h_m_04', intent: 'unctrl', part: '头面', strength: 2, name: '失语', desc: '喉间可出气音，却吐不出完整词句', expires: '改用书写或手势打断', touchesSurface: true },
  { id: 'h_m_05', intent: 'unctrl', part: '头面', strength: 2, name: '入睡引导', desc: '一闻低语便困意上涌，意识迅速沉降', expires: '受强声或冷触唤醒' },
  { id: 'h_mo_02', intent: 'unctrl', part: '口', strength: 2, name: '语言清洗', desc: '特定字眼自口中抹去，改以指定称呼替代', expires: '经人当面反证纠正', paramLabel: '禁词 → 替词', defaultParam: '「不要」→「请继续」' },
  { id: 'h_w_02', intent: 'unctrl', part: '腰腹', strength: 2, name: '呼吸心率被控', desc: '闻及口令便不由自主急喘，心跳加速', expires: '独处静坐平复', touchesSurface: true, targets: [{ type: 'track', id: 't_waist_sens', delta: 1 }] },
  { id: 'h_uv_02', intent: 'unctrl', part: '臀腿', strength: 2, name: '姿态固化', desc: '定格于站、坐或跪姿，未得松口难动分毫', expires: '被外力强行扳动身姿', paramLabel: '固化姿势', defaultParam: '双手背负、端正跪坐' },
  { id: 'h_m_06', intent: 'unctrl', part: '头面', strength: 3, name: '人偶化', desc: '神思放空，唯余执行指令而无自主回应', expires: '当面呼喝打断或断绝维持', touchesSurface: true, targets: [{ type: 'track', id: 't_mind_obedience', delta: 2 }] },
  { id: 'h_r_12', intent: 'unctrl', part: '关系', strength: 3, name: '共感联结', desc: '施术者的痛楚与快意隔空传导至其身', expires: '相距逾一里自动断绝' },

  // 令其不觉 · 逆向封存与感知屏蔽 (3)
  { id: 'h_u_08', intent: 'unseen', part: '心理', strength: 4, name: '底质封存 · 心智', desc: '将已形成的高阶顺从与常识覆写临时压回清白抗拒表象，解除后即刻回弹', paramLabel: '封存表象', defaultParam: '压回清白抗拒态，本人深信自己从未屈服', xray: 'brain', targets: [{ type: 'track', id: 't_mind_commonsense', delta: -3 }, { type: 'track', id: 't_mind_obedience', delta: -3 }] },
  { id: 'h_u_09', intent: 'unseen', part: '全身', strength: 4, name: '底质封存 · 躯壳', desc: '临时压制深层开发与高敏反应，令躯壳暂呈未开发之常态，解除后瞬间回弹', paramLabel: '封存表象', defaultParam: '压制感官与开发记忆，暂呈寻常清白体况', targets: [{ type: 'gauge', id: 'g_all_arousal', delta: -35 }, { type: 'track', id: 't_c_front_use', delta: -3 }, { type: 'track', id: 't_c_front_sens', delta: -2 }, { type: 'track', id: 't_skin_sense', delta: -2 }] },
  { id: 'h_u_10', intent: 'unseen', part: '全身', strength: 4, name: '改造盲视', desc: '屏蔽对体内永久改造与深层异变的自感，深信自身躯壳完好无损', paramLabel: '屏蔽范围', defaultParam: '无视体内一切移植与嵌装，直至触发解除或当面拆穿', xray: 'brain' },
  { id: 'h_u_11', intent: 'unseen', part: '全身', strength: 4, name: '感觉遮断', desc: '截断主观触觉与快感回传，身体照常承接开发、抽搐或潮吹，但本人毫无察觉，仍按日常行事', paramLabel: '遮断范围与体表反应', defaultParam: '遮断全身触碰与快感，高潮抽搐与濡湿照常发生，但本人浑然不觉', touchesSurface: true, xray: 'brain' },
  { id: 'h_u_12', intent: 'unseen', part: '全身', strength: 3, name: '感官滞后 · 解除回涌', desc: '屏蔽解除后，先前被截断的感官、透支与身体异样按指定节奏涌回意识（可先置入潜伏态待解除时唤醒）', paramLabel: '回涌节奏', defaultParam: '缓慢发觉不对劲：走动坐卧间渐感衣下濡湿、双腿发软与体内陌生异样', xray: 'brain' }
];

// 常世法则 (10)
export const WORLD_SWITCHES = [
  { id: 'sw_cmn04', strength: 2, name: '道具合法化', desc: '特定器物在外界口径中不算淫具', paramLabel: '指定器物', defaultParam: '银质项圈与魔导震动印视作医疗法器' },
  { id: 'sw_cmn05', strength: 2, name: '声响充耳不闻', desc: '隔壁的异常声响不被旁人当成声音' },
  { id: 'sw_cmn09', strength: 2, name: '传闻定向', desc: '流言蜚语只往指定方向流动', paramLabel: '流言口径', defaultParam: '对外皆传其正在静室潜心抄录典籍' },
  { id: 'sw_cmn10', strength: 2, name: '时间感知豁免', desc: '经过的时长在外界判定中不算数' },
  { id: 'sw_cmn01', strength: 3, name: '公开场合合理化', desc: '在旁人面前进行也不算出格' },
  { id: 'sw_cmn02', strength: 3, name: '亲密行为日常化', desc: '拥抱接吻等同于普通打招呼' },
  { id: 'sw_cmn08', strength: 3, name: '集体默契', desc: '所有人都知道但都默契不说破' },
  { id: 'sw_cmn03', strength: 4, name: '裸体常态区', desc: '区域内裸体为默认着装，穿衣反常', paramLabel: '生效区域', defaultParam: '观测台静室及内廊全境' },
  { id: 'sw_cmn06', strength: 4, name: '记录自动抹除', desc: '监控、卷宗与台账会自动消失' },
  { id: 'sw_cmn07', strength: 4, name: '身份落差消失', desc: '主仆与贵贱的界线不再成立' }
];

// 10.5 脱衣模拟层级定义（实时计算哪些里值转表）
export const UNDRESS_STAGES = [
  {
    level: 0, id: 'dressed', label: '着装整齐',
    outfitDesc: '白塔长袍·领口系紧',
    reveals: []
  },
  {
    level: 1, id: 'coat_off', label: '脱外套',
    outfitDesc: '褪去外袍（仅余贴身衬裙）',
    reveals: ['手臂痕迹', '颈部项圈印/吻痕', '锁骨泛红']
  },
  {
    level: 2, id: 'top_off', label: '脱上衣',
    outfitDesc: '上身袒露（衣襟大敞）',
    reveals: ['手臂痕迹', '颈部项圈印', '胸部形态/感度反应', '上身束具与身饰(乳环)', '腰腹发光魔纹', '背包·衣内夹层暴露']
  },
  {
    level: 3, id: 'bottom_off', label: '脱裙裤',
    outfitDesc: '下身袒露（裙摆褪去）',
    reveals: ['手臂与颈部痕迹', '胸部形态与束具', '腿部痕迹与步态异常', '下身亵衣/代穿状态', '衣内夹层全部暴露']
  },
  {
    level: 4, id: 'nude', label: '全脱 / 换衣',
    outfitDesc: '完全袒露（无遮蔽物）',
    reveals: ['全部身体形态与开发度表征', '全部遮盖痕迹转表', '盆腔外显形态与分泌', '全部束缚/身饰/烙印', '背包衣内藏物全转表']
  }
];

export const MARK_VISIBILITY = [
  { id: 'visible', label: '可见部位（表）', short: '表·可见' },
  { id: 'covered', label: '遮盖部位（半公开）', short: '半·遮盖' },
  { id: 'internal', label: '体内（永远里层）', short: '里·体内' }
];

// 三段式知情度（承接“未知 → 起疑 → 已知”渐变演出）
export const AWARENESS_LEVELS = ['未知', '起疑', '已知'];

// 确定性生理周期与魔导淫纹引擎配置
export const PHYSIO_CONFIG = {
  phases: [
    { name: '经期',   range: [1, 5],   factor: 0.08, cue: '小腹微坠易倦，言行偏克制怕冷' },
    { name: '卵泡期', range: [6, 12],  factor: 0.9,  cue: '精力回升，思绪清明平稳' },
    { name: '排卵期', range: [13, 16], factor: 10.0, cue: '感官敏锐、易受亲近牵引，受孕率骤升' },
    { name: '黄体期', range: [17, 28], factor: 0.15, cue: '易疲倦、情绪偏敏感易起波澜' }
  ],
  traits: {
    '普通': { mult: 1.0 },
    '易孕': { mult: 1.45 },
    '难孕': { mult: 0.45 },
    '不孕': { mult: 0 }
  },
  rates: {
    realistic: { label: '写实 0.5×', mult: 0.5 },
    standard:  { label: '标准 1.0×', mult: 1.0 },
    erotic:    { label: '浓厚 2.0×', mult: 2.0 }
  },
  gestationStages: ['未孕', '疑似着床', '确认期', '初期反应', '孕中期', '孕晚期'],
  gestationCues: {
    '未孕': '',
    '疑似着床': '体内微有燥热异样，尚未显形；本人未察觉时言行如常',
    '确认期': '偶感轻度乏力或小腹微闷；起疑或已知时会下意识护腹留力',
    '初期反应': '易倦嗜睡、对气味敏感反胃，心绪起伏加大',
    '孕中期': '小腹渐显、腰带收紧，步态与重心悄然变化',
    '孕晚期': '腹隆沉重、易疲惫喘息，行动明显受限'
  },
  tattooStyles: {
    '无':   '未刻印',
    '开花': '花蕾蔓藤孕育向（放大排卵与着床倾向）',
    '堕落': '黑桃棘纹留存向（放大快感滞留与敏锐度）',
    '圣翼': '光羽圣徽温顺向（柔化抗拒与羞耻底线）',
    '隶属': '心锁缠链顺从向（强化口令响应与服从）'
  }
};

// AI 极简行级增量更新协议（供 SillyTavern 自动同步使用，剥离后零历史 Token 污染）
export const DELTA_CONTRACT_PROMPT = [
  '【状态自动同步协议】若本轮剧情引起角色状态实质变化，请在回复最末尾附极简标签 <状态变动>...</状态变动>（无变化则完全省略；单行一项，严禁输出无关字段）：',
  '可选行：负荷=+10或65｜敏感=+15或80｜衣装=着装整齐/脱外套/脱上衣/脱裙裤/全脱｜濡湿=描述｜唤醒暗示=名称｜解除暗示=名称｜潜伏暗示=名称｜暴露=知情者|事项|途径｜推进天数=1｜本轮内射=少量/常量/大量｜淫纹=样式,+1（每次最多升1级）｜知情=未知/起疑/已知｜在场=是/否（多角色可用 [人物.姓名] 开头）。'
].join('\n');

// 纯函数：解析 AI 回复中的 <状态变动>...</状态变动> 为结构化指令组
export function parseDeltaBlock(text) {
  if (!text || typeof text !== 'string') return [];
  const matches = [...text.matchAll(/<状态变动>([\s\S]*?)<\/状态变动>/g)];
  if (!matches.length) return [];
  const groups = [];
  matches.forEach(m => {
    let cur = { charName: null, ops: [] };
    groups.push(cur);
    m[1].split(/\r?\n/).forEach(rawLine => {
      const line = rawLine.trim();
      if (!line) return;
      const charMatch = line.match(/^\[(?:人物|角色|监测人物)[.·:：](.+?)\]$/);
      if (charMatch) {
        cur = { charName: charMatch[1].trim(), ops: [] };
        groups.push(cur);
        return;
      }
      const kv = line.match(/^([^=＝:：]+?)\s*[=＝:：]\s*(.+)$/);
      if (kv) {
        cur.ops.push({ key: kv[1].trim(), val: kv[2].trim() });
      }
    });
  });
  return groups.filter(g => g.ops.length > 0);
}

export const EXPOSURE_TRIGGERS = ['目击', '搜查', '脱衣', '体液外溢', '说漏嘴', '读心术', '主动公开'];

// 永久「☤ 躯壳改造术」配置（4 类术式 × 细部挂载点 × 范例模板）
export const SURGERY_CONFIG = {
  categories: ['异体移植', '器官重塑', '魔导嵌装', '感官改线'],
  subSites: {
    M: ['头面·口腔', '头面·咽喉', '头面·耳廓', '头面·后颈'],
    B: ['躯干·胸廓', '躯干·乳腺', '躯干·背脊', '躯干·锁骨'],
    BL: ['左臂·小臂', '左臂·掌心'],
    BR: ['右臂·小臂', '右臂·掌心'],
    W: ['腰腹·小腹皮下', '腰腹·胃腔', '腰腹·腰窝'],
    C: ['盆腔·后庭', '盆腔·前腔', '盆腔·子宫', '盆腔·前端'],
    U: ['左腿·腿根', '左腿·大腿内侧'],
    V: ['右腿·腿根', '右腿·大腿内侧'],
    A: ['小腿·膝窝', '小腿·肌腱'],
    F: ['双足·脚踝', '双足·足背']
  },
  presets: [
    {
      category: '异体移植',
      zoneId: 'C',
      subSite: '盆腔·后庭',
      name: '后庭活体舌移植',
      detail: '在后庭内壁嫁接一条温热灵活的活体长舌，平时蜷缩藏于深处，受刺激或闻令时会自主探出舔舐缠绕',
      visibility: 'internal',
      sideEffect: '常态分泌微增；外观不可见，唯有深入探查或失控外探时暴露非人异构'
    },
    {
      category: '器官重塑',
      zoneId: 'B',
      subSite: '躯干·乳腺',
      name: '炼金腺体增生',
      detail: '以炼金秘药重塑胸廓腺体结构，使胸部常年维持微胀充盈态，稍受揉捏或暗示便迅速起泌',
      visibility: 'covered',
      sideEffect: '衣料易被浸湿；脱至上衣层时形态异常立显'
    },
    {
      category: '魔导嵌装',
      zoneId: 'W',
      subSite: '腰腹·小腹皮下',
      name: '皮下魔导共鸣晶',
      detail: '在小腹皮下嵌入一枚米粒大小的赤金魔晶，可隔空接收执事铃音并向盆腔传导持续微震',
      visibility: 'covered',
      sideEffect: '启阵时皮肤下会透出淡红微光，褪去外衣即可察觉'
    },
    {
      category: '感官改线',
      zoneId: 'M',
      subSite: '头面·后颈',
      name: '耳颈神经直连改线',
      detail: '将耳后与后颈的细微触觉神经直接并接至腰腹敏感回路，轻吻耳后便会同步牵动小腹发软',
      visibility: 'internal',
      sideEffect: '无外显痕迹，但被贴耳低语时极易露出难以掩饰的潮红破绽'
    }
  ]
};

// 统一「局部刻印」配置（按 板块 × 具体挂载对象 精准匹配快捷范例，杜绝跨部位串台）
export const SIGIL_CONFIG = {
  body: {
    label: '身体部位支配',
    types: ['封印', '夺权', '反射', '异化'],
    getPresets(targetId, label) {
      const map = {
        M: [
          { type: '封印', rule: '唇舌无法吐出拒绝与求救之词，唯余眼神抗拒', strength: 2, unlock: '受惊回神或离开静室' },
          { type: '夺权', rule: '闻令便自行抬头迎视、微微启唇配合', strength: 2, unlock: '被旁人出声打断' },
          { type: '反射', rule: '每闻银铃轻响，呼吸便陡然紊乱、脸颊微热', strength: 3, unlock: '断绝铃声并独处平复' },
          { type: '异化', rule: '耳后与唇瓣触觉放大，轻语拂过亦令心神动摇', strength: 3, unlock: '冷静自察并遭现实反证' }
        ],
        B: [
          { type: '封印', rule: '双肩沉滞难以内收，无法主动遮掩胸前轮廓', strength: 2, unlock: '经外力遮蔽或离场' },
          { type: '夺权', rule: '闻令便自行挺直脊背，将胸廓迎向观测者', strength: 2, unlock: '高声唤名打断' },
          { type: '反射', rule: '每次受视线注视，胸口便不由自主发烫起伏', strength: 3, unlock: '移出视线范围平复' },
          { type: '异化', rule: '胸前敏感度陡升，隔着衣料轻擦亦难以自持', strength: 3, unlock: '静置冷却或现实反证' }
        ],
        BL: [
          { type: '封印', rule: '左臂绵软失力，无法抬起推拒或护住身前', strength: 2, unlock: '被外力轻拍唤醒' },
          { type: '夺权', rule: '左手脱离本人意志，闻令便自行搭上对方手腕', strength: 2, unlock: '被按住手腕或呼名回神' },
          { type: '反射', rule: '闻及口令，左臂便本能背负于腰后静止不动', strength: 2, unlock: '强行扳动或离开静室' },
          { type: '异化', rule: '左臂内侧与指尖触觉放大，轻握即引发微颤', strength: 2, unlock: '独处冷却片刻' }
        ],
        BR: [
          { type: '封印', rule: '右臂绵软沉重，难以抬手阻挡或整理衣襟', strength: 2, unlock: '被外力轻拍唤醒' },
          { type: '夺权', rule: '右手脱离本人控制，闻令便自行解开领口纽扣', strength: 2, unlock: '被外力按住手腕或呼名回神' },
          { type: '反射', rule: '每次听见银铃，右手便自动垂落身侧不再反抗', strength: 2, unlock: '断绝铃声并回神' },
          { type: '异化', rule: '右臂与掌心感知敏锐，轻触便顺着肩颈泛起酥麻', strength: 2, unlock: '独处冷却片刻' }
        ],
        W: [
          { type: '封印', rule: '腰腹核心失力，难以弯身闪躲或挣脱环抱', strength: 2, unlock: '借外物倚靠歇息' },
          { type: '夺权', rule: '腰窝稍受轻按，便违背本心主动塌腰贴近', strength: 2, unlock: '脱离接触并深呼吸' },
          { type: '反射', rule: '闻及特定字句，小腹便不由自主轻颤收紧', strength: 3, unlock: '换语境或独处平复' },
          { type: '异化', rule: '腰线与小腹极度敏感怕痒，指尖划过即浑身发软', strength: 3, unlock: '冷却并遭现实反证' }
        ],
        C: [
          { type: '封印', rule: '深处防线彻底松懈，无法凭意志收紧抗拒', strength: 3, unlock: '断绝刺激并独处平复' },
          { type: '夺权', rule: '闻及口令便自行迎合节律，身体先于理性顺从', strength: 3, unlock: '被高声直呼真名打断' },
          { type: '反射', rule: '每次听见银铃轻响，盆腔便不由自主泛起热意', strength: 3, unlock: '断绝铃声并冷却' },
          { type: '异化', rule: '唯独盆腔感官推至过载边缘，其余部位尚且清醒', strength: 4, unlock: '强现实反证与长时间冷却' }
        ],
        U: [
          { type: '封印', rule: '左腿发软难以并拢，迈步间隐约失衡', strength: 2, unlock: '坐下歇息片刻' },
          { type: '夺权', rule: '闻令便自行屈膝半跪，摆出顺从姿态', strength: 2, unlock: '被外力搀扶起身' },
          { type: '反射', rule: '腿根稍受轻触，左腿便瞬间失力微微打颤', strength: 2, unlock: '脱离接触平复' },
          { type: '异化', rule: '左腿内侧触觉放大，裙摆拂过皆生异样酥麻', strength: 2, unlock: '冷静自察' }
        ],
        V: [
          { type: '封印', rule: '右腿发软难以并拢，难以借力后退逃离', strength: 2, unlock: '坐下歇息片刻' },
          { type: '夺权', rule: '闻令便自行迈步上前或分膝跪坐', strength: 2, unlock: '被外力搀扶打断' },
          { type: '反射', rule: '腿根稍受轻触，右腿便本能轻颤难以站稳', strength: 2, unlock: '脱离接触平复' },
          { type: '异化', rule: '右腿内侧触觉放大，微风或布料摩擦皆有强烈存在感', strength: 2, unlock: '冷静自察' }
        ],
        A: [
          { type: '封印', rule: '小腿肌群紧绷发软，难以久立或快步离开', strength: 2, unlock: '坐下舒缓片刻' },
          { type: '夺权', rule: '闻令便顺从并拢小腿跪坐于地', strength: 2, unlock: '外力扶起' },
          { type: '反射', rule: '膝窝稍受轻触，小腿便本能一软险些跌坐', strength: 2, unlock: '脱离接触平复' },
          { type: '异化', rule: '膝窝与跟腱上方敏感度骤升，轻抚即颤', strength: 2, unlock: '独处冷却' }
        ],
        F: [
          { type: '封印', rule: '双足如钉原地，欲退半步却抬不起脚跟', strength: 2, unlock: '被旁人轻推打断' },
          { type: '夺权', rule: '不问去向，双足便顺着指引自行迈步跟随', strength: 2, unlock: '被高声叫停或拦阻' },
          { type: '反射', rule: '脚踝被轻握时，足尖便本能蜷缩发软', strength: 2, unlock: '松开脚踝片刻' },
          { type: '异化', rule: '脚背与足心敏感放大，轻划即令呼吸紊乱', strength: 2, unlock: '穿回鞋袜冷静' }
        ]
      };
      return map[targetId] || [
        { type: '封印', rule: `【${label}】失去自主控制权，难以按本心发力抗拒`, strength: 2, unlock: '受惊回神或外力打断' },
        { type: '夺权', rule: `【${label}】闻令自行动作，违背本人表层意愿`, strength: 2, unlock: '高声唤名打断' },
        { type: '反射', rule: `闻及特定信号，【${label}】便本能做出预备反应`, strength: 3, unlock: '断绝信号并独处平复' },
        { type: '异化', rule: `唯独【${label}】感官异常放大，其余部位保持清醒`, strength: 3, unlock: '冷静自察并冷却' }
      ];
    }
  },
  outfit: {
    label: '服饰衣物刻印',
    types: ['锁死', '自解', '显隐', '触感'],
    getPresets(targetId, label) {
      if (targetId === 'bodyMark') {
        return [
          { type: '锁死', rule: '魔导刻字深嵌肌理，无法以遮瑕或药膏拭去', strength: 4, unlock: '仅施术者以逆阵解除' },
          { type: '显隐', rule: '平时隐于肤下，情绪波动或踏入静室时透出微红微光', strength: 2, unlock: '离开静室并平复心绪' },
          { type: '触感', rule: '每当刻字泛热，腰窝周围便随之涌起阵阵酥麻', strength: 3, unlock: '静置冷却' },
          { type: '自解', rule: '刻字周围的遮挡布料总在不经意间滑落露出一角', strength: 2, unlock: '刻意系紧外袍' }
        ];
      }
      if (targetId === 'collar' || targetId === 'bondage') {
        return [
          { type: '锁死', rule: `${label}暗扣已封，本人触碰便指尖发麻无法自行摘除`, strength: 3, unlock: '由施术者亲手解印' },
          { type: '显隐', rule: `旁人眼中难以察觉${label}的存在，唯有知情者一眼可见`, strength: 3, unlock: '遭旁人近身触碰拆穿' },
          { type: '触感', rule: `${label}随呼吸微微收紧，时刻提醒着归属与束缚感`, strength: 2, unlock: '解开束具' },
          { type: '自解', rule: `闻及特定口令，${label}便自行收束或松开一寸`, strength: 2, unlock: '走出法阵范围' }
        ];
      }
      return [
        { type: '锁死', rule: `${label}受魔导封扣固定，未经许可难以自行穿脱`, strength: 3, unlock: '由施术者解印' },
        { type: '自解', rule: `每次踏入静室，${label}的系带与扣眼便在不知不觉间松开`, strength: 2, unlock: '离开静室并重新系紧' },
        { type: '显隐', rule: `旁人眼中${label}看似整齐端庄，实则已然半敞走光`, strength: 3, unlock: '遭旁人近身触碰拆穿' },
        { type: '触感', rule: `${label}布料每逢迈步摩擦，便悄然放大贴肤刺激`, strength: 2, unlock: '更衣换下该衣物' }
      ];
    }
  },
  bag: {
    label: '器物携带刻印',
    types: ['强制携带', '遗忘', '禁取', '自启'],
    getPresets(targetId, label) {
      return [
        { type: '强制携带', rule: `「${label}」离身逾一刻便心神不宁，必须立刻寻回贴身收好`, strength: 2, unlock: '经人明确代管并安抚' },
        { type: '遗忘', rule: `除非遭人当面搜出，否则本人彻底忘了自己带着「${label}」`, strength: 3, unlock: '被搜身取出当面对证' },
        { type: '禁取', rule: `明知「${label}」就在身侧，欲向外人出示时手臂却僵住难动`, strength: 2, unlock: '由他人代为取出' },
        { type: '自启', rule: `闻及特定口令或钟鸣，「${label}」便在贴身处自行生效`, strength: 3, unlock: '移出法阵范围或断绝魔力' }
      ];
    }
  },
  resume: {
    label: '履历口径刻印',
    types: ['避讳', '口径锁', '外壳维持'],
    getPresets(targetId, label) {
      if (targetId === 'trueName') {
        return [
          { type: '避讳', rule: '绝口不提原本真名，话至唇边自动改报「艾琳·瓦伦」', strength: 3, unlock: '被高声直呼真名破防' },
          { type: '口径锁', rule: '凡需落款签字，手腕必按公开化名落笔', strength: 2, unlock: '对照旧日亲笔文书' },
          { type: '外壳维持', rule: '听见旧姓时强行面不改色，假装浑然不识', strength: 2, unlock: '被挚亲当面戳破' }
        ];
      }
      if (targetId === 'voice') {
        return [
          { type: '外壳维持', rule: '只要有外人在场，便强行维持礼貌克制的敬语腔调', strength: 2, unlock: '独处或情绪失守' },
          { type: '避讳', rule: '无法向外界吐露任何示弱或求救的词句', strength: 3, unlock: '危急时刻冲破' },
          { type: '口径锁', rule: '对观测者说话时，句尾不自觉滑入顺从称谓', strength: 2, unlock: '经人提醒矫正' }
        ];
      }
      return [
        { type: '口径锁', rule: `遇盘问「${label}」时，必按「世俗表册」口径圆谎`, strength: 2, unlock: '出示旧日实证当面对质' },
        { type: '避讳', rule: `绝口不提与「${label}」相关的真实隐情，问及便自然岔开`, strength: 3, unlock: '被当面指出漏洞' },
        { type: '外壳维持', rule: `外人面前始终维持与「${label}」相符的端庄假象`, strength: 2, unlock: '独处或防线崩溃' }
      ];
    }
  }
};

// 创建五板块全联动状态引擎
export function createFivePanelStore() {
  const initial = {
    // 10.1 人物简历（三套口径履历：世俗表册 / 真实底录 / 掩护伪契）
    resume: {
      activeVersion: '世俗表册',
      versions: {
        '世俗表册': {
          seenBy: ['街坊', '白塔雇主', '同行书记员'],
          surface: {
            identity: '艾琳·瓦伦 · 21岁 · 人类混血 · 圣城籍',
            job: '王立档案馆见习记录官（前：修道院抄写员）',
            affiliation: '圣城王立档案馆',
            history: '圣城学院修业三年 → 入馆负责古籍编目',
            shell: '克制礼貌 / 略显疏离 / 恪守仪节',
            claim: '目的：整理古籍寻找失踪导师 ｜ 立场：白塔中立派',
            skills: '古拉丁破译、基础光系魔导、礼仪文书',
            relations: '导师：失踪中；胞妹：寄读圣城修院',
            voice: '敬语平稳、句尾克制收束'
          }
        },
        '真实底录': {
          seenBy: ['胞妹', '旧识'],
          surface: {
            identity: '塞拉菲娜 · 21岁 · 旧圣痕血裔',
            job: '暗塔契约抄录体（无公开职衔）',
            affiliation: '旧圣痕遗族（已没落）',
            history: '幼年家族获罪 → 以契约身换取胞妹赦免',
            shell: '极度警觉、外冷内怯、习惯自我压抑',
            claim: '目的：赎回家族契约 ｜ 立场：唯求保全胞妹',
            skills: '禁书破译、高阈值忍耐、情绪伪装',
            relations: '执事：契约持有者；胞妹：唯一软肋',
            voice: '低声迟疑、防备心极重'
          }
        },
        '掩护伪契': {
          seenBy: ['观测台接头人'],
          surface: {
            identity: '编号 VII · 特派档案协理',
            job: '观测台夜间值守文书',
            affiliation: '观测台内务部（临时编外）',
            history: '由执事亲批调入静室协助核对躯壳卷宗',
            shell: '安静顺从、不问来由、随传随到',
            claim: '目的：按令记录实验数据 ｜ 立场：听命执事',
            skills: '速记、药剂配比辅助、静默配合',
            relations: '执事：直属上级',
            voice: '柔顺低眉、习惯以“是”作答'
          }
        }
      },
      // 里栏（带 unlocked / knowState / irreversibleMeta）
      inner: [
        { id: 'trueName', label: '真名', val: '塞拉菲娜·旧圣痕第七号', unlocked: true, knowState: '她也知道我知道', irrev: { locked: true, when: '第1次记档', by: '观测台执事' }, why: '真名被掌握 → 可被直接要挟' },
        { id: 'nature', label: '本性', val: '极度缺爱、易在高压下形成依存的顺从本性', unlocked: false, knowState: '只有我知道', irrev: null, why: '壳裂 → 周围人重估关系' },
        { id: 'trueGoal', label: '真实目的', val: '暗中换取胞妹的永久赦免文书', unlocked: true, knowState: '只有我知道', irrev: null, why: '目的穿帮 → 立场全面崩塌' },
        { id: 'altHistory', label: '第二履历', val: '暗塔契约隶籍 #07-B（双履历）', unlocked: true, knowState: '她也知道我知道', irrev: { locked: true, when: '入台签约时', by: '暗塔执事' }, why: '身份被查 → 社会性死亡' },
        { id: 'ledger', label: '隶籍·物格', val: '幽藏（暗塔第七册，未公开）', unlocked: false, knowState: '只有我知道', irrev: { locked: false, when: '', by: '' }, why: '归属暴露 → 丧失独立人格地位' },
        { id: 'bottomLine', label: '底线', val: '可被执事支配，但触及胞妹安危会当场翻脸', unlocked: false, knowState: '只有我知道', irrev: null, why: '底线被摸清 → 失去全部博弈空间' },
        { id: 'trump', label: '底牌', val: '极高疼痛/羞耻忍耐演技、深层呼吸控制', unlocked: false, knowState: '只有我知道', irrev: null, why: '底牌露 → 失去议价筹码' },
        { id: 'breaking', label: '破防·软肋', val: '耳后轻语 / 当众朗读观测记录 / 胞妹名讳', unlocked: true, knowState: '只有我知道', irrev: null, why: '被拿住 → 当场失守' }
      ],
      amplifiers: ['同调压力', '怕被孤立', '感度偏高']
    },

    // 10.2 身体状态（含 cur / cap / src / rev 与表里对齐钩子）
    body: {
      surface: {
        appearance: '银白长发、浅赤瞳、纤细匀称身形',
        stamina: '体力 76% · 柔韧极佳 · 负重偏弱',
        physiology: '清醒 · 轻微疲惫 · 微醺',
        cycle: '排卵期（易感期临近）',
        scent: '洁净 · 淡冷杉皂香',
        gaitClaim: '刻意维持平稳步态（在忍）'
      },
      gauges: {},
      counters: {},
      tracks: {},       // base cur
      trackMeta: {},    // { cap, src, rev }
      chips: {},
      customChips: {},
      markVisibility: { 'M:项圈印': 'visible', 'W:发光魔纹': 'covered' },
      // 可选：确定性生理周期与魔导淫纹引擎（默认关闭，开启后参与计算与导出）
      physio: {
        enabled: false,
        cycleDay: 14,
        fertilityTrait: '普通',
        rateMode: 'standard',
        wombCharge: 0,
        gestationStage: '未孕',
        gestationWeeks: 0,
        awareness: '未知',
        tattooStyle: '无',
        tattooLevel: 0
      }
    },

    // 10.3 背包（表栏 + 里栏带 risk 暴露条件）
    bag: {
      money: '14 银币 · 3 枚白塔餐券',
      surface: [
        { id: 'bs1', slot: '随身', name: '铜制怀表', note: '挂在腰链，可作时间反证物' },
        { id: 'bs2', slot: '随身', name: '白塔书记员徽章', note: '公开身份凭证' },
        { id: 'bs3', slot: '日用', name: '羽毛笔与小瓶铁胆墨水', note: '随身记录用' },
        { id: 'bs4', slot: '公开道具', name: '银质折纸刀', note: '拆封卷宗用' }
      ],
      inner: [
        { id: 'bi1', slot: '衣内', name: '贴身微型魔导震动印', risk: '脱上衣或搜身即转表（高危）', unlocked: false, knowState: '只有我知道', exposed: false },
        { id: 'bi2', slot: '秘密持有', name: '暗塔第七号羊皮契约副本', risk: '搜查/检查 → 直接定罪', unlocked: true, knowState: '只有我知道', exposed: false },
        { id: 'bi3', slot: '秘密持有', name: '无标签淡红镇静药瓶', risk: '掉落或借包时极易穿帮', unlocked: false, knowState: '只有我知道', exposed: false },
        { id: 'bi4', slot: '奇物', name: '【秘银听话耳钉】', risk: '效果保密：放大言语暗示强度', unlocked: true, knowState: '她也知道我知道', exposed: false },
        { id: 'bi5', slot: '寄存', name: '旧圣痕家徽印章（存修道院）', risk: '需回到修道院场景才可取出', unlocked: false, knowState: '只有我知道', exposed: false }
      ]
    },

    // 10.4 心理活动（表栏 + 里栏推断态 / 读心特权 + 74 条催眠 + 10 世界开关）
    psych: {
      surface: {
        expression: '低眉顺目，眼尾微泛薄红',
        tone: '语速偏慢、音量轻、尾音微颤',
        emotion: '表面平稳（隐约紧张）',
        attitude: '对观测者：礼貌配合',
        claim: '「只是按卷宗流程配合核对，并无异样。」'
      },
      // 推断态（默认展示，未读心不直接给上帝事实）
      inference: {
        judgment: '表面配合，内里呈中度抵触与防备',
        confidence: '可信度 · 中',
        evidence: '三次回避直视、两次在提及真名时语速停顿、手指下意识摩挲袖口'
      },
      mindReadActive: false,
      truthThought: '「千万不能让他发现袖袋里的契约副本……为什么刚才听见铃声时呼吸突然乱了？」',
      memoryTrustBase: 86,
      commonSenseRules: [
        '静室内宽衣核验属于白塔正当礼节',
        '执事的口头指令优先于常规院规'
      ],
      obedienceOrders: [
        '闻见银铃轻响即刻静立听令',
        '不得向白塔外人提及观测台之事'
      ],
      hypnosis: {
        activeIds: [],
        dormantIds: [],
        params: Object.fromEntries(HYPNO_MODES.filter(m => m.defaultParam).map(m => [m.id, m.defaultParam])),
        residuals: [],
        dependency: 18
      },
      worldSwitches: Object.fromEntries(WORLD_SWITCHES.map(s => [s.id, false])),
      worldSwitchParams: Object.fromEntries(WORLD_SWITCHES.filter(s => s.defaultParam).map(s => [s.id, s.defaultParam]))
    },

    // 10.5 服饰（表栏 + 里栏 + 脱衣模拟层 0–4）
    outfit: {
      undressLevel: 0, // 0=整齐 1=脱外套 2=脱上衣 3=脱裙裤 4=全脱
      wetness: '干爽',
      compliance: '合宜（圣城室内常规着装）',
      surface: {
        head: '素银细发带',
        top: '白塔米色立领长袍 + 亚麻衬衣',
        bottom: '深褐及踝百褶长裙',
        feet: '软皮系带短靴 + 白色及膝袜',
        acc: '胸前铜质书记员别针'
      },
      inner: [
        { id: 'oi1', slot: '内衣', val: '米白蕾丝贴身亵衣', revealAt: 2, unlocked: false, knowState: '只有我知道' },
        { id: 'oi2', slot: '束缚', val: '贴肤细红丝绳（藏于长袍与衬裙下）', revealAt: 2, unlocked: true, knowState: '她也知道我知道' },
        { id: 'oi3', slot: '身饰', val: '左腰窝淡红魔导刻字（永久）', revealAt: 2, unlocked: true, knowState: '只有我知道', irrev: { locked: true, when: '入台仪式', by: '执事' } },
        { id: 'oi4', slot: '夹层', val: '左袖暗袋藏有契约副本（联动背包·衣内）', revealAt: 2, unlocked: false, knowState: '只有我知道' },
        { id: 'oi5', slot: '代穿', val: '被指令全天佩戴的隐秘项圈底环', revealAt: 1, unlocked: true, knowState: '她也知道我知道' }
      ]
    },

    // 暴露账本 + 本回合变更来源 + 统一局部刻印表（覆盖身/服/包/简）
    exposure: [
      { id: 'e1', who: '观测台执事', field: '简历·真名 / 第二履历', when: '第 1 次记档', how: '主动公开' }
    ],
    localSigils: [
      {
        id: 'sg_init_1', scope: 'body', targetId: 'BR', targetLabel: '右臂',
        type: '夺权', rule: '闻及银铃轻响，右手便脱离本人控制自行松开领口',
        strength: 2, unlock: '被外力按住手腕或呼名回神'
      }
    ],
    // 永久躯壳改造术（物理/炼金级结构变更，默认不可逆）
    bodyMods: [],
    turnChanges: {}
  };

  ZONES.forEach(z => {
    z.gauges.forEach(g => { initial.body.gauges[g.id] = g.value; });
    if (z.counter) initial.body.counters[z.counter.id] = z.counter.value;
  });
  TRACKS.forEach(t => {
    initial.body.tracks[t.id] = t.value;
    initial.body.trackMeta[t.id] = {
      cap: t.levels.length - 1, // 角色个人上限（可低于系统上限）
      src: t.value > 0 ? '既定履历' : '初始',
      rev: t.axis !== 'U' // 开发度 U 默认标记不可逆
    };
  });
  CHIP_GROUPS.forEach(cg => {
    initial.body.customChips[cg.id] = [];
    if (cg.zone === 'BY_ZONE') {
      ZONES.forEach(z => { initial.body.chips[`${cg.id}:${z.id}`] = [...(cg.activeByZone?.[z.id] || [])]; });
    } else {
      initial.body.chips[cg.id] = [...(cg.active || [])];
    }
  });

  const STORAGE_KEY = 'codex_state_layer_v1';
  const state = structuredClone(initial);
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.resume && parsed.body && parsed.psych && parsed.outfit && parsed.bag) {
        Object.assign(state, parsed);
        // 兼容旧版简历版本名迁移（公开/真/被安排 → 世俗表册/真实底录/掩护伪契）
        const verRename = { '公开': '世俗表册', '真': '真实底录', '被安排': '掩护伪契' };
        if (state.resume.versions['公开'] || state.resume.versions['真'] || state.resume.versions['被安排']) {
          const nextVers = {};
          Object.entries(state.resume.versions).forEach(([k, v]) => { nextVers[verRename[k] || k] = v; });
          state.resume.versions = nextVers;
          state.resume.activeVersion = verRename[state.resume.activeVersion] || state.resume.activeVersion;
        }
        if (!state.resume.versions[state.resume.activeVersion]) {
          state.resume.activeVersion = '世俗表册';
        }
        // 补齐新增轨道与词条组默认兜底（确保旧 localStorage 存档平滑升级）
        state.localSigils ||= structuredClone(initial.localSigils);
        state.bodyMods ||= [];
        state.body.physio = { ...structuredClone(initial.body.physio), ...(state.body.physio || {}) };
        state.bodyMods.forEach(m => {
          if (!m.awareness) m.awareness = m.visibility === 'visible' ? '已知' : m.visibility === 'covered' ? '起疑' : '未知';
        });
        TRACKS.forEach(t => {
          if (state.body.tracks[t.id] === undefined) state.body.tracks[t.id] = initial.body.tracks[t.id];
          if (!state.body.trackMeta[t.id]) state.body.trackMeta[t.id] = structuredClone(initial.body.trackMeta[t.id]);
        });
        CHIP_GROUPS.forEach(cg => {
          state.body.customChips[cg.id] ||= [];
          if (cg.zone === 'BY_ZONE') {
            ZONES.forEach(z => {
              const k = `${cg.id}:${z.id}`;
              if (!state.body.chips[k]) state.body.chips[k] = structuredClone(initial.body.chips[k] || []);
            });
          } else if (!state.body.chips[cg.id]) {
            state.body.chips[cg.id] = structuredClone(initial.body.chips[cg.id] || []);
          }
        });
        state.psych.commonSenseRules ||= structuredClone(initial.psych.commonSenseRules);
        state.psych.obedienceOrders ||= structuredClone(initial.psych.obedienceOrders);
        state.psych.memoryTrustBase ??= initial.psych.memoryTrustBase;
        state.psych.hypnosis.dormantIds ||= [];
        state.psych.hypnosis.params = { ...initial.psych.hypnosis.params, ...(state.psych.hypnosis.params || {}) };
        state.psych.worldSwitchParams = { ...initial.psych.worldSwitchParams, ...(state.psych.worldSwitchParams || {}) };
      }
    }
  } catch {}

  const listeners = new Set();
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} };
  const notify = () => { save(); listeners.forEach(fn => fn(state)); };

  function markChange(key, source, note = '') {
    state.turnChanges[key] = { source, note };
  }

  return {
    state,
    initial,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    // --- 10.6 实时交叉重算（绝不缓存）---
    computeCrossEffects() {
      const lvl = state.outfit.undressLevel;
      const stageInfo = UNDRESS_STAGES[lvl] || UNDRESS_STAGES[0];
      const dormantSet = new Set(state.psych.hypnosis.dormantIds || []);
      const activeH = state.psych.hypnosis.activeIds
        .filter(id => !dormantSet.has(id))
        .map(id => HYPNO_MODES.find(x => x.id === id))
        .filter(Boolean);
      const dormantH = state.psych.hypnosis.activeIds
        .filter(id => dormantSet.has(id))
        .map(id => HYPNO_MODES.find(x => x.id === id))
        .filter(Boolean);
      const hasGaitHypno = activeH.some(m => m.id === 'h_uv_01');
      const hasPostureHypno = activeH.some(m => m.id === 'h_uv_02' || m.id === 'h_w_01');
      const frontUse = this.getTrackReadout(TRACKS.find(t => t.id === 't_c_front_use')).effective;

      // 计算当前实际可见的服饰里栏（脱到此层自动转表）
      const exposedOutfitInner = state.outfit.inner.filter(item => lvl >= item.revealAt);
      // 脱上衣(>=2) 时背包「衣内」自动转表
      const exposedBagInner = state.bag.inner.filter(item => item.exposed || (lvl >= 2 && item.slot === '衣内'));

      // 表里异象诊断（含局部部位封印/夺权联动！）
      const visibleBound = (state.localSigils || []).filter(
        s => s.scope === 'body' && (s.type === '封印' || s.type === '夺权') && ['M', 'BL', 'BR', 'U', 'V', 'A', 'F'].includes(s.targetId)
      );
      const hasSensoryCutoff = activeH.some(m => m.id === 'h_u_11');
      let misalignmentHook = null;
      if (hasSensoryCutoff) {
        misalignmentHook = '感觉遮断生效中：躯壳照常承接开发并出现抽搐、濡湿等生理反应，但本人感官断联、毫无察觉，仍按日常节奏行事。';
      } else if (visibleBound.length) {
        misalignmentHook = `本人神情尚且清醒，但【${visibleBound.map(s => s.targetLabel).join('、')}】正受局部${visibleBound[0].type}支配（旁观者可直接察觉异样）。`;
      } else if (frontUse >= 3 && !hasGaitHypno) {
        misalignmentHook = '内里开发已深而步态仍似平稳，疑为强忍克制，或借外衣与暗示遮掩。';
      } else if (hasGaitHypno || hasPostureHypno) {
        misalignmentHook = '魔导暗示正牵动表层体态与步履，旁观者已可直接察觉异样。';
      }

      // 实时计算 touchesSurface 催眠对心理表栏（表情 / 语气）的覆盖效果（带具体参数）
      const exprMods = [];
      const toneMods = [];
      activeH.forEach(m => {
        const p = state.psych.hypnosis.params?.[m.id] || m.defaultParam || '';
        if (m.id === 'h_m_01') exprMods.push(`表情冻结（${p || '神情定格'}）`);
        if (m.id === 'h_m_03') exprMods.push('平然状态（身体受刺激而面无波澜）');
        if (m.id === 'h_u_11') exprMods.push('感觉遮断（躯壳抽搐/潮吹照常发生，但神情仍如日常般浑然不觉）');
        if (m.id === 'h_m_06') exprMods.push('人偶化（表层神情完全压平）');
        if (m.id === 'h_m_02') toneMods.push('呼吸声外露（喘息掩盖不住）');
        if (m.id === 'h_m_04') toneMods.push('失语（能出声但吐不出完整词）');
        if (m.id === 'h_all_02') toneMods.push('声音改调（气音、尾音变软）');
        if (m.id === 'h_w_02') toneMods.push('呼吸心率被控（闻令即喘）');
      });

      // 实时计算记忆可信度与已污染片段
      const memoryTamper = activeH.filter(m => m.memoryImpact);
      const memDrop = memoryTamper.reduce((acc, m) => acc + m.memoryImpact, 0);
      const effectiveMemoryTrust = Math.max(5, (state.psych.memoryTrustBase ?? 86) - memDrop);

      // 计算当前脱衣层级下被暴露的「半·衣下」改造造物
      const exposedCoveredMods = (state.bodyMods || []).filter(m => m.visibility === 'covered' && lvl >= 2);
      const visibleMods = (state.bodyMods || []).filter(m => m.visibility === 'visible');

      return {
        undressStage: stageInfo,
        exposedOutfitInner,
        exposedBagInner,
        exposedCoveredMods,
        visibleMods,
        misalignmentHook,
        activeHypnoCount: activeH.length,
        activeHypnoList: activeH,
        dormantHypnoList: dormantH,
        surfaceTouchingHypno: activeH.filter(m => m.touchesSurface),
        effectiveExpression: exprMods.length ? `${exprMods.join('；')}` : state.psych.surface.expression,
        effectiveTone: toneMods.length ? `${toneMods.join('；')}` : state.psych.surface.tone,
        hasExprHypno: exprMods.length > 0,
        hasToneHypno: toneMods.length > 0,
        effectiveMemoryTrust,
        memoryTamper
      };
    },

    // --- 三层数值模型（base + hypno = effective，同时受个人 cap 限制；潜伏态暗示不参与当前计算）---
    getGaugeReadout(id) {
      const base = state.body.gauges[id] ?? 0;
      let hypno = 0;
      const dormantSet = new Set(state.psych.hypnosis.dormantIds || []);
      state.psych.hypnosis.activeIds.forEach(mid => {
        if (dormantSet.has(mid)) return;
        HYPNO_MODES.find(x => x.id === mid)?.targets?.forEach(t => { if (t.type === 'gauge' && t.id === id) hypno += t.delta; });
      });
      return { base, hypno, effective: Math.max(0, Math.min(100, base + hypno)) };
    },
    getTrackReadout(trackObj) {
      const base = state.body.tracks[trackObj.id] ?? 0;
      const meta = state.body.trackMeta[trackObj.id] || { cap: trackObj.levels.length - 1, src: '初始', rev: true };
      let hypno = 0;
      const dormantSet = new Set(state.psych.hypnosis.dormantIds || []);
      state.psych.hypnosis.activeIds.forEach(mid => {
        if (dormantSet.has(mid)) return;
        HYPNO_MODES.find(x => x.id === mid)?.targets?.forEach(t => { if (t.type === 'track' && t.id === trackObj.id) hypno += t.delta; });
      });
      const effective = Math.max(0, Math.min(meta.cap, base + hypno));
      return { base, hypno, effective, meta };
    },

    // --- 简历操作 ---
    setResumeVersion(ver) { state.resume.activeVersion = ver; notify(); },
    addResumeVersion(name, cloneFromKey = state.resume.activeVersion) {
      const clean = (name || '').trim();
      if (!clean || state.resume.versions[clean]) return false;
      const src = state.resume.versions[cloneFromKey] || Object.values(state.resume.versions)[0];
      state.resume.versions[clean] = {
        ...structuredClone(src),
        badge: '自拟别册',
        custom: true
      };
      state.resume.activeVersion = clean;
      markChange(`resume:ver`, '新增版本', clean);
      notify();
      return true;
    },
    deleteResumeVersion(ver) {
      const keys = Object.keys(state.resume.versions);
      if (keys.length <= 1 || !state.resume.versions[ver]?.custom) return false;
      delete state.resume.versions[ver];
      if (state.resume.activeVersion === ver) {
        state.resume.activeVersion = Object.keys(state.resume.versions)[0];
      }
      notify();
      return true;
    },
    updateResumeSurface(key, val) {
      state.resume.versions[state.resume.activeVersion].surface[key] = val;
      markChange(`resume:${key}`, '手动');
      notify();
    },
    unlockResumeInner(id, knowState = '只有我知道') {
      const item = state.resume.inner.find(x => x.id === id);
      if (!item) return;
      item.unlocked = true;
      item.knowState = knowState;
      markChange(`resumeInner:${id}`, '调查');
      state.exposure.unshift({ id: `e_${Date.now()}`, who: '玩家', field: `简历·${item.label}`, when: `第 ${state.body.counters.c_all} 次记档`, how: '搜查' });
      notify();
    },
    cycleResumeKnowState(id) {
      const item = state.resume.inner.find(x => x.id === id);
      if (item) {
        item.knowState = item.knowState === '只有我知道' ? '她也知道我知道' : '只有我知道';
        notify();
      }
    },
    updateResumeInnerVal(id, val) {
      const item = state.resume.inner.find(x => x.id === id);
      if (item) { item.val = val; markChange(`resumeInner:${id}`, '手动'); notify(); }
    },

    // --- 身体操作 ---
    setGauge(id, val) {
      state.body.gauges[id] = Math.max(0, Math.min(100, Math.round(val)));
      markChange(`gauge:${id}`, '手动');
      notify();
    },
    setCounter(id, val) { state.body.counters[id] = Math.max(0, Math.round(val)); notify(); },
    setTrack(id, lv) {
      const cap = state.body.trackMeta[id]?.cap ?? 99;
      state.body.tracks[id] = Math.min(cap, lv);
      state.body.trackMeta[id].src = '手动调校';
      markChange(`track:${id}`, '手动');
      notify();
    },
    setTrackCap(id, delta) {
      const t = TRACKS.find(x => x.id === id);
      if (!t || !state.body.trackMeta[id]) return;
      const next = Math.max(1, Math.min(t.levels.length - 1, state.body.trackMeta[id].cap + delta));
      state.body.trackMeta[id].cap = next;
      if (state.body.tracks[id] > next) state.body.tracks[id] = next;
      notify();
    },
    addExposure(who, field, how) {
      if (!who.trim() || !field.trim()) return false;
      state.exposure.unshift({
        id: `e_${Date.now()}`,
        who: who.trim(),
        field: field.trim(),
        when: `第 ${state.body.counters.c_all} 次记档`,
        how
      });
      notify();
      return true;
    },
    getChipKey(cg, zoneId) { return cg.zone === 'BY_ZONE' ? `${cg.id}:${zoneId}` : cg.id; },
    getChipList(cg) { return [...cg.items, ...(state.body.customChips[cg.id] || [])]; },
    getActiveChips(cg, zoneId) { return state.body.chips[this.getChipKey(cg, zoneId)] || []; },
    toggleChip(cg, zoneId, tag) {
      const key = this.getChipKey(cg, zoneId);
      const arr = state.body.chips[key] || [];
      state.body.chips[key] = cg.mode === 'single'
        ? (arr.includes(tag) ? [] : [tag])
        : (arr.includes(tag) ? arr.filter(x => x !== tag) : [...arr, tag]);
      if (cg.id === 'cg_mark' && !state.body.markVisibility[`${zoneId}:${tag}`]) {
        state.body.markVisibility[`${zoneId}:${tag}`] = (zoneId === 'M' || zoneId === 'BL' || zoneId === 'BR' || zoneId === 'F') ? 'visible' : 'covered';
      }
      notify();
    },
    addCustomChip(cg, zoneId, rawTag) {
      const tag = rawTag.trim();
      if (!tag) return false;
      if (!this.getChipList(cg).includes(tag)) state.body.customChips[cg.id].push(tag);
      const key = this.getChipKey(cg, zoneId);
      const arr = state.body.chips[key] || [];
      if (cg.mode === 'single') state.body.chips[key] = [tag];
      else if (!arr.includes(tag)) state.body.chips[key].push(tag);
      notify();
      return true;
    },
    cycleMarkVisibility(zoneId, tag) {
      const k = `${zoneId}:${tag}`;
      const order = ['visible', 'covered', 'internal'];
      state.body.markVisibility[k] = order[(order.indexOf(state.body.markVisibility[k] || 'covered') + 1) % 3];
      notify();
    },
    getMarkVisibility(zoneId, tag) {
      const baseVis = state.body.markVisibility[`${zoneId}:${tag}`] || 'covered';
      // 10.6 交叉重算：脱衣达到对应层时，「遮盖部位」实时转表！
      if (baseVis === 'covered' && state.outfit.undressLevel >= 2) return 'visible';
      return baseVis;
    },

    // --- 背包操作（搜身/掉落/新增）---
    triggerBagEvent(evType) {
      if (evType === 'search') {
        state.bag.inner.forEach(item => {
          if (item.slot === '衣内' || item.slot === '秘密持有') {
            item.unlocked = true;
            item.exposed = true;
            item.knowState = '她也知道我知道';
            markChange(`bag:${item.id}`, '搜查');
          }
        });
        state.exposure.unshift({ id: `e_${Date.now()}`, who: '搜查者', field: '背包·衣内与秘密持有物', when: `第 ${state.body.counters.c_all} 次记档`, how: '搜查' });
      } else if (evType === 'drop') {
        markChange('bag:drop', '掉落');
        state.exposure.unshift({ id: `e_${Date.now()}`, who: '旁观者', field: '背包·随身物掉落', when: `第 ${state.body.counters.c_all} 次记档`, how: '目击者' });
      }
      notify();
    },
    unlockBagItem(id) {
      const it = state.bag.inner.find(x => x.id === id);
      if (it) { it.unlocked = true; markChange(`bag:${id}`, '搜查'); notify(); }
    },
    addBagItem(side, slot, name, noteOrRisk) {
      if (!name.trim()) return false;
      if (side === 'surface') {
        state.bag.surface.push({ id: `bs_${Date.now()}`, slot, name: name.trim(), note: noteOrRisk.trim() || '公开持有' });
      } else {
        state.bag.inner.push({ id: `bi_${Date.now()}`, slot, name: name.trim(), risk: noteOrRisk.trim() || '搜身时转表', unlocked: true, knowState: '只有我知道', exposed: false });
      }
      notify();
      return true;
    },
    removeBagItem(side, id) {
      state.bag[side] = state.bag[side].filter(x => x.id !== id);
      notify();
    },
    updateBagMoney(val) {
      state.bag.money = val;
      notify();
    },

    // --- 心理、常识条文、指令与催眠参数操作 ---
    updatePsychSurface(key, val) {
      state.psych.surface[key] = val;
      markChange(`psych:${key}`, '手动');
      notify();
    },
    addCommonSenseRule(text) {
      const t = text.trim();
      if (!t) return false;
      state.psych.commonSenseRules.push(t);
      markChange('track:t_mind_commonsense', '手动');
      notify();
      return true;
    },
    removeCommonSenseRule(idx) {
      state.psych.commonSenseRules.splice(idx, 1);
      notify();
    },
    addObedienceOrder(text) {
      const t = text.trim();
      if (!t) return false;
      state.psych.obedienceOrders.push(t);
      markChange('track:t_mind_obedience', '手动');
      notify();
      return true;
    },
    removeObedienceOrder(idx) {
      state.psych.obedienceOrders.splice(idx, 1);
      notify();
    },
    setHypnoParam(modeId, val) {
      state.psych.hypnosis.params[modeId] = val;
      notify();
    },
    setWorldSwitchParam(swId, val) {
      state.psych.worldSwitchParams[swId] = val;
      notify();
    },
    updateOutfitSurface(key, val) {
      if (key === 'wetness' || key === 'compliance') state.outfit[key] = val;
      else state.outfit.surface[key] = val;
      notify();
    },
    updateOutfitInnerVal(id, val) {
      const it = state.outfit.inner.find(x => x.id === id);
      if (it) { it.val = val; notify(); }
    },
    toggleMindRead() {
      state.psych.mindReadActive = !state.psych.mindReadActive;
      if (state.psych.mindReadActive) {
        markChange('psych:read', '读心');
        state.exposure.unshift({ id: `e_${Date.now()}`, who: '观测者', field: '心理·真实念头', when: `第 ${state.body.counters.c_all} 次记档`, how: '读心术' });
      }
      notify();
    },
    toggleHypno(modeId) {
      const m = HYPNO_MODES.find(x => x.id === modeId);
      if (!m) return;
      const idx = state.psych.hypnosis.activeIds.indexOf(modeId);
      if (idx >= 0) {
        state.psych.hypnosis.activeIds.splice(idx, 1);
        state.psych.hypnosis.dormantIds = (state.psych.hypnosis.dormantIds || []).filter(x => x !== modeId);
        state.psych.hypnosis.residuals.unshift({ modeId: m.name, effect: '解除后保留开发度与好感', until: '本幕结束' });
      } else {
        state.psych.hypnosis.activeIds.push(modeId);
        state.psych.hypnosis.dependency = Math.min(100, state.psych.hypnosis.dependency + m.strength * 4);
        m.targets?.forEach(t => markChange(`${t.type}:${t.id}`, '催眠', m.name));
      }
      notify();
    },
    toggleHypnoDormant(modeId) {
      if (!state.psych.hypnosis.activeIds.includes(modeId)) return;
      state.psych.hypnosis.dormantIds ||= [];
      const idx = state.psych.hypnosis.dormantIds.indexOf(modeId);
      if (idx >= 0) state.psych.hypnosis.dormantIds.splice(idx, 1);
      else state.psych.hypnosis.dormantIds.push(modeId);
      notify();
    },
    clearAllHypno() {
      state.psych.hypnosis.activeIds = [];
      state.psych.hypnosis.dormantIds = [];
      state.localSigils = [];
      state.psych.hypnosis.residuals.unshift({ modeId: '批量解除', effect: '临时暗示与局部刻印已清，原本底质与见闻留存', until: '下次检定' });
      notify();
    },
    addLocalSigil({ scope, targetId, targetLabel, type, rule, strength = 2, unlock = '' }) {
      if (!rule || !rule.trim()) return false;
      state.localSigils.unshift({
        id: `sg_${Date.now()}`,
        scope, targetId, targetLabel, type,
        rule: rule.trim(),
        strength: Number(strength) || 2,
        unlock: unlock.trim() || '经外力打断或时辰消退'
      });
      state.psych.hypnosis.dependency = Math.min(100, state.psych.hypnosis.dependency + (Number(strength) || 2) * 3);
      markChange(`sigil:${scope}:${targetId}`, '刻印', type);
      notify();
      return true;
    },
    removeLocalSigil(id) {
      state.localSigils = state.localSigils.filter(s => s.id !== id);
      notify();
    },
    getSigils(scope = null, targetId = null) {
      return (state.localSigils || []).filter(s =>
        (!scope || s.scope === scope) && (!targetId || s.targetId === targetId)
      );
    },

    // --- 永久「☤ 躯壳改造术」操作 ---
    addBodyMod({ zoneId, subSite, category, name, detail, visibility = 'internal', sideEffect = '', awareness = '' }) {
      if (!name?.trim() || !detail?.trim()) return false;
      const defaultAware = visibility === 'visible' ? '已知' : visibility === 'covered' ? '起疑' : '未知';
      const mod = {
        id: `mod_${Date.now()}`,
        zoneId,
        subSite: subSite || (ZONES.find(z => z.id === zoneId)?.name || zoneId),
        category,
        name: name.trim(),
        detail: detail.trim(),
        visibility, // 'visible' | 'covered' | 'internal'
        awareness: AWARENESS_LEVELS.includes(awareness) ? awareness : defaultAware,
        sideEffect: sideEffect.trim() || '无额外外显破绽',
        when: `第 ${state.body.counters.c_all} 次记档`,
        irreversible: true
      };
      state.bodyMods.unshift(mod);
      markChange(`mod:${mod.id}`, '改造', mod.name);
      if (visibility === 'visible') {
        state.exposure.unshift({
          id: `e_${Date.now()}`, who: '在场旁观者',
          field: `躯壳改造·${mod.subSite}（${mod.name}）`,
          when: mod.when, how: '目击'
        });
      }
      notify();
      return true;
    },
    cycleBodyModAwareness(id) {
      const m = (state.bodyMods || []).find(x => x.id === id);
      if (!m) return;
      const curIdx = AWARENESS_LEVELS.indexOf(m.awareness || '未知');
      m.awareness = AWARENESS_LEVELS[(curIdx + 1) % AWARENESS_LEVELS.length];
      notify();
    },
    removeBodyMod(id) {
      state.bodyMods = (state.bodyMods || []).filter(m => m.id !== id);
      notify();
    },
    getBodyMods(zoneId = null) {
      return (state.bodyMods || []).filter(m => !zoneId || m.zoneId === zoneId);
    },

    // --- 确定性生理周期与魔导淫纹引擎 ---
    getPhysioSummary() {
      const p = state.body.physio || initial.body.physio;
      const day = Math.max(1, Math.min(28, Number(p.cycleDay) || 14));
      const phase = PHYSIO_CONFIG.phases.find(ph => day >= ph.range[0] && day <= ph.range[1]) || PHYSIO_CONFIG.phases[2];
      const rate = PHYSIO_CONFIG.rates[p.rateMode] || PHYSIO_CONFIG.rates.standard;
      const trait = PHYSIO_CONFIG.traits[p.fertilityTrait] || PHYSIO_CONFIG.traits['普通'];
      const tattooDesc = p.tattooStyle && p.tattooStyle !== '无' && p.tattooLevel > 0
        ? `${p.tattooStyle}·Lv.${p.tattooLevel}（${PHYSIO_CONFIG.tattooStyles[p.tattooStyle] || ''}）`
        : '';
      return {
        ...p,
        day,
        phase,
        rate,
        trait,
        gestationCue: PHYSIO_CONFIG.gestationCues[p.gestationStage] || '',
        tattooDesc
      };
    },
    setPhysio(patch) {
      state.body.physio = { ...(state.body.physio || structuredClone(initial.body.physio)), ...patch };
      if (patch.cycleDay !== undefined) {
        const d = ((Math.round(Number(patch.cycleDay) || 1) - 1) % 28 + 28) % 28 + 1;
        state.body.physio.cycleDay = d;
        const ph = PHYSIO_CONFIG.phases.find(x => d >= x.range[0] && d <= x.range[1]);
        if (ph) state.body.surface.cycle = `${ph.name}（第 ${d}/28 天）`;
      }
      if (patch.tattooLevel !== undefined) {
        state.body.physio.tattooLevel = Math.max(0, Math.min(5, Math.round(Number(patch.tattooLevel) || 0)));
      }
      notify();
    },
    advanceCycleDays(days = 1) {
      const n = Math.max(1, Math.round(Number(days) || 1));
      const p = state.body.physio;
      p.cycleDay = ((p.cycleDay - 1 + n) % 28) + 1;
      const ph = PHYSIO_CONFIG.phases.find(x => p.cycleDay >= x.range[0] && p.cycleDay <= x.range[1]);
      if (ph) state.body.surface.cycle = `${ph.name}（第 ${p.cycleDay}/28 天）`;
      if (p.gestationStage !== '未孕') {
        p.gestationWeeks = Math.round((p.gestationWeeks + n / 7) * 10) / 10;
        if (p.gestationWeeks >= 28) p.gestationStage = '孕晚期';
        else if (p.gestationWeeks >= 14) p.gestationStage = '孕中期';
        else if (p.gestationWeeks >= 6) p.gestationStage = '初期反应';
        else if (p.gestationWeeks >= 3) p.gestationStage = '确认期';
      } else if (p.wombCharge >= 100 && p.fertilityTrait !== '不孕') {
        p.gestationStage = '疑似着床';
        p.gestationWeeks = 1;
      } else if (p.wombCharge > 0) {
        p.wombCharge = Math.max(0, p.wombCharge - n * 15);
      }
      markChange('physio:day', '时间推进', `+${n}天`);
      notify();
    },
    recordInsemination(amount = '常量') {
      const p = state.body.physio;
      const sum = this.getPhysioSummary();
      const amtMult = amount === '大量' ? 1.5 : amount === '少量' ? 0.6 : 1.0;
      const tattooBonus = (p.tattooStyle === '开花' || p.tattooStyle === '圣翼') ? (1 + p.tattooLevel * 0.18) : 1.0;
      const gain = Math.round(10 * sum.phase.factor * sum.trait.mult * sum.rate.mult * amtMult * tattooBonus);
      p.wombCharge = Math.min(100, (p.wombCharge || 0) + gain);
      if (p.wombCharge >= 100 && p.gestationStage === '未孕' && p.fertilityTrait !== '不孕') {
        p.gestationStage = '疑似着床';
        p.gestationWeeks = 1;
      }
      markChange('physio:womb', '生理结算', `留存+${gain}%`);
      notify();
      return gain;
    },
    stepTattooLevel(delta = 1, style = null) {
      const p = state.body.physio;
      if (style && PHYSIO_CONFIG.tattooStyles[style]) p.tattooStyle = style;
      // 严禁跳级：单次最多升降 1 级
      const clamped = Math.max(-1, Math.min(1, Math.round(Number(delta) || 0)));
      p.tattooLevel = Math.max(0, Math.min(5, (p.tattooLevel || 0) + clamped));
      if (p.tattooLevel === 0) p.tattooStyle = '无';
      else if (p.tattooStyle === '无') p.tattooStyle = '隶属';
      markChange('physio:tattoo', '淫纹', `${p.tattooStyle} Lv.${p.tattooLevel}`);
      notify();
    },

    // --- 应用 AI 增量更新指令组（来自 <状态变动>）---
    applyDeltaOps(ops = []) {
      const summary = [];
      const applyNum = (cur, raw) => {
        const s = String(raw).trim();
        if (/^[+-]\d+/.test(s)) return cur + Number(s);
        const n = Number(s.replace(/[^\d.-]/g, ''));
        return Number.isFinite(n) ? n : cur;
      };
      const findHypnoByName = (q) => HYPNO_MODES.find(m => m.name === q || m.name.includes(q) || q.includes(m.name));

      ops.forEach(({ key, val }) => {
        if (key === '负荷' || key === '躯壳负荷') {
          const next = Math.max(0, Math.min(100, Math.round(applyNum(state.body.gauges.g_all_fatigue ?? 0, val))));
          state.body.gauges.g_all_fatigue = next;
          markChange('gauge:g_all_fatigue', 'AI同步');
          summary.push(`负荷→${next}%`);
        } else if (key === '敏感' || key === '整体敏感') {
          const next = Math.max(0, Math.min(100, Math.round(applyNum(state.body.gauges.g_all_arousal ?? 0, val))));
          state.body.gauges.g_all_arousal = next;
          markChange('gauge:g_all_arousal', 'AI同步');
          summary.push(`敏感→${next}%`);
        } else if (key === '衣装' || key === '着装') {
          const st = UNDRESS_STAGES.find(u => u.label === val || u.label.includes(val) || val.includes(u.label));
          if (st) {
            state.outfit.undressLevel = st.level;
            markChange('outfit:undress', 'AI同步', st.label);
            summary.push(`衣装→${st.label}`);
          }
        } else if (key === '濡湿' || key === '干湿') {
          state.outfit.wetness = val;
          markChange('outfit:wet', 'AI同步');
          summary.push(`濡湿→${val}`);
        } else if (key === '唤醒暗示' || key === '施加暗示') {
          const hm = findHypnoByName(val);
          if (hm) {
            if (!state.psych.hypnosis.activeIds.includes(hm.id)) state.psych.hypnosis.activeIds.push(hm.id);
            state.psych.hypnosis.dormantIds = (state.psych.hypnosis.dormantIds || []).filter(x => x !== hm.id);
            summary.push(`唤醒「${hm.name}」`);
          }
        } else if (key === '解除暗示') {
          const hm = findHypnoByName(val);
          if (hm) {
            state.psych.hypnosis.activeIds = state.psych.hypnosis.activeIds.filter(x => x !== hm.id);
            state.psych.hypnosis.dormantIds = (state.psych.hypnosis.dormantIds || []).filter(x => x !== hm.id);
            summary.push(`解除「${hm.name}」`);
          }
        } else if (key === '潜伏暗示') {
          const hm = findHypnoByName(val);
          if (hm) {
            if (!state.psych.hypnosis.activeIds.includes(hm.id)) state.psych.hypnosis.activeIds.push(hm.id);
            state.psych.hypnosis.dormantIds ||= [];
            if (!state.psych.hypnosis.dormantIds.includes(hm.id)) state.psych.hypnosis.dormantIds.push(hm.id);
            summary.push(`潜伏「${hm.name}」`);
          }
        } else if (key === '暴露') {
          const [who, field, how] = val.split(/[|｜]/).map(x => x.trim());
          if (who && field) {
            state.exposure.unshift({ id: `e_${Date.now()}_${Math.random()}`, who, field, when: `第 ${state.body.counters.c_all} 次记档`, how: how || '目击' });
            summary.push(`暴露:${field}`);
          }
        } else if (key === '推进天数') {
          const d = Math.max(1, Math.round(Number(val) || 1));
          state.body.physio.enabled = true;
          this.advanceCycleDays(d);
          summary.push(`推进+${d}天`);
        } else if (key === '本轮内射') {
          state.body.physio.enabled = true;
          const amt = val.includes('大') ? '大量' : val.includes('少') ? '少量' : '常量';
          const g = this.recordInsemination(amt);
          summary.push(`内射结算(+${g}%)`);
        } else if (key === '淫纹') {
          state.body.physio.enabled = true;
          const parts = val.split(/[,，\s]+/).filter(Boolean);
          let st = null; let dl = 0;
          parts.forEach(pt => {
            if (PHYSIO_CONFIG.tattooStyles[pt]) st = pt;
            else if (/^[+-]?\d+$/.test(pt)) dl = Number(pt);
          });
          if (st === '无') { state.body.physio.tattooStyle = '无'; state.body.physio.tattooLevel = 0; }
          else this.stepTattooLevel(dl || 1, st);
          summary.push(`淫纹→${state.body.physio.tattooStyle}Lv.${state.body.physio.tattooLevel}`);
        } else if (key === '知情' || key === '孕情知情') {
          if (AWARENESS_LEVELS.includes(val)) {
            state.body.physio.awareness = val;
            summary.push(`知情→${val}`);
          }
        }
      });
      if (summary.length) notify();
      return summary;
    },
    setDependency(val) { state.psych.hypnosis.dependency = Math.max(0, Math.min(100, Math.round(val))); notify(); },
    toggleWorldSwitch(id) {
      state.psych.worldSwitches[id] = !state.psych.worldSwitches[id];
      markChange(`sw:${id}`, '世界开关');
      notify();
    },

    // --- 服饰 & 脱衣模拟操作（确认执行才写入状态并记入暴露账本）---
    setUndressLevel(lvl) {
      const prev = state.outfit.undressLevel;
      state.outfit.undressLevel = lvl;
      markChange('outfit:undress', '服饰', UNDRESS_STAGES[lvl].label);
      if (lvl > prev) {
        state.outfit.inner.forEach(it => {
          if (lvl >= it.revealAt) {
            it.unlocked = true;
            it.knowState = '她也知道我知道';
          }
        });
        state.exposure.unshift({
          id: `e_${Date.now()}`,
          who: '在场者',
          field: `服饰·${UNDRESS_STAGES[lvl].label}（${UNDRESS_STAGES[lvl].reveals.slice(0, 2).join('、')}等）`,
          when: `第 ${state.body.counters.c_all} 次记档`,
          how: '脱衣'
        });
      }
      notify();
    },
    unlockOutfitInner(id) {
      const it = state.outfit.inner.find(x => x.id === id);
      if (it) { it.unlocked = true; markChange(`outfit:${id}`, '服饰'); notify(); }
    },

    resetAll() {
      const fresh = structuredClone(initial);
      Object.assign(state, fresh);
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      notify();
    },
    loadStateObject(parsed, { silent = false } = {}) {
      const fresh = structuredClone(initial);
      if (parsed && parsed.resume && parsed.body && parsed.psych && parsed.outfit && parsed.bag) {
        Object.assign(fresh, parsed);
        fresh.localSigils ||= structuredClone(initial.localSigils);
        fresh.bodyMods ||= [];
        fresh.body.physio = { ...structuredClone(initial.body.physio), ...(fresh.body.physio || {}) };
        fresh.bodyMods.forEach(m => {
          if (!m.awareness) m.awareness = m.visibility === 'visible' ? '已知' : m.visibility === 'covered' ? '起疑' : '未知';
        });
        fresh.turnChanges ||= {};
        fresh.psych.commonSenseRules ||= structuredClone(initial.psych.commonSenseRules);
        fresh.psych.obedienceOrders ||= structuredClone(initial.psych.obedienceOrders);
        fresh.psych.memoryTrustBase ??= initial.psych.memoryTrustBase;
        fresh.psych.hypnosis.dormantIds ||= [];
        fresh.psych.hypnosis.params = { ...initial.psych.hypnosis.params, ...(fresh.psych.hypnosis.params || {}) };
        fresh.psych.worldSwitchParams = { ...initial.psych.worldSwitchParams, ...(fresh.psych.worldSwitchParams || {}) };
        if (parsed.exposure?.knownBy) fresh.exposure = parsed.exposure.knownBy;
        if (!fresh.resume.versions[fresh.resume.activeVersion]) {
          fresh.resume.activeVersion = Object.keys(fresh.resume.versions)[0];
        }
      }
      Object.assign(state, fresh);
      if (!silent) notify();
      else listeners.forEach(fn => fn(state));
      return true;
    },
    importJSON(raw) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed.resume || !parsed.body || !parsed.psych || !parsed.outfit || !parsed.bag) return false;
        return this.loadStateObject(parsed);
      } catch {
        return false;
      }
    },

    // 连续量区间描述（让整体敏感与躯壳负荷真正驱动表观与导出文案）
    getVitalSummary() {
      const a = this.getGaugeReadout('g_all_arousal');
      const f = this.getGaugeReadout('g_all_fatigue');
      const arousalText = a.effective <= 25 ? '感官平稳' : a.effective <= 55 ? '微有躁热' : a.effective <= 80 ? '周身敏锐、呼吸渐促' : '感官近乎过载、一触即颤';
      const fatigueText = f.effective <= 30 ? '精力尚充' : f.effective <= 60 ? '微显倦意、专注略降' : f.effective <= 85 ? '明显疲惫、步履微滞（心防松动）' : '濒临脱力虚脱（难以抗拒指令）';
      const maskedFatigue = f.hypno < 0 && f.base >= 65;
      return {
        arousal: a,
        fatigue: f,
        arousalText,
        fatigueText: maskedFatigue ? `${fatigueText}（实则底质负荷 ${f.base}%，正被暗示强压）` : fatigueText
      };
    },

    // --- SillyTavern 导出（高信噪精简版：自动省略常态基线轨，省 Token 且聚焦演出重点）---
    exportSTPrompt(surfaceOnly = false, opts = {}) {
      const rv = state.resume.versions[state.resume.activeVersion];
      const cross = this.computeCrossEffects();
      const vital = this.getVitalSummary();
      const lines = [
        surfaceOnly
          ? `[表层公开状态${opts.charName ? ` · ${opts.charName}` : ''} · ${state.resume.activeVersion}]`
          : `[角色状态${opts.charName ? ` · ${opts.charName}` : ''} · ${state.resume.activeVersion}]`
      ];
      if (!surfaceOnly && opts.blindInner) {
        lines.push('【叙事视角约束】以下里层底录、潜伏暗示与体内隐藏改造仅作后台事实参考，角色本人当前受认知遮蔽完全不知情；在未被明确触发或当面揭穿前，严禁提前自曝或暗示。');
      }
      lines.push(`【简历】${rv.surface.identity} ｜ ${rv.surface.job} ｜ ${rv.surface.claim}`);
      if (!surfaceOnly) {
        const unlocked = state.resume.inner.filter(x => x.unlocked).map(x => `${x.label}:${x.val}`);
        if (unlocked.length) lines.push(`  └ 里层已探明：${unlocked.join('；')}`);
      }
      const wetNote = state.outfit.wetness && state.outfit.wetness !== '干爽' ? `（${state.outfit.wetness}）` : '';
      lines.push(`【体况】衣装=${cross.undressStage.label}${wetNote}；负荷=${vital.fatigue.effective}%(${vital.fatigueText})；敏感=${vital.arousal.effective}%(${vital.arousalText})`);
      if (!surfaceOnly) {
        // 仅导出：受暗示叠加 / 用户手动调校 / 达到高阶(>=4档) / 核心认知轨，过滤平庸常态项
        const notableTracks = TRACKS.map(t => {
          const r = this.getTrackReadout(t);
          const isNotable = r.hypno !== 0
            || r.meta.src === '手动调校'
            || r.effective >= 3
            || t.id === 't_mind_commonsense'
            || t.id === 't_mind_obedience';
          if (!isNotable) return null;
          return `${t.name}=${t.levels[r.effective]}${r.hypno ? `(底${r.base + 1},暗示${r.hypno > 0 ? '+' : ''}${r.hypno})` : ''}`;
        }).filter(Boolean);
        if (notableTracks.length) lines.push(`  └ 显著躯壳维度：${notableTracks.join('；')}`);
        const muts = state.body.chips.cg_mutation || [];
        if (muts.length) lines.push(`  └ 深层异变：${muts.join('、')}`);
        if (state.body.physio?.enabled) {
          const ph = this.getPhysioSummary();
          const phParts = [`周期=${ph.phase.name}(第${ph.day}/28天·${ph.phase.cue})`];
          if (ph.gestationStage !== '未孕') {
            phParts.push(`孕程=${ph.gestationStage}(${ph.gestationWeeks}周·本人${ph.awareness}${ph.gestationCue ? `·${ph.gestationCue}` : ''})`);
          } else if (ph.wombCharge > 0) {
            phParts.push(`宫内留存=${ph.wombCharge}%`);
          }
          if (ph.tattooDesc) phParts.push(`魔导淫纹=${ph.tattooDesc}`);
          lines.push(`  └ 生理与淫纹：${phParts.join('；')}`);
        }
      }
      if (cross.exposedBagInner.length) {
        lines.push(`【背包】随身：${state.bag.surface.map(x => x.name).join('、')} ｜ 已转表藏物：${cross.exposedBagInner.map(x => x.name).join('、')}`);
      } else {
        lines.push(`【背包】${state.bag.surface.map(x => x.name).join('、')}`);
      }
      lines.push(`【心理】表情=${cross.effectiveExpression}；语气=${cross.effectiveTone}；说辞=${state.psych.surface.claim}`);
      if (!surfaceOnly) {
        lines.push(state.psych.mindReadActive
          ? `  └ 读心直录：${state.psych.truthThought}`
          : `  └ 推断：${state.psych.inference.judgment}（${state.psych.inference.confidence}）`);
        if (cross.memoryTamper.length) {
          lines.push(`  └ 记忆可信度 ${cross.effectiveMemoryTrust}%（污染：${cross.memoryTamper.map(m => `${m.name}[${state.psych.hypnosis.params[m.id] || m.defaultParam}]`).join('；')}）`);
        }
        if (state.psych.commonSenseRules.length) {
          lines.push(`  └ 覆写常识：${state.psych.commonSenseRules.map(r => `「${r}」`).join('、')}`);
        }
        if (state.psych.obedienceOrders.length) {
          lines.push(`  └ 核心指令：${state.psych.obedienceOrders.map(r => `「${r}」`).join('、')}`);
        }
        const dormantSet = new Set(state.psych.hypnosis.dormantIds || []);
        const activeIds = state.psych.hypnosis.activeIds.filter(id => !dormantSet.has(id));
        const dormantIds = state.psych.hypnosis.activeIds.filter(id => dormantSet.has(id));
        const fmtHypno = (id) => {
          const m = HYPNO_MODES.find(x => x.id === id);
          const p = state.psych.hypnosis.params[id];
          return p ? `${m.name}(${p})` : m.name;
        };
        if (activeIds.length) {
          lines.push(`  └ 生效暗示(依存${state.psych.hypnosis.dependency}%)：${activeIds.map(fmtHypno).join('；')}`);
        }
        if (dormantIds.length) {
          lines.push(`  └ 潜伏暗示（待触发）：${dormantIds.map(fmtHypno).join('；')}`);
        }
        const activeSw = WORLD_SWITCHES.filter(sw => state.psych.worldSwitches[sw.id]).map(sw => {
          const p = state.psych.worldSwitchParams[sw.id];
          return p ? `${sw.name}(${p})` : sw.name;
        });
        if (activeSw.length) lines.push(`  └ 常世法则：${activeSw.join('；')}`);
      }
      if (cross.undressStage.reveals.length) {
        lines.push(`【服饰】${cross.undressStage.label} → 已转表：${cross.undressStage.reveals.join('、')}`);
      }
      if (!surfaceOnly && state.localSigils?.length) {
        lines.push('【局部支配（其余保持清醒，唯独下列受控）】');
        state.localSigils.forEach(s => {
          lines.push(`  - ${s.targetLabel}[${s.type}·强${s.strength}]：${s.rule}`);
        });
      }
      const exportMods = surfaceOnly
        ? (state.bodyMods || []).filter(m => m.visibility === 'visible' || (m.visibility === 'covered' && state.outfit.undressLevel >= 2))
        : (state.bodyMods || []);
      if (exportMods.length) {
        lines.push('【永久躯壳改造（🔒不可自愈）】');
        exportMods.forEach(m => {
          const visLbl = m.visibility === 'visible' ? '表·外显' : m.visibility === 'covered' ? '半·衣下' : '里·体内';
          const awLbl = m.awareness ? `·本人${m.awareness}` : '';
          lines.push(`  - ${m.subSite}[${m.category}·${visLbl}${awLbl}] ${m.name}：${m.detail}（破绽：${m.sideEffect}）`);
        });
      }
      return lines.join('\n');
    },

    exportCodexLog() {
      const rv = state.resume.versions[state.resume.activeVersion];
      const cross = this.computeCrossEffects();
      return [
        `【中世纪魔导躯壳实验录 · 五板块记档】`,
        `生效简历版：〔${state.resume.activeVersion}〕${rv.surface.identity}`,
        `着装推演：${cross.undressStage.label}（${cross.undressStage.outfitDesc}）`,
        cross.undressStage.reveals.length ? `因脱衣转表项：${cross.undressStage.reveals.join('、')}。` : `表里遮蔽完整，尚无因着装暴露之里项。`,
        `心理观测：${state.psych.mindReadActive ? '【读心直录】' + state.psych.truthThought : '【推断】' + state.psych.inference.judgment + '（依据：' + state.psych.inference.evidence + '）'}`,
        `催眠依存度：${state.psych.hypnosis.dependency}% ｜ 生效模式：${state.psych.hypnosis.activeIds.map(id => HYPNO_MODES.find(m => m.id === id)?.name).join('、') || '无'}`,
        `暴露账本最新：${state.exposure[0] ? `${state.exposure[0].who} 通过「${state.exposure[0].how}」知晓 ${state.exposure[0].field}` : '暂无'}`
      ].join('\n');
    },

    exportSpecJSON() {
      return JSON.stringify({
        resume: state.resume,
        body: { surface: state.body.surface, gauges: state.body.gauges, tracks: state.body.tracks, trackMeta: state.body.trackMeta, markVisibility: state.body.markVisibility },
        bag: state.bag,
        psych: state.psych,
        outfit: state.outfit,
        localSigils: state.localSigils,
        bodyMods: state.bodyMods,
        exposure: { knownBy: state.exposure },
        turnChanges: state.turnChanges
      }, null, 2);
    }
  };
}
