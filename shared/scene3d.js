import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { ZONES, SUB_HOTSPOTS, XRAY_REGISTRY } from './data.js';

const FIGURE_H = 1.8;

// 达·芬奇手绘墨线与交叉排线着色器（在羊皮纸上呈现铜版画/铁胆墨水素描感）
function createDaVinciSketchMaterial({
  inkHex = '#2c1d13',
  paperHex = '#efe3c8',
  paperOpacity = 0.88,
  hatchStrength = 0.72,
  outlinePower = 2.1,
  xrayFade = 0.0
} = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: xrayFade < 0.5,
    side: THREE.DoubleSide,
    uniforms: {
      uInk: { value: new THREE.Color(inkHex) },
      uPaper: { value: new THREE.Color(paperHex) },
      uPaperOpacity: { value: paperOpacity },
      uHatchStrength: { value: hatchStrength },
      uOutlinePower: { value: outlinePower },
      uXrayFade: { value: xrayFade }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uInk;
      uniform vec3 uPaper;
      uniform float uPaperOpacity;
      uniform float uHatchStrength;
      uniform float uOutlinePower;
      uniform float uXrayFade;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(vec3(0.55, 0.75, 0.65));

        float ndv = abs(dot(N, V));
        float ndl = dot(N, L) * 0.5 + 0.5;

        // 铁胆墨水轮廓线（外缘 + 内折线）
        float contour = smoothstep(0.46, 0.82, pow(1.0 - ndv, uOutlinePower));
        float fineEdge = smoothstep(0.28, 0.55, pow(1.0 - ndv, uOutlinePower * 1.4)) * 0.42;

        // 屏幕空间斜向手绘排线（单向 + 暗部交叉排线）
        vec2 sc = gl_FragCoord.xy;
        float h1 = smoothstep(0.68, 0.92, sin((sc.x + sc.y) * 1.15));
        float h2 = smoothstep(0.72, 0.95, sin((sc.x - sc.y * 0.92) * 1.25));
        // 轻微纸张手绘抖动
        float grain = fract(sin(dot(floor(sc * 0.5), vec2(12.9898, 78.233))) * 43758.5453);
        float shade = 1.0 - ndl;

        float hatch = 0.0;
        if (shade > 0.36) hatch += h1 * smoothstep(0.36, 0.68, shade) * 0.62;
        if (shade > 0.58) hatch += h2 * smoothstep(0.58, 0.88, shade) * 0.58;
        hatch *= uHatchStrength * (0.85 + 0.25 * grain);

        // 局部透视硫酸纸模式：大幅减弱纸底与排线，仅保留优雅手绘墨水轮廓线
        float inkAmt = clamp(contour * 0.96 + fineEdge + hatch * (1.0 - uXrayFade * 0.82), 0.0, 1.0);
        vec3 col = mix(uPaper, uInk, inkAmt);
        float alpha = mix(
          clamp(uPaperOpacity * 0.62 + inkAmt * 0.52, 0.16, 0.96),
          clamp(inkAmt * 0.78 + 0.05, 0.05, 0.82),
          uXrayFade
        );
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
}

// 菲涅尔全息/琉璃着色器（用于 cyber & arcane 外壳及 minimal 透视态）
function createFresnelMaterial(colorHex, rimHex, opacity = 0.32, power = 2.4) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uRimColor: { value: new THREE.Color(rimHex) },
      uOpacity: { value: opacity },
      uPower: { value: power },
      uTime: { value: 0 },
      uScanline: { value: 0 }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uRimColor;
      uniform float uOpacity;
      uniform float uPower;
      uniform float uTime;
      uniform float uScanline;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), uPower);
        float scan = uScanline > 0.5 ? (0.85 + 0.15 * sin(vWorldPos.y * 55.0 - uTime * 3.2)) : 1.0;
        vec3 col = mix(uColor, uRimColor, clamp(fresnel * 1.25, 0.0, 1.0)) * scan;
        float alpha = clamp(uOpacity * 0.45 + fresnel * uOpacity * 1.6, 0.04, 0.92);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
}

// 备用示意人偶（仅在无 HTTP 服务直接 file:// 打开导致 FBX 被浏览器拦截时兜底）
function buildFallbackMannequin() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xd0d7e2, roughness: 0.45, metalness: 0.1 });
  const add = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    g.add(m);
  };
  add(new THREE.SphereGeometry(0.11, 24, 20), 0, 1.66, 0, 0.92, 1.12, 0.95); // 头
  add(new THREE.CylinderGeometry(0.048, 0.056, 0.11, 16), 0, 1.50, 0); // 颈
  add(new THREE.CapsuleGeometry(0.15, 0.24, 12, 20), 0, 1.28, 0, 1.05, 1.0, 0.68); // 胸
  add(new THREE.CapsuleGeometry(0.115, 0.16, 12, 20), 0, 1.05, 0, 0.96, 1.0, 0.68); // 腰
  add(new THREE.SphereGeometry(0.165, 24, 18), 0, 0.90, 0, 1.08, 0.85, 0.78); // 盆
  // 臂
  [-1, 1].forEach(s => {
    add(new THREE.CapsuleGeometry(0.045, 0.24, 8, 14), s * 0.22, 1.24, 0);
    add(new THREE.CapsuleGeometry(0.036, 0.24, 8, 14), s * 0.25, 0.94, 0.02);
    // 腿
    add(new THREE.CapsuleGeometry(0.072, 0.34, 10, 16), s * 0.095, 0.64, 0);
    add(new THREE.CapsuleGeometry(0.05, 0.34, 10, 16), s * 0.09, 0.25, -0.01);
    add(new THREE.BoxGeometry(0.08, 0.055, 0.18), s * 0.09, 0.03, 0.04);
  });
  return g;
}

