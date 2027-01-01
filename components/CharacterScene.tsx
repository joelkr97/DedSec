'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildCharacter, poseWalk, type Rig } from '@/lib/buildCharacter';
import type { CharacterParams } from '@/lib/params';

export type ViewName = 'front' | 'three-quarter' | 'side' | 'close';

export default function CharacterScene({ params, playing, view, viewTick }: { params: CharacterParams; playing: boolean; view: ViewName; viewTick: number }) {
  const host = useRef<HTMLDivElement>(null);
  const state = useRef({ params, playing });
  state.current = { params, playing };
  const cam = useRef({ theta: 0.55, phi: 1.22, radius: 4.1, tx: 0, ty: 0.95 });

  useEffect(() => {
    const views: Record<ViewName, typeof cam.current> = {
      front: { theta: 0, phi: 1.25, radius: 4.0, tx: 0, ty: 0.95 },
      'three-quarter': { theta: 0.55, phi: 1.22, radius: 4.1, tx: 0, ty: 0.95 },
      side: { theta: Math.PI / 2, phi: 1.25, radius: 4.0, tx: 0, ty: 0.95 },
      close: { theta: 0.35, phi: 1.12, radius: 1.9, tx: 0, ty: 1.35 },
    };
    cam.current = { ...views[view] };
  }, [view, viewTick]);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b0e13, 7, 15);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);

    scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x2a211a, 0.85));
    const key = new THREE.DirectionalLight(0xfff1dd, 3.2);
    key.position.set(3, 5, 4); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004;
    key.shadow.camera.left = -2; key.shadow.camera.right = 2; key.shadow.camera.top = 3; key.shadow.camera.bottom = -1;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8fb7ff, 1.7); rim.position.set(-4, 3, -4); scene.add(rim);
    const fill = new THREE.PointLight(0xffd9b0, 6, 9); fill.position.set(-2.4, 1.6, 3); scene.add(fill);

    // studio floor + runway
    const floor = new THREE.Mesh(new THREE.CircleGeometry(5.5, 64), new THREE.MeshStandardMaterial({ color: 0x10151e, roughness: 0.72, metalness: 0.05 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.22, 72), new THREE.MeshBasicMaterial({ color: 0xd8b36a, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; scene.add(ring);
    const runway = new THREE.Group(); scene.add(runway);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0x3d4b63 });
    for (let i = 0; i < 22; i++) for (const sx of [-0.62, 0.62]) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.34), dashMat);
      d.rotation.x = -Math.PI / 2; d.position.set(sx, 0.004, -5 + i * 0.48); runway.add(d);
    }
    // backdrop pillars of light
    for (const sx of [-2.6, 2.6]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.4, 0.06), new THREE.MeshBasicMaterial({ color: 0x2c3d57 }));
      p.position.set(sx, 2.2, -2.6); scene.add(p);
    }

    let rig: Rig | null = null;
    let lastKey = '';
    const rebuild = () => {
      const p = state.current.params;
      const k = [p.jeans, p.top, p.hairColor, p.skin, p.hairLength, p.height, p.build].join('|');
      if (k === lastKey && rig) return;
      lastKey = k;
      if (rig) { scene.remove(rig.root); rig.root.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mat = m.material as THREE.Material & { map?: THREE.Texture }; mat?.map?.dispose?.(); mat?.dispose?.(); }); }
      rig = buildCharacter(p); scene.add(rig.root);
    };

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize(); const ro = new ResizeObserver(resize); ro.observe(el);

    // orbit drag / wheel / pinch
    let drag: { x: number; y: number } | null = null; let pinch = 0;
    const dom = renderer.domElement; dom.style.touchAction = 'none'; dom.style.cursor = 'grab';
    dom.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY }; dom.setPointerCapture(e.pointerId); };
    dom.onpointermove = e => {
      if (!drag) return;
      cam.current.theta -= (e.clientX - drag.x) * 0.008;
      cam.current.phi = THREE.MathUtils.clamp(cam.current.phi - (e.clientY - drag.y) * 0.006, 0.55, 1.52);
      drag = { x: e.clientX, y: e.clientY };
    };
    dom.onpointerup = dom.onpointercancel = () => { drag = null; };
    dom.onwheel = e => { e.preventDefault(); cam.current.radius = THREE.MathUtils.clamp(cam.current.radius + e.deltaY * 0.003, 1.6, 7); };
    dom.ontouchmove = e => {
      if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (pinch) cam.current.radius = THREE.MathUtils.clamp(cam.current.radius - (d - pinch) * 0.01, 1.6, 7);
        pinch = d;
      }
    };
    dom.ontouchend = () => { pinch = 0; };

    const clock = new THREE.Clock(); let raf = 0; let walkT = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const { params: p, playing: play } = state.current;
      rebuild();
      if (play) walkT += dt;
      if (rig) poseWalk(rig, walkT, p, play);
      if (play) runway.children.forEach(d => { d.position.z += dt * 1.55 * p.speed * p.stride; if (d.position.z > 5.4) d.position.z -= 10.56; });
      const c = cam.current;
      camera.position.set(
        c.tx + c.radius * Math.sin(c.phi) * Math.sin(c.theta),
        c.ty + c.radius * Math.cos(c.phi),
        c.radius * Math.sin(c.phi) * Math.cos(c.theta),
      );
      camera.lookAt(c.tx, c.ty, 0);
      renderer.render(scene, camera);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(dom); };
  }, []);

  return <div ref={host} className="absolute inset-0" aria-label="Procedural 3D character viewport. Drag to orbit, scroll to zoom." role="img" />;
}
