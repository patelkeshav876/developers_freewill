import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function disposeObjectTree(obj) {
  if (!obj) return;
  obj.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => m?.dispose?.());
    }
  });
}

/**
 * Builds an articulated 3D character customized per book plus miniature open book
 * stage prop and page-reactive 3D acting props.
 */
function buildCharacterRig(character) {
  const root = new THREE.Group();
  const primary = new THREE.Color(character?.primaryColor || '#253152');
  const accent = new THREE.Color(character?.accentColor || '#569cff');
  const aura = new THREE.Color(character?.auraColor || '#67d4e4');

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: primary,
    roughness: 0.34,
    metalness: 0.16,
    clearcoat: 0.5,
    clearcoatRoughness: 0.25,
  });

  const trimMat = new THREE.MeshPhysicalMaterial({
    color: accent,
    roughness: 0.22,
    metalness: 0.55,
    clearcoat: 0.8,
  });

  const creamMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f6f1e6'),
    roughness: 0.3,
    metalness: 0.05,
    clearcoat: 0.4,
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: aura,
    emissive: aura,
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: aura,
    emissiveIntensity: 1.8,
    roughness: 0.1,
  });

  const darkMat = new THREE.MeshStandardMaterial({
    color: '#11131a',
    roughness: 0.45,
    metalness: 0.25,
  });

  // Circular stage pedestal + open miniature glowing book at feet
  const stageGroup = new THREE.Group();
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.32, 0.18, 40),
    new THREE.MeshPhysicalMaterial({ color: '#141720', roughness: 0.35, metalness: 0.4 })
  );
  plinth.position.y = -1.25;
  stageGroup.add(plinth);

  const stageRing = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.025, 16, 64), glowMat);
  stageRing.rotation.x = Math.PI / 2;
  stageRing.position.y = -1.16;
  stageGroup.add(stageRing);

  // Miniature Open Book resting at front edge of pedestal
  const miniBook = new THREE.Group();
  miniBook.position.set(0, -1.08, 0.82);
  miniBook.rotation.x = -0.35;
  const pageGeo = new THREE.BoxGeometry(0.46, 0.03, 0.34);
  const leftPage = new THREE.Mesh(pageGeo, creamMat);
  leftPage.position.set(-0.22, 0.02, 0);
  leftPage.rotation.z = 0.22;
  const rightPage = new THREE.Mesh(pageGeo, creamMat);
  rightPage.position.set(0.22, 0.02, 0);
  rightPage.rotation.z = -0.22;
  const bookGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.26),
    new THREE.MeshBasicMaterial({ color: aura, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  bookGlow.rotation.x = Math.PI / 2;
  bookGlow.position.y = 0.08;
  miniBook.add(leftPage, rightPage, bookGlow);
  stageGroup.add(miniBook);
  root.add(stageGroup);

  // Actor Puppet Group (moves/bobs/tilts dynamically)
  const actor = new THREE.Group();
  actor.position.y = -0.22;
  root.add(actor);

  // Torso
  const torsoGeo =
    character?.id === 'prismia'
      ? new THREE.OctahedronGeometry(0.48, 0)
      : character?.id === 'vesper'
        ? new THREE.CylinderGeometry(0.32, 0.44, 0.86, 6)
        : new THREE.CapsuleGeometry(0.34, 0.42, 10, 20);
  const torso = new THREE.Mesh(torsoGeo, bodyMat);
  torso.position.y = -0.15;
  actor.add(torso);

  // Glowing chest core
  const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 20), glowMat);
  chestCore.position.set(0, -0.05, 0.34);
  actor.add(chestCore);

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  actor.add(head);

  const headShape =
    character?.id === 'prismia'
      ? new THREE.OctahedronGeometry(0.38, 1)
      : new THREE.SphereGeometry(0.36, 28, 24);
  const headMesh = new THREE.Mesh(
    headShape,
    character?.id === 'vesper' || character?.id === 'harmonia' ? creamMat : bodyMat
  );
  head.add(headMesh);

  // Expressive Eyes
  const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 16), eyeMat);
  eyeLeft.position.set(-0.125, 0.04, 0.31);
  const eyeRight = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 16), eyeMat);
  eyeRight.position.set(0.125, 0.04, 0.31);
  head.add(eyeLeft, eyeRight);

  // Character-unique silhouettes & accessories
  let antennaLeft = null;
  let antennaRight = null;
  if (character?.id === 'cipher') {
    // Owl-hood crests + glowing visor strip
    const hornGeo = new THREE.ConeGeometry(0.1, 0.28, 12);
    const hornL = new THREE.Mesh(hornGeo, trimMat);
    hornL.position.set(-0.24, 0.32, -0.02);
    hornL.rotation.z = 0.42;
    const hornR = new THREE.Mesh(hornGeo, trimMat);
    hornR.position.set(0.24, 0.32, -0.02);
    hornR.rotation.z = -0.42;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.08), darkMat);
    visor.position.set(0, 0.04, 0.3);
    head.add(hornL, hornR, visor);
  } else if (character?.id === 'harmonia') {
    // Brass studio headphones halo
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.036, 12, 32, Math.PI), trimMat);
    band.position.y = 0.06;
    const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 20), trimMat);
    cupL.rotation.z = Math.PI / 2;
    cupL.position.set(-0.39, 0.03, 0);
    const cupR = cupL.clone();
    cupR.position.set(0.39, 0.03, 0);
    head.add(band, cupL, cupR);
  } else if (character?.id === 'prismia') {
    // Origami wing fins
    const wingGeo = new THREE.ConeGeometry(0.22, 0.65, 3);
    const wingL = new THREE.Mesh(wingGeo, trimMat);
    wingL.position.set(-0.56, 0.02, -0.22);
    wingL.rotation.z = 1.1;
    wingL.rotation.x = 0.4;
    const wingR = new THREE.Mesh(wingGeo, trimMat);
    wingR.position.set(0.56, 0.02, -0.22);
    wingR.rotation.z = -1.1;
    wingR.rotation.x = 0.4;
    actor.add(wingL, wingR);
  } else if (character?.id === 'vesper') {
    // Brass monocle + collar scarf
    const monocle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 12, 24), trimMat);
    monocle.position.set(0.125, 0.04, 0.35);
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 24), darkMat);
    hatBrim.position.y = 0.31;
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.24, 24), trimMat);
    hatCrown.position.y = 0.44;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 12, 28), trimMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.28;
    head.add(monocle, hatBrim, hatCrown);
    actor.add(scarf);
  } else if (character?.id === 'sprocket') {
    // Pilot goggles + twin spring antennas + backpack thrusters
    const goggleL = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.024, 12, 24), trimMat);
    goggleL.position.set(-0.125, 0.04, 0.34);
    const goggleR = goggleL.clone();
    goggleR.position.set(0.125, 0.04, 0.34);
    const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8);
    antennaLeft = new THREE.Group();
    antennaLeft.position.set(-0.16, 0.33, 0);
    const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), glowMat);
    tipL.position.y = 0.18;
    antennaLeft.add(new THREE.Mesh(stemGeo, creamMat), tipL);

    antennaRight = new THREE.Group();
    antennaRight.position.set(0.16, 0.33, 0);
    const tipR = tipL.clone();
    antennaRight.add(new THREE.Mesh(stemGeo, creamMat), tipR);

    const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.22), trimMat);
    jetpack.position.set(0, -0.1, -0.35);
    head.add(goggleL, goggleR, antennaLeft, antennaRight);
    actor.add(jetpack);
  }

  // Articulated Arms & Hands
  const armLeft = new THREE.Group();
  armLeft.position.set(-0.46, 0.16, 0);
  const armLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 12), bodyMat);
  armLMesh.position.y = -0.2;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), creamMat);
  handL.position.y = -0.44;
  armLeft.add(armLMesh, handL);

  const armRight = new THREE.Group();
  armRight.position.set(0.46, 0.16, 0);
  const armRMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 12), bodyMat);
  armRMesh.position.y = -0.2;
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), creamMat);
  handR.position.y = -0.44;
  armRight.add(armRMesh, handR);

  actor.add(armLeft, armRight);

  // Dynamic Stage Prop Group (swapped cleanly per gesture/page)
  const propGroup = new THREE.Group();
  propGroup.position.set(0, 0.05, 0.65);
  actor.add(propGroup);

  function setGestureProps(gesture) {
    while (propGroup.children.length > 0) {
      const child = propGroup.children.pop();
      disposeObjectTree(child);
    }

    if (gesture === 'juggle') {
      const geos = [
        new THREE.IcosahedronGeometry(0.12, 0),
        new THREE.OctahedronGeometry(0.12, 0),
        new THREE.TorusGeometry(0.1, 0.038, 12, 24),
      ];
      geos.forEach((g, idx) => {
        const m = new THREE.Mesh(g, idx % 2 === 0 ? trimMat : glowMat);
        m.userData.phase = idx * ((Math.PI * 2) / 3);
        propGroup.add(m);
      });
    } else if (gesture === 'typing') {
      const holoPad = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.03, 0.32),
        new THREE.MeshPhysicalMaterial({ color: aura, transparent: true, opacity: 0.72, emissive: aura, emissiveIntensity: 0.45 })
      );
      holoPad.position.set(0, -0.24, 0.06);
      holoPad.rotation.x = 0.32;
      propGroup.add(holoPad);
    } else if (gesture === 'dismiss') {
      [-0.36, 0, 0.36].forEach((x, idx) => {
        const ticket = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.32, 0.03),
          new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.6, transparent: true, opacity: 0.65 })
        );
        ticket.position.set(x, idx * 0.08 - 0.1, 0.1);
        ticket.userData.idx = idx;
        propGroup.add(ticket);
      });
    } else if (gesture === 'present' || gesture === 'launch') {
      const beacon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), glowMat);
      beacon.position.set(0, 0.25, 0.1);
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 10, 32), trimMat);
      orbit.position.set(0, 0.25, 0.1);
      propGroup.add(beacon, orbit);
    } else if (gesture === 'meditate') {
      [0.35, 0.56].forEach((r, idx) => {
        const wave = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 12, 40), glowMat);
        wave.position.set(0, 0, -0.45);
        wave.userData.ringIndex = idx;
        propGroup.add(wave);
      });
    } else if (gesture === 'conduct') {
      for (let i = 0; i < 5; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), i % 2 ? glowMat : trimMat);
        bar.position.set((i - 2) * 0.18, -0.05, 0.05);
        bar.userData.barIdx = i;
        propGroup.add(bar);
      }
    } else if (gesture === 'sway') {
      for (let i = 0; i < 6; i++) {
        const mote = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), glowMat);
        mote.userData.orbitIdx = i;
        propGroup.add(mote);
      }
    } else if (gesture === 'sculpt') {
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.18, 0.05, 64, 12), glowMat);
      knot.position.set(0, 0.08, 0.08);
      propGroup.add(knot);
    } else if (gesture === 'architect') {
      [0, 1, 2].forEach((idx) => {
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.24 - idx * 0.04, 0.12, 0.24 - idx * 0.04), trimMat);
        block.position.set(0, -0.2 + idx * 0.16, 0.06);
        block.userData.stackIdx = idx;
        propGroup.add(block);
      });
    } else if (gesture === 'inspect') {
      const glassCard = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.32, 0.025),
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          transmission: 0.72,
          transparent: true,
          opacity: 0.75,
          roughness: 0.1,
          clearcoat: 1,
        })
      );
      glassCard.position.set(0, 0.05, 0.1);
      propGroup.add(glassCard);
    } else {
      const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), glowMat);
      spark.position.set(0, 0.12, 0.12);
      propGroup.add(spark);
    }
  }

  return {
    root,
    actor,
    head,
    eyeLeft,
    eyeRight,
    chestCore,
    armLeft,
    armRight,
    propGroup,
    antennaLeft,
    antennaRight,
    setGestureProps,
  };
}

