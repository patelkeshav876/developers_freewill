import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EARBUD_CASES } from '../../data/earbudsPlaylists';

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

function createNoteTexture(symbol, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 96, 96);
    ctx.font = 'bold 58px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(symbol, 48, 50);
  }
  return new THREE.CanvasTexture(canvas);
}

function makeShellMaterial(def) {
  const base = {
    color: new THREE.Color(def.caseColor),
  };

  switch (def.materialType) {
    case 'pearl-white':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.16,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        iridescence: 0.35,
      });
    case 'matte-black':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.58,
        metalness: 0.12,
        clearcoat: 0.18,
        clearcoatRoughness: 0.45,
      });
    case 'transparent':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(def.caseColor),
        roughness: 0.12,
        metalness: 0.02,
        transmission: 0.72,
        transparent: true,
        opacity: 0.62,
        ior: 1.48,
        thickness: 0.45,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
    case 'metallic-silver':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.22,
        metalness: 0.88,
        clearcoat: 0.75,
        clearcoatRoughness: 0.14,
      });
    case 'electric-blue':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.14,
        metalness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });
    default:
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.34,
        metalness: 0.08,
        clearcoat: 0.52,
        clearcoatRoughness: 0.25,
      });
  }
}

function buildEarbudMesh(sideSign, budMat, chromeMat, tipMat) {
  const budGroup = new THREE.Group();

  // Acoustic spherical head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 18), budMat);
  head.scale.set(1.06, 0.92, 1.15);
  head.position.set(0, 0.06, 0.02);
  budGroup.add(head);

  // Soft silicone ear tip tilted inward
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), tipMat);
  tip.scale.set(0.95, 0.82, 1.25);
  tip.position.set(-sideSign * 0.075, 0.05, 0.08);
  tip.rotation.y = sideSign * 0.55;
  budGroup.add(tip);

  // Sculpted stem dropping into charging socket
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.28, 16), budMat);
  stem.position.set(sideSign * 0.03, -0.1, -0.02);
  stem.rotation.z = -sideSign * 0.14;
  budGroup.add(stem);

  // Metallic charging contact tip
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.025, 0.035, 14), chromeMat);
  ring.position.set(sideSign * 0.048, -0.23, -0.02);
  ring.rotation.z = -sideSign * 0.14;
  budGroup.add(ring);

  return budGroup;
}

