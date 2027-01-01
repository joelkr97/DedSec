import * as THREE from 'three';
import type { CharacterParams } from './params';

export interface Rig {
  root: THREE.Group; hips: THREE.Group; torso: THREE.Group; head: THREE.Group; hair: THREE.Group;
  armL: THREE.Group; armR: THREE.Group; foreL: THREE.Group; foreR: THREE.Group;
  legL: THREE.Group; legR: THREE.Group; shinL: THREE.Group; shinR: THREE.Group;
  footL: THREE.Group; footR: THREE.Group;
}

function noiseTexture(base: string, line: string, weave = false) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = Math.random() > 0.5 ? line : 'rgba(255,255,255,0.05)';
    x.fillRect(Math.random() * 256, Math.random() * 256, weave ? 3 : 1.4, 1);
  }
  if (weave) { x.strokeStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 256; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); } }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildCharacter(p: CharacterParams): Rig {
  const root = new THREE.Group();
  const skinTex = noiseTexture(p.skin, 'rgba(90,40,20,0.08)');
  const denimTex = noiseTexture(p.jeans, 'rgba(0,0,0,0.22)', true);
  const clothTex = noiseTexture(p.top, 'rgba(0,0,0,0.10)', true);
  const skin = new THREE.MeshPhysicalMaterial({ map: skinTex, roughness: 0.52, sheen: 0.35, sheenColor: new THREE.Color('#ffb38a') });
  const denim = new THREE.MeshStandardMaterial({ map: denimTex, roughness: 0.92, bumpMap: denimTex, bumpScale: 0.6 });
  const cloth = new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.88, bumpMap: clothTex, bumpScale: 0.35 });
  const hairMat = new THREE.MeshPhysicalMaterial({ color: p.hairColor, roughness: 0.34, sheen: 0.8, sheenColor: new THREE.Color(p.hairColor).lerp(new THREE.Color('#ffffff'), 0.35) });
  const dark = new THREE.MeshStandardMaterial({ color: '#17120f', roughness: 0.35 });
  const white = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.6 });
  const lip = new THREE.MeshPhysicalMaterial({ color: '#a8544c', roughness: 0.42, sheen: 0.4 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#ece7dd', roughness: 0.55 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#26221f', roughness: 0.8 });

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true; return m;
  };
  const ball = (r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) =>
    mesh(new THREE.SphereGeometry(r, 40, 28), mat, x, y, z, sx, sy, sz);
  const limb = (r: number, len: number, mat: THREE.Material, x = 0, y = 0, z = 0, sz = 0.86) =>
    mesh(new THREE.CapsuleGeometry(r, len, 10, 24), mat, x, y, z, 1, 1, sz);

  const B = p.build;
  const hips = new THREE.Group(); hips.position.y = 0.98; root.add(hips);
  // pelvis in jeans
  hips.add(ball(0.165, denim, 0, 0.01, 0, 1.12 * B, 0.82, 0.82));
  hips.add(mesh(new THREE.CylinderGeometry(0.155 * B, 0.168 * B, 0.1, 36), denim, 0, 0.1, 0, 1, 1, 0.76));
  // belt + button + pockets stitching hint
  hips.add(mesh(new THREE.TorusGeometry(0.158 * B, 0.012, 10, 40), dark, 0, 0.145, 0, 1, 1, 0.76)).children;
  hips.children[hips.children.length - 1].rotation.x = Math.PI / 2;
  hips.add(ball(0.014, white, 0, 0.1, 0.122, 1, 1, 0.4));

  const torso = new THREE.Group(); torso.position.y = 0.12; hips.add(torso);
  // top: lathe profile waist -> chest -> shoulders
  const pts: THREE.Vector2[] = [];
  const profile: [number, number][] = [[0.148, 0], [0.138, 0.1], [0.142, 0.2], [0.162, 0.31], [0.158, 0.39], [0.128, 0.46], [0.07, 0.5]];
  profile.forEach(([r, y]) => pts.push(new THREE.Vector2(r * B, y)));
  const topMesh = mesh(new THREE.LatheGeometry(pts, 44), cloth, 0, 0, 0, 1, 1, 0.74);
  torso.add(topMesh);
  torso.add(ball(0.068, cloth, -0.066 * B, 0.305, 0.052, 1, 0.9, 0.52));
  torso.add(ball(0.068, cloth, 0.066 * B, 0.305, 0.052, 1, 0.9, 0.52));
  // neckline skin + neck
  torso.add(ball(0.07, skin, 0, 0.475, 0.045, 1.15, 0.55, 0.7));
  torso.add(mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.13, 28), skin, 0, 0.53, 0, 1, 1, 0.88));

  const head = new THREE.Group(); head.position.y = 0.68; torso.add(head);
  head.add(ball(0.132, skin, 0, 0, 0, 0.88, 1.1, 0.95));
  head.add(ball(0.095, skin, 0, -0.085, 0.018, 0.82, 0.78, 0.85)); // jaw/chin
  head.add(ball(0.032, skin, -0.118, -0.01, 0, 0.45, 0.8, 0.65)); // ears
  head.add(ball(0.032, skin, 0.118, -0.01, 0, 0.45, 0.8, 0.65));
  // face
  for (const s of [-1, 1]) {
    head.add(ball(0.017, white, s * 0.046, 0.018, 0.112, 1.15, 0.72, 0.45));
    head.add(ball(0.0105, dark, s * 0.046, 0.018, 0.126, 1, 1, 0.5));
    const brow = limb(0.006, 0.032, hairMat, s * 0.047, 0.055, 0.118, 0.6);
    brow.rotation.z = Math.PI / 2 - s * 0.16; head.add(brow);
    head.add(ball(0.026, new THREE.MeshStandardMaterial({ color: '#d98a6d', roughness: 0.7, transparent: true, opacity: 0.35 }), s * 0.072, -0.038, 0.1, 1, 0.6, 0.35));
  }
  const nose = mesh(new THREE.ConeGeometry(0.016, 0.045, 20), skin, 0, -0.018, 0.128, 0.8, 1, 0.8);
  nose.rotation.x = Math.PI / 2 + 0.35; head.add(nose);
  head.add(ball(0.022, lip, 0, -0.078, 0.106, 1.2, 0.38, 0.45));

  // hair: cap + back sheet + side strands, length from number
  const hair = new THREE.Group(); hair.position.set(0, 0.035, -0.012); head.add(hair);
  const cap = mesh(new THREE.SphereGeometry(0.142, 44, 30, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat, 0, 0.022, -0.016, 0.92, 1.08, 0.98);
  cap.rotation.x = -0.3; hair.add(cap);
  const hairLen = 0.16 + p.hairLength * 0.62;
  const back = limb(0.125, hairLen, hairMat, 0, -hairLen / 2 + 0.02, -0.085, 0.42);
  back.scale.x = 1.02; hair.add(back);
  for (const s of [-1, 1]) {
    const strand = limb(0.027, hairLen * 0.82, hairMat, s * 0.112, -hairLen * 0.36, 0.035, 0.55);
    strand.rotation.z = s * 0.05; hair.add(strand);
    const front = limb(0.02, hairLen * 0.5, hairMat, s * 0.095, -hairLen * 0.2, 0.085, 0.5);
    hair.add(front);
  }

  const makeArm = (side: number) => {
    const shoulder = new THREE.Group(); shoulder.position.set(side * 0.172 * B, 0.44, 0); torso.add(shoulder);
    shoulder.add(ball(0.052, cloth, side * 0.004, -0.015, 0, 0.95, 1.25, 0.88)); // sleeve cap
    shoulder.add(limb(0.046 * B, 0.17, skin, side * 0.008, -0.15, 0));
    const elbow = new THREE.Group(); elbow.position.y = -0.29; shoulder.add(elbow);
    elbow.add(limb(0.037 * B, 0.16, skin, 0, -0.115, 0));
    const hand = ball(0.042, skin, 0, -0.285, 0.008, 0.72, 1.25, 0.42); elbow.add(hand);
    shoulder.rotation.z = side * 0.1;
    return { shoulder, elbow };
  };
  const aL = makeArm(-1), aR = makeArm(1);

  const makeLeg = (side: number) => {
    const hip = new THREE.Group(); hip.position.set(side * 0.092 * B, -0.03, 0); hips.add(hip);
    hip.add(limb(0.078 * B, 0.27, denim, 0, -0.2, 0, 0.88));
    const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee);
    knee.add(limb(0.056 * B, 0.27, denim, 0, -0.19, 0, 0.86));
    knee.add(mesh(new THREE.CylinderGeometry(0.058 * B, 0.06 * B, 0.055, 28), denim, 0, -0.385, 0, 1, 1, 0.86)); // cuff
    const foot = new THREE.Group(); foot.position.y = -0.44; knee.add(foot);
    foot.add(ball(0.035, skin, 0, 0.015, 0, 0.8, 0.9, 0.8)); // ankle
    const shoe = ball(0.062, shoeMat, 0, -0.045, 0.045, 0.78, 0.52, 1.85); foot.add(shoe);
    foot.add(mesh(new THREE.BoxGeometry(0.088, 0.02, 0.235), soleMat, 0, -0.078, 0.05));
    return { hip, knee, foot };
  };
  const lL = makeLeg(-1), lR = makeLeg(1);

  root.scale.setScalar(p.height);
  return { root, hips, torso, head, hair, armL: aL.shoulder, armR: aR.shoulder, foreL: aL.elbow, foreR: aR.elbow, legL: lL.hip, legR: lR.hip, shinL: lL.knee, shinR: lR.knee, footL: lL.foot, footR: lR.foot };
}