// 沿 3D 曲线生成变半径有机管腔几何体（用于精确塑造 J 形胃囊、肠道、咽喉通道）
function createVariableTube(curve, radiusFn, tubularSegs = 28, radialSegs = 12) {
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions = [];
  const indices = [];
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radiusFn(t);
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(a);
      const cos = -Math.cos(a);
      v.copy(p)
        .addScaledVector(N, r * cos)
        .addScaledVector(B, r * sin);
      positions.push(v.x, v.y, v.z);
    }
  }
  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// 构建可插拔的 3D 透视器官示意组
function buildXrayOrgans(theme) {
  const root = new THREE.Group();
  const organs = {};

  const isCodex = theme === 'codex';
  const makeGlowMat = (hex, opacity = 0.85, wireframe = false) =>
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex),
      transparent: true,
      opacity: isCodex ? Math.min(0.95, opacity + 0.15) : opacity,
      wireframe,
      depthTest: false,
      blending: isCodex ? THREE.NormalBlending : THREE.AdditiveBlending
    });

  // 1. 脑部透视 (brain)：带沟回褶皱的左右大脑半球 + 后下方小脑 + 脑干 + 倾斜法阵环
  {
    const g = new THREE.Group();
    const cfg = XRAY_REGISTRY.brain;
    g.position.set(cfg.anchor[0], cfg.anchor[1] * FIGURE_H, cfg.anchor[2]);
    const col = theme === 'codex' ? '#9e2a2b' : (theme === 'arcane' ? '#f59e0b' : cfg.color);
    const fillCol = theme === 'codex' ? '#c84b31' : '#ffffff';
    const subCol = theme === 'codex' ? '#1e4e79' : '#38bdf8';

    // 生成带大脑皮层沟回（gyri/sulci）起伏的半球几何体
    const makeLobe = (side) => {
      const geo = new THREE.SphereGeometry(0.044, 22, 18);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);
        // 内侧纵裂面压平，额叶/枕叶拉长
        if (x * side < 0) x *= 0.35;
        z *= 1.32;
        y *= 0.96;
        // 沟回波纹褶皱
        const fold = Math.sin(x * 145 + y * 95) * Math.cos(z * 125 - y * 110) * 0.0028;
        const len = Math.hypot(x, y, z) || 1;
        pos.setXYZ(i, x + (x / len) * fold, y + (y / len) * fold, z + (z / len) * fold);
      }
      geo.computeVertexNormals();
      const wire = new THREE.Mesh(geo, makeGlowMat(col, 0.68, true));
      wire.position.set(side * 0.022, 0.012, 0.004);
      const core = new THREE.Mesh(geo, makeGlowMat(fillCol, 0.24, false));
      core.scale.setScalar(0.88);
      core.position.copy(wire.position);
      return [wire, core];
    };

    const [lW, lC] = makeLobe(-1);
    const [rW, rC] = makeLobe(1);

    // 小脑（后下方双叶）
    [-1, 1].forEach(s => {
      const cb = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), makeGlowMat(subCol, 0.65, true));
      cb.scale.set(1.05, 0.78, 0.92);
      cb.position.set(s * 0.016, -0.026, -0.024);
      g.add(cb);
    });

    // 脑干（延髓向颈椎自然过渡）
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.010, -0.004),
      new THREE.Vector3(0, -0.032, -0.010),
      new THREE.Vector3(0, -0.058, -0.014)
    ]);
    const stem = new THREE.Mesh(
      createVariableTube(stemCurve, t => 0.011 - t * 0.003, 12, 10),
      makeGlowMat(col, 0.62, true)
    );

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.0018, 8, 56), makeGlowMat(col, 0.58));
    ring1.rotation.set(Math.PI / 2.5, 0.14, 0);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.0015, 8, 56), makeGlowMat(subCol, 0.48));
    ring2.rotation.set(Math.PI / 2.1, -0.22, 0);

    g.add(lW, lC, rW, rC, stem, ring1, ring2);
    g.userData = { ring1, ring2, core: lC, baseScale: 1 };
    g.visible = false;
    root.add(g);
    organs.brain = g;
  }

  // 2. 咽喉透视 (throat)：口腔后段 → 咽峡 → 喉部软骨环 → 食道/气管通道
  {
    const g = new THREE.Group();
    const cfg = XRAY_REGISTRY.throat;
    g.position.set(cfg.anchor[0], cfg.anchor[1] * FIGURE_H, cfg.anchor[2]);
    const col = theme === 'codex' ? '#1e4e79' : (theme === 'arcane' ? '#fbbf24' : cfg.color);
    const accentCol = theme === 'codex' ? '#9e2a2b' : col;

    // 咽喉至食道自然弧形主通道
    const pharynxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.062, 0.032),  // 口腔后段
      new THREE.Vector3(0, 0.048, 0.008),  // 软腭/咽峡折角
      new THREE.Vector3(0, 0.018, -0.004), // 喉咽
      new THREE.Vector3(0, -0.028, -0.006),// 颈段食道
      new THREE.Vector3(0, -0.074, -0.008) // 胸廓入口
    ]);
    const canalGeo = createVariableTube(
      pharynxCurve,
      t => t < 0.25 ? (0.016 - t * 0.016) : (0.012 + Math.sin(t * Math.PI) * 0.003),
      24, 12
    );
    const canalWire = new THREE.Mesh(canalGeo, makeGlowMat(col, 0.68, true));
    const canalCore = new THREE.Mesh(canalGeo, makeGlowMat(col, 0.24, false));

    // 前侧喉结与气管 C 形软骨环（极具辨识度的咽喉特征）
    for (let i = 0; i < 6; i++) {
      const y = 0.018 - i * 0.014;
      const r = i === 0 ? 0.016 : 0.0125;
      const cart = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.0018, 6, 20, Math.PI * 1.35),
        makeGlowMat(i === 0 ? accentCol : col, 0.82)
      );
      cart.position.set(0, y, 0.004);
      cart.rotation.set(Math.PI / 2, 0, -Math.PI * 0.175);
      g.add(cart);
    }

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0016, 8, 44), makeGlowMat(accentCol, 0.55));
    ring1.rotation.set(Math.PI / 2.5, 0.15, 0);
    ring1.position.y = 0.015;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0013, 8, 44), makeGlowMat(col, 0.45));
    ring2.rotation.set(Math.PI / 2.2, -0.18, 0);
    ring2.position.y = -0.025;

    g.add(canalWire, canalCore, ring1, ring2);
    g.userData = { ring1, ring2, core: canalCore, baseScale: 1 };
    g.visible = false;
    root.add(g);
    organs.throat = g;
  }

  // 3. 肠胃透视 (stomach)：解剖准确的 J 形胃囊（位于人物左侧 = 屏幕右侧 +X）+ 十二指肠 + 肠道盘曲
  {
    const g = new THREE.Group();
    const cfg = XRAY_REGISTRY.stomach;
    g.position.set(cfg.anchor[0], cfg.anchor[1] * FIGURE_H, cfg.anchor[2]);
    const col = theme === 'codex' ? '#9a6b16' : (theme === 'arcane' ? '#f59e0b' : cfg.color);
    const fillCol = theme === 'codex' ? '#c26d1f' : col;
    const accentCol = theme === 'codex' ? '#9e2a2b' : '#fbbf24';

    // 贲门(中上) → 胃底/胃体(人物左侧 +X 膨大) → 胃窦 → 幽门(跨中线向 -X 收束)
    const stomachCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.008, 0.068, -0.004), // 食道下段/贲门
      new THREE.Vector3(0.038, 0.052, 0.004),  // 胃底穹隆
      new THREE.Vector3(0.044, 0.016, 0.010),  // 胃体大弯
      new THREE.Vector3(0.020, -0.018, 0.012), // 胃角/胃窦
      new THREE.Vector3(-0.018, -0.014, 0.004),// 幽门
      new THREE.Vector3(-0.032, -0.034, -0.004)// 十二指肠降部
    ]);
    const stomachGeo = createVariableTube(
      stomachCurve,
      t => {
        if (t < 0.12) return 0.009 + t * 0.08;
        if (t < 0.55) return 0.019 + Math.sin(((t - 0.12) / 0.43) * Math.PI) * 0.019;
        return Math.max(0.008, 0.020 - (t - 0.55) * 0.028);
      },
      30, 14
    );
    const pouchWire = new THREE.Mesh(stomachGeo, makeGlowMat(col, 0.76, true));
    const pouchCore = new THREE.Mesh(stomachGeo, makeGlowMat(fillCol, 0.30, false));

    // 下方蜿蜒盘曲的肠道示意（小肠/横结肠盘曲感）
    const gutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.032, -0.034, -0.004),
      new THREE.Vector3(-0.014, -0.048, 0.006),
      new THREE.Vector3(0.034, -0.046, 0.008),
      new THREE.Vector3(0.036, -0.064, 0.006),
      new THREE.Vector3(-0.030, -0.066, 0.006),
      new THREE.Vector3(-0.026, -0.084, 0.004),
      new THREE.Vector3(0.022, -0.084, 0.002)
    ]);
    const gutWire = new THREE.Mesh(
      createVariableTube(gutCurve, () => 0.0075, 36, 8),
      makeGlowMat(accentCol, 0.52, true)
    );

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.0018, 8, 52), makeGlowMat(accentCol, 0.52));
    ring1.rotation.set(Math.PI / 2.5, 0.14, 0);
    ring1.position.y = -0.006;

    g.add(pouchWire, pouchCore, gutWire, ring1);
    g.userData = { ring1, core: pouchCore, pouch: pouchWire, baseScale: 1 };
    g.visible = false;
    root.add(g);
    organs.stomach = g;
  }

  // 4. 子宫透视 (uterus)：倒梨形宫体 + 宫颈 + 左右严格对称输卵管与卵巢
  {
    const g = new THREE.Group();
    const cfg = XRAY_REGISTRY.uterus;
    g.position.set(cfg.anchor[0], cfg.anchor[1] * FIGURE_H, cfg.anchor[2]);
    const col = theme === 'codex' ? '#9e2a2b' : (theme === 'arcane' ? '#e11d48' : cfg.color);
    const fillCol = theme === 'codex' ? '#c84b31' : '#f472b6';
    const subCol = theme === 'codex' ? '#1e4e79' : '#f472b6';

    // 使用 LatheGeometry 精确塑造倒梨形子宫（宫底圆润、宫体宽、峡部收束、宫颈细长）
    const profile = [
      new THREE.Vector2(0.004, -0.056), // 宫颈外口
      new THREE.Vector2(0.011, -0.050), // 宫颈下段
      new THREE.Vector2(0.012, -0.032), // 宫颈上段
      new THREE.Vector2(0.015, -0.018), // 峡部收腰
      new THREE.Vector2(0.026, 0.002),  // 宫体中段
      new THREE.Vector2(0.035, 0.022),  // 宫角宽处
      new THREE.Vector2(0.030, 0.038),  // 宫底肩部
      new THREE.Vector2(0.016, 0.045),  // 宫底穹顶
      new THREE.Vector2(0.000, 0.047)   // 宫底顶点
    ];
    const wombGeo = new THREE.LatheGeometry(profile, 22);
    const womb = new THREE.Mesh(wombGeo, makeGlowMat(col, 0.72, true));
    womb.scale.set(1.0, 1.0, 0.56);

    const core = new THREE.Mesh(wombGeo, makeGlowMat(fillCol, 0.32, false));
    core.scale.set(0.84, 0.88, 0.45);

    // 两侧完全镜像对称的输卵管（无缝衔接宫角，外展拱起后包绕卵巢）+ 杏仁形卵巢
    [-1, 1].forEach(s => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.028, 0.027, 0.0),
        new THREE.Vector3(s * 0.050, 0.034, -0.002),
        new THREE.Vector3(s * 0.072, 0.028, -0.005),
        new THREE.Vector3(s * 0.080, 0.012, -0.006),
        new THREE.Vector3(s * 0.072, 0.001, -0.004)
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.0042, 8, false);
      const tube = new THREE.Mesh(tubeGeo, makeGlowMat(col, 0.85, false));

      // 输卵管伞端微张花萼
      const fimbria = new THREE.Mesh(
        new THREE.ConeGeometry(0.009, 0.012, 8, 1, true),
        makeGlowMat(col, 0.78, true)
      );
      fimbria.position.set(s * 0.071, 0.000, -0.004);
      fimbria.rotation.z = s * 0.65;

      // 卵巢（杏仁状，悬于输卵管拱弧下方）
      const ovary = new THREE.Mesh(
        new THREE.SphereGeometry(0.011, 14, 12),
        makeGlowMat(fillCol, 0.68, false)
      );
      ovary.scale.set(1.25, 0.82, 0.68);
      ovary.position.set(s * 0.058, 0.008, -0.004);

      const ovaryWire = new THREE.Mesh(
        new THREE.SphereGeometry(0.012, 10, 8),
        makeGlowMat(col, 0.75, true)
      );
      ovaryWire.scale.set(1.25, 0.82, 0.68);
      ovaryWire.position.copy(ovary.position);

      g.add(tube, fimbria, ovary, ovaryWire);
    });

    // 柔和倾斜魔导测量环（避免正平视变成一条生硬横线）
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.0018, 8, 56), makeGlowMat(col, 0.55));
    ring1.rotation.set(Math.PI / 2.6, 0.12, 0);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.0014, 8, 56), makeGlowMat(subCol, 0.45));
    ring2.rotation.set(Math.PI / 2.2, -0.18, 0);

    g.add(womb, core, ring1, ring2);
    g.userData = { ring1, ring2, core, womb, baseScale: 1 };
    g.visible = false;
    root.add(g);
    organs.uterus = g;
  }

  // 5. 盆腔深层通道 (pelvis_deep)：膀胱 + 尿道与内腔通道示意
  {
    const g = new THREE.Group();
    const cfg = XRAY_REGISTRY.pelvis_deep;
    g.position.set(cfg.anchor[0], cfg.anchor[1] * FIGURE_H, cfg.anchor[2]);
    const col = theme === 'codex' ? '#1e4e79' : (theme === 'arcane' ? '#fb7185' : cfg.color);
    const accentCol = theme === 'codex' ? '#9e2a2b' : col;

    // 膀胱球囊
    const bladder = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 14), makeGlowMat(col, 0.65, true));
    bladder.scale.set(1.15, 0.9, 0.85);
    bladder.position.set(0, 0.018, 0.012);
    const bladderCore = new THREE.Mesh(new THREE.SphereGeometry(0.021, 14, 12), makeGlowMat(col, 0.28, false));
    bladderCore.scale.copy(bladder.scale);
    bladderCore.position.copy(bladder.position);

    // 尿道向下通道
    const urethraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.002, 0.012),
      new THREE.Vector3(0, -0.022, 0.010),
      new THREE.Vector3(0, -0.044, 0.006)
    ]);
    const urethra = new THREE.Mesh(
      createVariableTube(urethraCurve, () => 0.0045, 12, 8),
      makeGlowMat(accentCol, 0.82, false)
    );

    // 后侧内腔通道
    const canalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.026, -0.010),
      new THREE.Vector3(0, -0.010, -0.008),
      new THREE.Vector3(0, -0.046, -0.006)
    ]);
    const canal = new THREE.Mesh(
      createVariableTube(canalCurve, t => 0.010 - t * 0.002, 14, 10),
      makeGlowMat(accentCol, 0.58, true)
    );

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.0018, 8, 48), makeGlowMat(accentCol, 0.55));
    ring1.rotation.set(Math.PI / 2.5, 0.14, 0);

    g.add(bladder, bladderCore, urethra, canal, ring1);
    g.userData = { ring1, core: bladderCore, baseScale: 1 };
    g.visible = false;
    root.add(g);
    organs.pelvis_deep = g;
  }

  return { root, organs };
}