function buildEarbudsCaseAssembly(def, sharedGeos, shadowTexture) {
  const root = new THREE.Group();
  root.userData.caseId = def.id;

  const shellMat = makeShellMaterial(def);
  const lidMat = makeShellMaterial({ ...def, caseColor: def.lidColor });
  const innerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(def.innerColor),
    roughness: 0.45,
    metalness: 0.2,
  });
  const hingeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(def.hingeColor),
    roughness: 0.2,
    metalness: 0.9,
  });
  const budMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(def.earbudColor),
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dfe3ea'),
    roughness: 0.65,
    metalness: 0.02,
  });
  const ledMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(def.ledColor),
  });

  // ── Lower Base Body ──
  const lowerBody = new THREE.Mesh(sharedGeos.baseBody, shellMat);
  lowerBody.rotation.x = Math.PI / 2;
  lowerBody.position.y = 0.02;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  root.add(lowerBody);

  // Inner charging cradle deck
  const cradleDeck = new THREE.Mesh(sharedGeos.innerDeck, innerMat);
  cradleDeck.rotation.x = Math.PI / 2;
  cradleDeck.position.y = 0.055;
  root.add(cradleDeck);

  // Dual recessed dark charging sockets
  const pocketMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#090b0f'),
    roughness: 0.7,
    metalness: 0.25,
  });
  [-0.22, 0.22].forEach((px) => {
    const pocket = new THREE.Mesh(sharedGeos.socketCyl, pocketMat);
    pocket.position.set(px, 0.04, 0.01);
    root.add(pocket);
  });

  // Extra futuristic hardware inside the Transparent Cyber case
  if (def.materialType === 'transparent') {
    const coilMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d98a3c'),
      roughness: 0.24,
      metalness: 0.92,
    });
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 12, 32), coilMat);
    coil.position.set(0, -0.14, 0.25);
    root.add(coil);

    const cellMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1f2b3d'),
      roughness: 0.35,
      metalness: 0.55,
    });
    const cell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.14), cellMat);
    cell.position.set(0, -0.15, -0.02);
    root.add(cell);
  }

  // Front charging LED bead
  const led = new THREE.Mesh(sharedGeos.ledSphere, ledMat);
  led.position.set(0, -0.05, 0.35);
  root.add(led);

  // Rear metallic hinge bar
  const hinge = new THREE.Mesh(sharedGeos.hingeBar, hingeMat);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.045, -0.335);
  root.add(hinge);

  // ── Sculpted Left & Right Earbuds seated inside cradle ──
  const earbudsGroup = new THREE.Group();
  const leftBud = buildEarbudMesh(-1, budMat, hingeMat, tipMat);
  leftBud.position.set(-0.22, 0.11, 0.01);
  leftBud.rotation.set(0.08, 0.18, 0.06);
  earbudsGroup.add(leftBud);

  const rightBud = buildEarbudMesh(1, budMat, hingeMat, tipMat);
  rightBud.position.set(0.22, 0.11, 0.01);
  rightBud.rotation.set(0.08, -0.18, -0.06);
  earbudsGroup.add(rightBud);
  root.add(earbudsGroup);

  // ── Articulated Hinged Top Lid ──
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.055, -0.32);

  const lidMesh = new THREE.Mesh(sharedGeos.lidCap, lidMat);
  lidMesh.rotation.x = Math.PI / 2;
  lidMesh.position.set(0, 0.22, 0.32);
  lidPivot.add(lidMesh);

  // Inner lid cap liner
  const lidLiner = new THREE.Mesh(sharedGeos.lidLiner, innerMat);
  lidLiner.rotation.x = Math.PI / 2;
  lidLiner.position.set(0, 0.03, 0.32);
  lidPivot.add(lidLiner);

  root.add(lidPivot);

  // Soft contact shadow plane directly beneath the floating case
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(sharedGeos.shadowQuad, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.82;
  root.add(shadowPlane);

  // Assign picking userData recursively so raycasting hits any child mesh
  root.traverse((obj) => {
    obj.userData.caseId = def.id;
  });

  return {
    def,
    root,
    lidPivot,
    earbudsGroup,
    shadowPlane,
    openAmt: 0,
    hoverAmt: 0,
  };
}

/**
 * Interactive Three.js 3D Exhibition of 8 sculpted wireless earbuds charging cases.
 * Clicking a case animates its hinged lid open, reveals dual earbuds, emits floating
 * musical notes, and invokes `onSelectCase(caseDef)`.
 */