export function poseWalk(rig: Rig, t: number, p: CharacterParams, playing: boolean) {
  const ph = playing ? t * 5.2 * p.speed : 0;
  const s = Math.sin(ph), c = Math.cos(ph);
  const stride = playing ? p.stride : 0;
  rig.legL.rotation.x = s * 0.62 * stride;
  rig.legR.rotation.x = -s * 0.62 * stride;
  rig.shinL.rotation.x = Math.max(0, -c) * 0.95 * stride + 0.04;
  rig.shinR.rotation.x = Math.max(0, c) * 0.95 * stride + 0.04;
  rig.footL.rotation.x = -s * 0.35 * stride - rig.shinL.rotation.x * 0.35;
  rig.footR.rotation.x = s * 0.35 * stride - rig.shinR.rotation.x * 0.35;
  rig.armL.rotation.x = -s * 0.55 * p.armSwing * (playing ? 1 : 0);
  rig.armR.rotation.x = s * 0.55 * p.armSwing * (playing ? 1 : 0);
  rig.foreL.rotation.x = -0.28 - Math.max(0, s) * 0.35 * p.armSwing;
  rig.foreR.rotation.x = -0.28 - Math.max(0, -s) * 0.35 * p.armSwing;
  rig.hips.position.y = 0.98 + (playing ? Math.abs(c) * 0.035 * p.bounce - 0.012 : 0);
  rig.hips.position.x = playing ? s * 0.022 * p.hipSway : 0;
  rig.hips.rotation.z = playing ? s * 0.075 * p.hipSway : 0;
  rig.hips.rotation.y = playing ? s * 0.09 * p.hipSway : 0;
  rig.torso.rotation.x = p.lean * 0.22;
  rig.torso.rotation.y = playing ? -s * 0.07 : 0;
  rig.head.rotation.y = playing ? s * 0.05 : 0;
  rig.head.rotation.x = playing ? Math.abs(c) * 0.03 * p.bounce : 0;
  rig.hair.rotation.x = playing ? 0.06 + Math.sin(ph * 2) * 0.045 * p.bounce : 0.02;
  rig.hair.rotation.z = playing ? s * 0.04 * p.hipSway : 0;
}