export default function CharacterStage3D({
  character,
  gesture = 'present',
  isActing = true,
  isSpeaking = false,
}) {
  const containerRef = useRef(null);
  const rigRef = useRef(null);
  const gestureRef = useRef(gesture);
  const actingRef = useRef(isActing);
  const speakingRef = useRef(isSpeaking);
  const [webglFailed, setWebglFailed] = useState(false);

  gestureRef.current = gesture;
  actingRef.current = isActing;
  speakingRef.current = isSpeaking;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 0.35, 4.35);
    camera.lookAt(0, -0.2, 0);

    const keyLight = new THREE.DirectionalLight('#fff8ed', 1.9);
    keyLight.position.set(2.5, 4, 3.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(character?.auraColor || '#67d4e4', 2.4, 8);
    rimLight.position.set(-2.2, 1.4, -1.6);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight('#ffffff', 0.45);
    scene.add(fillLight);

    const rig = buildCharacterRig(character);
    rig.setGestureProps(gestureRef.current);
    rigRef.current = rig;
    scene.add(rig.root);

    let pointerRotX = 0;
    let pointerRotY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let isDragging = false;
    let lastX = 0;
    let dragAngleY = 0;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (isDragging) {
        dragAngleY += (e.clientX - lastX) * 0.014;
        lastX = e.clientX;
      }
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      targetRotY = nx * 0.35;
      targetRotX = ny * 0.15;
    };

    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerLeave = () => {
      isDragging = false;
      targetRotX = 0;
      targetRotY = 0;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 160);
      const h = Math.max(entry.contentRect.height, 160);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const g = gestureRef.current;
      const energy = speakingRef.current ? 1.55 : actingRef.current ? 1.0 : 0.3;

      pointerRotX += (targetRotX - pointerRotX) * 0.08;
      pointerRotY += (targetRotY - pointerRotY) * 0.08;
      rig.root.rotation.y = dragAngleY + pointerRotY + Math.sin(t * 0.65) * 0.14;
      rig.root.rotation.x = pointerRotX * 0.6;

      // Vertical hover / breathing bounce
      const bounce = g === 'spring' || g === 'excited' ? Math.abs(Math.sin(t * 3.4 * energy)) * 0.22 : Math.sin(t * 2.1) * 0.07;
      rig.actor.position.y = -0.22 + bounce;

      // Head nods & natural blinks
      rig.head.rotation.y = Math.sin(t * 1.4 * energy) * 0.22;
      rig.head.rotation.x = speakingRef.current ? Math.sin(t * 6.5) * 0.09 : Math.sin(t * 1.8) * 0.06;
      const blink = Math.sin(t * 0.9) > 0.96 ? 0.12 : 1;
      rig.eyeLeft.scale.y = blink;
      rig.eyeRight.scale.y = blink;

      if (rig.antennaLeft && rig.antennaRight) {
        rig.antennaLeft.rotation.z = 0.18 + Math.sin(t * 5.2 * energy) * 0.2;
        rig.antennaRight.rotation.z = -0.18 - Math.cos(t * 5.2 * energy) * 0.2;
      }

      // Speech aura core pulse
      const coreScale = speakingRef.current ? 1 + 0.32 * Math.abs(Math.sin(t * 9)) : 1 + 0.1 * Math.sin(t * 2.5);
      rig.chestCore.scale.setScalar(coreScale);

      // Gesture-driven arm acting
      if (g === 'greet') {
        rig.armRight.rotation.z = -2.4 + Math.sin(t * 6.0) * 0.45;
        rig.armLeft.rotation.z = 0.25 + Math.sin(t * 2.0) * 0.08;
      } else if (g === 'present' || g === 'launch') {
        rig.armLeft.rotation.z = 1.65 + Math.sin(t * 2.4 * energy) * 0.18;
        rig.armRight.rotation.z = -1.65 - Math.sin(t * 2.4 * energy) * 0.18;
      } else if (g === 'meditate') {
        rig.armLeft.rotation.z = 0.55;
        rig.armLeft.rotation.x = -0.6;
        rig.armRight.rotation.z = -0.55;
        rig.armRight.rotation.x = -0.6;
      } else if (g === 'dismiss') {
        rig.armRight.rotation.z = -0.7 - Math.sin(t * 3.5 * energy) * 0.8;
        rig.armLeft.rotation.z = 0.35;
      } else if (g === 'typing') {
        rig.armLeft.rotation.x = -0.95 + Math.sin(t * 10 * energy) * 0.15;
        rig.armRight.rotation.x = -0.95 + Math.cos(t * 10 * energy) * 0.15;
        rig.armLeft.rotation.z = 0.25;
        rig.armRight.rotation.z = -0.25;
      } else if (g === 'conduct') {
        rig.armLeft.rotation.z = 0.8 + Math.sin(t * 3.2 * energy) * 0.65;
        rig.armRight.rotation.z = -0.8 + Math.cos(t * 3.2 * energy) * 0.65;
        rig.armLeft.rotation.x = -0.55;
        rig.armRight.rotation.x = -0.55;
      } else {
        rig.armLeft.rotation.x = -0.35;
        rig.armRight.rotation.x = -0.35;
        rig.armLeft.rotation.z = 0.45 + Math.sin(t * 3.0 * energy) * 0.35;
        rig.armRight.rotation.z = -0.45 + Math.sin(t * 3.0 * energy) * 0.35;
      }

      // Animate floating page-specific props
      rig.propGroup.children.forEach((child) => {
        if (child.userData.phase !== undefined) {
          const p = t * 2.8 * energy + child.userData.phase;
          child.position.set(Math.cos(p) * 0.48, Math.sin(p) * 0.28 + 0.12, Math.sin(p * 2) * 0.14);
          child.rotation.x = t * 1.8;
          child.rotation.y = t * 1.4;
        } else if (child.userData.barIdx !== undefined) {
          const wave = 0.55 + 0.75 * Math.abs(Math.sin(t * 3.6 + child.userData.barIdx * 0.7));
          child.scale.y = wave;
        } else if (child.userData.orbitIdx !== undefined) {
          const a = t * 1.4 + (child.userData.orbitIdx * Math.PI * 2) / 6;
          child.position.set(Math.cos(a) * 0.85, Math.sin(a * 2) * 0.3, Math.sin(a) * 0.5 - 0.5);
        } else if (child.userData.ringIndex !== undefined) {
          const pulse = 1 + ((t * 0.5 + child.userData.ringIndex * 0.5) % 1) * 0.85;
          child.scale.setScalar(pulse);
        } else if (child.userData.idx !== undefined) {
          child.position.x = (child.userData.idx - 1) * 0.38 + Math.sin(t * 2.5 + child.userData.idx) * 0.22;
          child.rotation.y = Math.sin(t * 2 + child.userData.idx) * 0.6;
        } else {
          child.rotation.y = t * 1.4;
          child.rotation.x = Math.sin(t * 1.2) * 0.25;
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposeObjectTree(rig.root);
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      rigRef.current = null;
    };
  }, [character?.id]);

  // Swap 3D gesture props seamlessly when page changes without recreating the WebGL context
  useEffect(() => {
    if (rigRef.current) {
      rigRef.current.setGestureProps(gesture);
    }
  }, [gesture]);

  if (webglFailed) {
    return (
      <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-3xl border border-white/15 bg-black/40 p-6 text-center text-white">
        <p className="font-display text-xl font-bold">{character?.name}</p>
        <p className="mt-1 text-xs text-ivory/75">{character?.role}</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label={`Interactive 3D actor ${character?.name}`}
      className="h-full min-h-[270px] w-full cursor-grab active:cursor-grabbing"
    />
  );
}