export class BodyStage3D {
  constructor(container, options = {}) {
    this.container = container;
    this.theme = options.theme || 'cyber'; // 'cyber' | 'arcane' | 'minimal'
    this.onSelectZone = options.onSelectZone || (() => {});
    this.onSelectSub = options.onSelectSub || (() => {});
    this.onLoadStatus = options.onLoadStatus || (() => {});

    this.activeZoneId = 'ALL';
    this.activeSubId = null;
    this.activeXrayId = null;
    this.xrayIntensity = 0.5;
    this.viewMode = 'shell'; // 'shell' | 'xray' | 'inner'
    this.hotspotMode = 'auto'; // 'auto' | 'all' | 'none'

    this.figureMeshes = [];
    this.materials = {};
    this.hotspotEls = new Map();
    this.targetLook = new THREE.Vector3(0, 0.90, 0);
    this.targetCam = new THREE.Vector3(0, 0.94, 3.05);
    this.lerping = false;

    this._initScene();
    this._initStageDecor();
    this._initXray();
    this._initBoundRings();
    this._initHotspotLayer();
    this._loadFigure();
    this._bindEvents();
    this._animate();
  }

  _initScene() {
    const w = this.container.clientWidth || 390;
    const h = this.container.clientHeight || 360;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.05, 50);
    this.camera.position.copy(this.targetCam);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.theme === 'minimal' ? 1.12 : 1.05;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.48;
    this.controls.maxDistance = 4.0;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.target.copy(this.targetLook);
    this.controls.addEventListener('start', () => { this.lerping = false; });