export default function EarbudsCaseStage3D({
  selectedCaseId,
  hoveredCaseId,
  onHoverCase,
  onSelectCase,
  isLight = false,
  onWebGLError,
}) {
  const containerRef = useRef(null);
  const selectedRef = useRef(selectedCaseId);
  const hoveredRef = useRef(hoveredCaseId);
  const onHoverRef = useRef(onHoverCase);
  const onSelectRef = useRef(onSelectCase);
  const onWebGLErrorRef = useRef(onWebGLError);

  selectedRef.current = selectedCaseId;
  hoveredRef.current = hoveredCaseId;
  onHoverRef.current = onHoverCase;
  onSelectRef.current = onSelectCase;
  onWebGLErrorRef.current = onWebGLError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    let scene;
    let camera;
    let pmrem;
    let envTarget;
    let rafId;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLErrorRef.current?.();
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.85);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isLight ? 1.15 : 1.1;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();

    // Procedural HDR studio reflection environment
    pmrem = new THREE.PMREMGenerator(renderer);
    envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 1.35, 7.6);

    // Three-point studio lighting
    const hemi = new THREE.HemisphereLight('#ffffff', '#222633', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff8ec', 1.8);
    keyLight.position.set(4.5, 6.5, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#67d4e4', 1.1);
    rimLight.position.set(-5.2, 3.0, -3.5);
    scene.add(rimLight);

    // Shared charging case geometries
    const baseShape = createRoundedRectShape(1.1, 0.56, 0.22);
    const deckShape = createRoundedRectShape(0.94, 0.44, 0.17);
    const lidShape = createRoundedRectShape(1.1, 0.56, 0.22);

    const sharedGeos = {
      baseBody: new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.44,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.08,
        bevelSegments: 6,
      }),
      innerDeck: new THREE.ExtrudeGeometry(deckShape, {
        depth: 0.08,
        bevelEnabled: false,
      }),
      lidCap: new THREE.ExtrudeGeometry(lidShape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.09,
        bevelSize: 0.08,
        bevelSegments: 6,
      }),
      lidLiner: new THREE.ExtrudeGeometry(deckShape, {
        depth: 0.04,
        bevelEnabled: false,
      }),
      socketCyl: new THREE.CylinderGeometry(0.11, 0.09, 0.16, 18),
      ledSphere: new THREE.SphereGeometry(0.03, 12, 10),
      hingeBar: new THREE.CylinderGeometry(0.036, 0.036, 0.46, 14),
      shadowQuad: new THREE.PlaneGeometry(1.75, 1.1),
    };

    const shadowTexture = createShadowTexture();
    const cases = EARBUD_CASES.map((def) => buildEarbudsCaseAssembly(def, sharedGeos, shadowTexture));
    cases.forEach((c) => scene.add(c.root));

    // Ambient subtle dust particles
    const dustCount = 64;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 11;
      dustPos[i * 3 + 1] = (Math.random() - 0.35) * 4.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.045,
      color: isLight ? '#304FC5' : '#ffffff',
      transparent: true,
      opacity: 0.42,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Floating musical note sprites rising from the opened case
    const noteTexA = createNoteTexture('♪', '#67d4e4');
    const noteTexB = createNoteTexture('♫', '#FFF06A');
    const notes = Array.from({ length: 6 }, (_, idx) => {
      const mat = new THREE.SpriteMaterial({
        map: idx % 2 === 0 ? noteTexA : noteTexB,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(0.34, 0.34, 0.34);
      scene.add(sprite);
      return {
        sprite,
        phase: idx / 6,
        driftX: (Math.random() - 0.5) * 0.45,
      };
    });

    const layoutTargets = EARBUD_CASES.map(() => new THREE.Vector3());
    const layoutScales = EARBUD_CASES.map(() => 1);

    const updateLayout = (w, h) => {
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();

      const isCompact = w < 720;
      camera.position.set(0, 1.25, isCompact ? 9.6 : 7.55);
      camera.lookAt(0, isCompact ? -0.1 : 0.05, 0);

      cases.forEach((c, idx) => {
        if (isCompact) {
          // 2 columns x 4 rows compact grid
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          layoutTargets[idx].set(
            (col - 0.5) * 1.95,
            (1.5 - row) * 1.35,
            row % 2 === 0 ? 0.1 : -0.25
          );
          layoutScales[idx] = 0.86;
        } else {
          // Wide curved 4x2 product exhibition arc
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const x = (col - 1.5) * 2.18;
          const arcZ = -Math.abs(col - 1.5) * 0.35 + (row === 1 ? 0.55 : -0.35);
          const y = row === 0 ? 0.92 : -0.78;
          layoutTargets[idx].set(x, y, arcZ);
          layoutScales[idx] = row === 1 ? 1.04 : 0.95;
        }

        // Place cases directly at their spots so they never fly out from center
        const restYaw = ((idx % 4) - 1.5) * -0.14;
        c.root.position.set(
          layoutTargets[idx].x,
          layoutTargets[idx].y + c.hoverAmt * 0.1,
          layoutTargets[idx].z + c.hoverAmt * 1.85
        );
        c.root.scale.setScalar(layoutScales[idx] * (1 + c.hoverAmt * 0.18));
        c.root.rotation.set(c.hoverAmt > 0.5 ? 0.22 : 0.16, c.hoverAmt > 0.5 ? 0 : restYaw, 0);
      });
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        updateLayout(rect.width, rect.height);
      }
    });
    resizeObserver.observe(container);
    updateLayout(container.clientWidth || 900, container.clientHeight || 520);

    // Raycaster & Pointer Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(99, 99);
    const camTarget = { x: 0, y: 1.35 };
    let localHoverId = null;
    let pointerDownPos = { x: 0, y: 0 };

    const setPointerFromEvent = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    };

    const pickCaseId = () => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cases.map((c) => c.root),
        true
      );
      return hits[0]?.object?.userData?.caseId || null;
    };

    const onPointerMove = (e) => {
      setPointerFromEvent(e);
      camTarget.x = pointer.x * 0.45;
      camTarget.y = 1.35 + pointer.y * 0.28;

      if (e.pointerType !== 'touch') {
        const hitId = pickCaseId();
        if (hitId !== localHoverId) {
          localHoverId = hitId;
          renderer.domElement.style.cursor = hitId ? 'pointer' : 'default';
          onHoverRef.current?.(hitId);
        }
      }
    };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      setPointerFromEvent(e);
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 14) return;
      setPointerFromEvent(e);
      const hitId = pickCaseId();
      if (hitId) {
        const found = EARBUD_CASES.find((c) => c.id === hitId);
        if (found) onSelectRef.current?.(found);
      }
    };

    const onPointerLeave = () => {
      camTarget.x = 0;
      camTarget.y = 1.35;
      if (localHoverId) {
        localHoverId = null;
        renderer.domElement.style.cursor = 'default';
        onHoverRef.current?.(null);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
    renderer.domElement.addEventListener('pointerup', onPointerUp, { passive: true });
    renderer.domElement.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const clock = new THREE.Clock();
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const animate = () => {
      const t = clock.getElapsedTime();
      const activeId = selectedRef.current;
      const externalHover = hoveredRef.current ?? localHoverId;
      let openedCase = null;

      cases.forEach((c, idx) => {
        const isSelected = c.def.id === activeId;
        const isHovered = c.def.id === externalHover;
        const focusTarget = isHovered || isSelected ? 1 : 0;

        c.openAmt += ((isSelected ? 1 : 0) - c.openAmt) * 0.16;
        c.hoverAmt += (focusTarget - c.hoverAmt) * 0.16;

        if (Math.abs(c.openAmt) < 0.001) c.openAmt = 0;
        if (Math.abs(c.hoverAmt) < 0.001) c.hoverAmt = 0;

        if (isSelected) openedCase = c;

        const basePos = layoutTargets[idx];
        const restYaw = ((idx % 4) - 1.5) * -0.14;

        // Only the hovered/selected earbuds case moves straight forward in Z; others remain still in place
        c.root.position.set(
          basePos.x,
          basePos.y + c.hoverAmt * 0.1,
          basePos.z + c.hoverAmt * 1.85
        );
        c.root.scale.setScalar(layoutScales[idx] * (1 + c.hoverAmt * 0.18));

        const targetYaw = isSelected || isHovered ? 0 : restYaw;
        const targetPitch = isSelected || isHovered ? 0.22 : 0.16;
        c.root.rotation.y += (targetYaw - c.root.rotation.y) * 0.14;
        c.root.rotation.x += (targetPitch - c.root.rotation.x) * 0.14;

        // Open hinged lid cleanly up to -108 deg (-1.88 rad) when clicked
        c.lidPivot.rotation.x = -c.openAmt * 1.88;
        c.earbudsGroup.position.y = c.openAmt * 0.13;
        c.shadowPlane.material.opacity = 0.65 - c.hoverAmt * 0.25;
      });

      // Float musical notes gently out of the opened case
      notes.forEach((n, idx) => {
        if (!openedCase || prefersReduced) {
          n.sprite.material.opacity = 0;
          return;
        }
        const cycle = (t * 0.42 + n.phase) % 1;
        n.sprite.position.set(
          openedCase.root.position.x + Math.sin(cycle * Math.PI * 2 + idx) * 0.28 + n.driftX,
          openedCase.root.position.y + 0.3 + cycle * 1.35,
          openedCase.root.position.z + 0.15
        );
        const fade = cycle < 0.2 ? cycle / 0.2 : cycle > 0.75 ? (1 - cycle) / 0.25 : 1;
        n.sprite.material.opacity = fade * 0.85;
      });

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);

      Object.values(sharedGeos).forEach((g) => g.dispose());
      dustGeo.dispose();
      dustMat.dispose();
      shadowTexture.dispose();
      noteTexA.dispose();
      noteTexB.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isLight]);

  return <div ref={containerRef} className="h-full w-full touch-pan-y select-none" />;
}