    // 主题化灯光
    if (this.theme === 'cyber') {
      this.scene.add(new THREE.AmbientLight(0x88ccff, 0.75));
      const key = new THREE.DirectionalLight(0x38bdf8, 1.4); key.position.set(2, 3, 2.5);
      const rim = new THREE.DirectionalLight(0xf59e0b, 0.8); rim.position.set(-2.5, 2, -2);
      this.scene.add(key, rim);
    } else if (this.theme === 'arcane') {
      this.scene.add(new THREE.AmbientLight(0x6b4c5a, 0.65));
      const spot = new THREE.SpotLight(0xffd79a, 3.2, 10, Math.PI / 4, 0.6);
      spot.position.set(0.8, 3.4, 1.8);
      const rim1 = new THREE.DirectionalLight(0xd946ef, 0.9); rim1.position.set(-2.2, 1.8, -2);
      const rim2 = new THREE.DirectionalLight(0xe11d48, 0.7); rim2.position.set(2.2, 1.0, -1.6);
      this.scene.add(spot, rim1, rim2);
    } else {
      // minimal studio
      this.scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.15));
      const key = new THREE.DirectionalLight(0xffffff, 1.25); key.position.set(1.8, 2.8, 2.4);
      const fill = new THREE.DirectionalLight(0xe2e8f0, 0.65); fill.position.set(-2.2, 1.6, 1.2);
      const rim = new THREE.DirectionalLight(0x94a3b8, 0.7); rim.position.set(0, 2.2, -2.5);
      this.scene.add(key, fill, rim);
    }
  }

  _initStageDecor() {
    this.decorGroup = new THREE.Group();
    if (this.theme === 'cyber') {
      // 全息底座环 + 身高标尺
      const ring1 = new THREE.Mesh(
        new THREE.RingGeometry(0.46, 0.485, 64),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      ring1.rotation.x = -Math.PI / 2;
      const ring2 = new THREE.Mesh(
        new THREE.RingGeometry(0.62, 0.632, 64),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
      );
      ring2.rotation.x = -Math.PI / 2;
      const grid = new THREE.PolarGridHelper(0.65, 12, 4, 48, 0x1e3a5f, 0x0f2540);
      grid.position.y = -0.002;
      // 垂直 0-1 标尺线
      const rulerGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.56, 0, 0), new THREE.Vector3(-0.56, FIGURE_H, 0)
      ]);
      const ruler = new THREE.Line(rulerGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 }));
      this.decorGroup.add(ring1, ring2, grid, ruler);
      this.spinRing = ring1;
    } else if (this.theme === 'arcane') {
      // 石质圆台 + 鎏金法阵环 + 微尘粒子
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.54, 0.60, 0.06, 48),
        new THREE.MeshStandardMaterial({ color: 0x1c1418, roughness: 0.78, metalness: 0.25 })
      );
      plinth.position.y = -0.032;
      const goldRing = new THREE.Mesh(
        new THREE.RingGeometry(0.50, 0.52, 64),
        new THREE.MeshBasicMaterial({ color: 0xd8b470, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      goldRing.rotation.x = -Math.PI / 2; goldRing.position.y = 0.002;
      // 漂浮粒子
      const count = 48;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 1.8;
        pos[i * 3 + 1] = Math.random() * 2.1;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 1.8;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xf5d08a, size: 0.018, transparent: true, opacity: 0.55 }));
      this.particles = pts;
      this.spinRing = goldRing;
      this.decorGroup.add(plinth, goldRing, pts);
    } else if (this.theme === 'codex') {
      // 维特鲁威比例圆环与手稿线框固定绘制在羊皮纸背景 SVG 层，不随 3D 镜头旋转
    } else {
      // 极简影棚柔影圆盘
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(0.58, 64),
        new THREE.MeshBasicMaterial({ color: 0xdbe2ec, transparent: true, opacity: 0.65 })
      );
      disc.rotation.x = -Math.PI / 2; disc.position.y = -0.001;
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(0.57, 0.585, 64),
        new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
      );
      rim.rotation.x = -Math.PI / 2;
      this.decorGroup.add(disc, rim);
    }
    this.scene.add(this.decorGroup);
  }

  _initXray() {
    const built = buildXrayOrgans(this.theme);
    this.xrayRoot = built.root;
    this.xrayOrgans = built.organs;
    this.scene.add(this.xrayRoot);
  }

  // 局部部位支配：3D 紫晶束缚符文环（与朱砂解剖透视视觉区分）
  _initBoundRings() {
    this.boundRoot = new THREE.Group();
    this.boundRings = new Map();
    const isCodex = this.theme === 'codex';
    const mat1 = new THREE.MeshBasicMaterial({
      color: 0x7e22ce, transparent: true, opacity: isCodex ? 0.85 : 0.78,
      depthTest: false, blending: isCodex ? THREE.NormalBlending : THREE.AdditiveBlending
    });
    const mat2 = new THREE.MeshBasicMaterial({
      color: 0xa855f7, transparent: true, opacity: isCodex ? 0.65 : 0.58,
      depthTest: false, blending: isCodex ? THREE.NormalBlending : THREE.AdditiveBlending
    });

    ZONES.filter(z => z.id !== 'ALL').forEach(z => {
      const g = new THREE.Group();
      g.position.set(z.anchor[0], z.anchor[1] * FIGURE_H, z.anchor[2]);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.0028, 8, 40), mat1);
      r1.rotation.set(Math.PI / 2.4, 0.2, 0);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.0018, 6, 36), mat2);
      r2.rotation.set(Math.PI / 2.1, -0.25, 0);
      g.add(r1, r2);
      g.userData = { r1, r2 };
      g.visible = false;
      this.boundRoot.add(g);
      this.boundRings.set(z.id, g);
    });
    this.scene.add(this.boundRoot);
  }

  setBoundZones(zoneIds = []) {
    const set = new Set(zoneIds);
    this.boundRings?.forEach((g, zid) => {
      g.visible = set.has(zid);
    });
  }

  _prepareMaterials() {
    if (this.theme === 'cyber') {
      this.materials.shell = createFresnelMaterial('#0c2842', '#38bdf8', 0.44, 2.1);
      this.materials.shell.uniforms.uScanline.value = 1;
      this.materials.xray = createFresnelMaterial('#071a2e', '#38bdf8', 0.22, 2.6);
      this.materials.xray.uniforms.uScanline.value = 1;
      this.materials.inner = createFresnelMaterial('#040c16', '#1e40af', 0.08, 3.2);
    } else if (this.theme === 'arcane') {
      this.materials.shell = createFresnelMaterial('#241620', '#e6c27a', 0.56, 2.0);
      this.materials.xray = createFresnelMaterial('#180d14', '#e11d48', 0.24, 2.5);
      this.materials.inner = createFresnelMaterial('#12090f', '#b45309', 0.09, 3.0);
    } else if (this.theme === 'codex') {
      this.materials.shell = createDaVinciSketchMaterial({
        inkHex: '#2b1c12', paperHex: '#f1e5cc', paperOpacity: 0.88, hatchStrength: 0.78, outlinePower: 2.0, xrayFade: 0.0
      });
      this.materials.xray = createDaVinciSketchMaterial({
        inkHex: '#4a3322', paperHex: '#f1e5cc', paperOpacity: 0.35, hatchStrength: 0.35, outlinePower: 2.3, xrayFade: 0.82
      });
      this.materials.inner = createDaVinciSketchMaterial({
        inkHex: '#7a5c43', paperHex: '#f1e5cc', paperOpacity: 0.14, hatchStrength: 0.1, outlinePower: 2.8, xrayFade: 0.96
      });
    } else {
      this.materials.shell = new THREE.MeshStandardMaterial({
        color: 0xe8edf4, roughness: 0.42, metalness: 0.06
      });
      this.materials.xray = createFresnelMaterial('#94a3b8', '#475569', 0.24, 2.2);
      this.materials.inner = createFresnelMaterial('#cbd5e1', '#64748b', 0.09, 2.8);
    }
  }

  _loadFigure() {
    this._prepareMaterials();
    const loader = new FBXLoader();
    const onModelReady = (obj, isFallback = false) => {
      // 该 FBX 原始朝向偏向 +X（侧面），绕 Y 轴旋转 -90° 使其正面正对镜头 (+Z)
      if (!isFallback) {
        obj.rotation.y = -Math.PI / 2;
      }
      // 归一化包围盒：脚底对齐 y = 0，总高度 = FIGURE_H (1.8)
      obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const scale = size.y > 0.0001 ? FIGURE_H / size.y : 1;
      obj.scale.multiplyScalar(scale);
      obj.updateMatrixWorld(true);

      const box2 = new THREE.Box3().setFromObject(obj);
      const center2 = new THREE.Vector3();
      box2.getCenter(center2);
      obj.position.x -= center2.x;
      obj.position.z -= center2.z;
      obj.position.y -= box2.min.y;

      this.figureMeshes = [];
      obj.traverse(child => {
        if (child.isMesh) {
          this.figureMeshes.push(child);
        }
      });
      this.figureGroup = obj;
      this.scene.add(obj);
      this._applyMaterialMode();
      this.onLoadStatus(isFallback ? 'fallback' : 'fbx');
    };

    loader.load(
      './f9b0cc88-369a-4dfc-ba0e-e569a70fb9e1.fbx',
      (fbx) => onModelReady(fbx, false),
      undefined,
      () => onModelReady(buildFallbackMannequin(), true)
    );
  }

  _applyMaterialMode() {
    const effective = (this.viewMode === 'shell' && this.activeXrayId) ? 'xray' : this.viewMode;
    const mat = this.materials[effective] || this.materials.shell;
    this.figureMeshes.forEach(m => { m.material = mat; });
  }

  _initHotspotLayer() {
    this.hotspotLayer = document.createElement('div');
    this.hotspotLayer.className = 'hs-layer';
    this.container.appendChild(this.hotspotLayer);

    // 10 个身体主部位热点（ALL 总览不需要身体点）
    ZONES.filter(z => z.id !== 'ALL').forEach(z => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hs-dot hs-primary';
      btn.dataset.id = z.id;
      btn.innerHTML = `<span class="hs-core"></span><span class="hs-label">${z.name}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSelectZone(z.id);
      });
      this.hotspotLayer.appendChild(btn);
      this.hotspotEls.set(`Z:${z.id}`, { el: btn, anchor: z.anchor, type: 'primary', zoneId: z.id });
    });

    // 12 个次级部位热点
    SUB_HOTSPOTS.forEach(s => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hs-dot hs-sub';
      btn.dataset.id = s.id;
      btn.innerHTML = `<span class="hs-core"></span><span class="hs-label">${s.name}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.activeSubId = s.id;
        this.focusPoint(s.anchor, [0.22, 0.02, 0.56]);
        this.onSelectSub(s);
      });
      this.hotspotLayer.appendChild(btn);
      this.hotspotEls.set(`S:${s.id}`, { el: btn, anchor: s.anchor, type: 'sub', parent: s.parent, id: s.id });
    });
  }

  focusPoint(anchor, camOffset = [0.24, 0.03, 0.85]) {
    // 方向 B 为全屏舞台 + 底部抽屉遮挡下半屏，将目标视点微向下偏，使聚焦部位稳居上半屏可视区中央
    const sheetShift = this.theme === 'arcane' ? -0.18 * (camOffset[2] / 1.1) : 0;
    this.targetLook.set(anchor[0], anchor[1] * FIGURE_H + sheetShift, anchor[2]);
    this.targetCam.set(
      this.targetLook.x + camOffset[0],
      this.targetLook.y + camOffset[1],
      this.targetLook.z + camOffset[2]
    );
    this.lerping = true;
  }

  focusZone(zoneId) {
    this.activeZoneId = zoneId;
    this.activeSubId = null;
    const z = ZONES.find(x => x.id === zoneId) || ZONES[0];
    this.focusPoint(z.anchor, z.camOffset);
  }

  setXray(organId, intensity01 = 0.5) {
    this.activeXrayId = organId || null;
    this.xrayIntensity = Math.max(0.15, Math.min(1, intensity01));
    Object.entries(this.xrayOrgans).forEach(([id, group]) => {
      group.visible = (id === this.activeXrayId);
    });
    this._applyMaterialMode();
    if (organId && XRAY_REGISTRY[organId]) {
      const cfg = XRAY_REGISTRY[organId];
      this.focusPoint(cfg.anchor, cfg.camOffset);
    }
  }

  setViewMode(mode) {
    this.viewMode = mode;
    this._applyMaterialMode();
  }

  setHotspotMode(mode) {
    this.hotspotMode = mode;
  }

  resetCamera() {
    this.focusZone('ALL');
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _bindEvents() {
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(this.container);
  }

  _updateHotspots() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const v = new THREE.Vector3();

    this.hotspotEls.forEach((item) => {
      let show = false;
      if (this.hotspotMode === 'none') {
        show = false;
      } else if (this.hotspotMode === 'auto' && this.activeXrayId) {
        // 透视聚焦放大时自动隐藏 3D 热点标签，避免遮挡器官与顶部徽章
        show = false;
      } else if (this.hotspotMode === 'all') {
        show = true;
      } else {
        // auto 双层防拥挤策略：默认只显示主部位；聚焦某主部位时展开该部位的次级热点
        if (item.type === 'primary') {
          show = true;
        } else {
          show = (item.parent === this.activeZoneId);
        }
      }

      if (!show) {
        item.el.style.display = 'none';
        return;
      }

      v.set(item.anchor[0], item.anchor[1] * FIGURE_H, item.anchor[2]);
      v.project(this.camera);

      if (v.z > 1) {
        item.el.style.display = 'none';
        return;
      }

      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      item.el.style.display = 'flex';
      item.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

      const isActive = (item.type === 'primary' && item.zoneId === this.activeZoneId)
        || (item.type === 'sub' && item.id === this.activeSubId);
      item.el.classList.toggle('is-active', isActive);
    });
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    const t = performance.now() * 0.001;

    if (this.lerping) {
      this.camera.position.lerp(this.targetCam, 0.09);
      this.controls.target.lerp(this.targetLook, 0.11);
      if (this.camera.position.distanceTo(this.targetCam) < 0.006 &&
          this.controls.target.distanceTo(this.targetLook) < 0.006) {
        this.lerping = false;
      }
    }
    this.controls.update();

    // 着色器时间推进
    Object.values(this.materials).forEach(m => {
      if (m.uniforms?.uTime) m.uniforms.uTime.value = t;
    });

    if (this.spinRing) this.spinRing.rotation.z = t * 0.22;
    if (this.particles) this.particles.rotation.y = t * 0.08;

    // 局部支配紫晶束缚环缓慢旋转呼吸
    this.boundRings?.forEach(g => {
      if (!g.visible) return;
      g.userData.r1.rotation.z = t * 0.85;
      g.userData.r2.rotation.z = -t * 0.6;
      const p = 1 + Math.sin(t * 3.1) * 0.05;
      g.scale.setScalar(p);
    });

    // 透视器官脉动与档位数值联动
    if (this.activeXrayId && this.xrayOrgans[this.activeXrayId]) {
      const g = this.xrayOrgans[this.activeXrayId];
      const scaleBoost = 0.82 + this.xrayIntensity * 0.52;
      const pulse = 1 + Math.sin(t * (2.6 + this.xrayIntensity * 2.5)) * (0.04 + this.xrayIntensity * 0.04);
      g.scale.setScalar(scaleBoost * pulse);
      if (g.userData.ring1) g.userData.ring1.rotation.z = t * 0.9;
      if (g.userData.ring2) g.userData.ring2.rotation.z = -t * 0.65;
    }

    this.renderer.render(this.scene, this.camera);
    this._updateHotspots();
  }
}
