import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { playKeyDownSound, playKeyUpSound } from "../utils/keyboardSound";

function createKeycapTexture(label, keyHint, textColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 256, 256);

  // Inner legend dish border
  ctx.fillStyle = "rgba(8, 13, 25, 0.14)";
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 228, 36);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 228, 36);
  ctx.stroke();

  // Key shortcut hint in top-right corner
  ctx.fillStyle = textColor;
  ctx.globalAlpha = 0.72;
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillText(keyHint, 218, 28);

  // Main keycap skill label
  ctx.globalAlpha = 1;
  ctx.fillStyle = textColor;
  ctx.font =
    label.length > 4
      ? '700 50px "Space Grotesk", sans-serif'
      : label.length > 2
        ? '700 58px "Space Grotesk", sans-serif'
        : '700 76px "Space Grotesk", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSculptedKeycapGeometry() {
  const geo = new RoundedBoxGeometry(0.92, 0.44, 0.92, 4, 0.085);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y + 0.22) / 0.44, 0, 1);
    const scale = THREE.MathUtils.lerp(1.0, 0.78, t);
    pos.setXYZ(i, x * scale, y, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

function detectActiveSection() {
  const sections = ["contact", "experience", "projects", "skills", "about", "hero"];
  const mid = window.innerHeight * 0.48;
  for (const id of sections) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= mid && rect.bottom >= mid * 0.45) {
      return id;
    }
  }
  return "hero";
}

function getSectionPose(section, width) {
  const mobile = width < 960;
  switch (section) {
    case "hero":
      return mobile
        ? { x: 0, y: -1.75, z: 0, rx: 0.36, ry: -0.22, rz: 0.02, scale: 0.5 }
        : { x: 2.3, y: -0.1, z: 0.1, rx: 0.34, ry: -0.34, rz: 0.05, scale: 0.72 };
    case "about":
      return mobile
        ? { x: 0, y: -2.4, z: -2.5, rx: 0.45, ry: 0.3, rz: -0.05, scale: 0.34 }
        : { x: -3.25, y: 1.2, z: -1.8, rx: 0.42, ry: 0.44, rz: -0.06, scale: 0.44 };
    case "skills":
      return mobile
        ? { x: 0, y: -1.15, z: 0.1, rx: 0.44, ry: -0.15, rz: 0.02, scale: 0.46 }
        : { x: 2.05, y: -0.1, z: 0.25, rx: 0.44, ry: -0.26, rz: 0.04, scale: 0.72 };
    case "projects":
      return mobile
        ? { x: 2.2, y: -3.2, z: -4.2, rx: 0.78, ry: 0.6, rz: 0.12, scale: 0.001 }
        : { x: 6.2, y: -3.2, z: -4.5, rx: 0.72, ry: -0.55, rz: 0.12, scale: 0.001 };
    case "experience":
      return mobile
        ? { x: -1.5, y: -2.6, z: -2.8, rx: 0.52, ry: 0.4, rz: -0.08, scale: 0.28 }
        : { x: -3.7, y: -1.2, z: -2.2, rx: 0.5, ry: 0.48, rz: -0.08, scale: 0.4 };
    case "contact":
      return mobile
        ? { x: 0, y: -2.1, z: -1.0, rx: 0.38, ry: -0.2, rz: 0.03, scale: 0.44 }
        : { x: 2.45, y: -0.15, z: 0.1, rx: 0.34, ry: -0.36, rz: 0.05, scale: 0.7 };
    default:
      return { x: 2.3, y: -0.1, z: 0.1, rx: 0.34, ry: -0.34, rz: 0.05, scale: 0.72 };
  }
}

export default function Scene3D({
  skills,
  activeSkill,
  onSelectSkill,
  soundEnabled,
  theme = "dark",
}) {
  const mountRef = useRef(null);
  const soundRef = useRef(soundEnabled);
  const themeRef = useRef(theme);
  const onSelectRef = useRef(onSelectSkill);
  const activeIdRef = useRef(activeSkill?.id);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    onSelectRef.current = onSelectSkill;
  }, [onSelectSkill]);

  useEffect(() => {
    activeIdRef.current = activeSkill?.id;
  }, [activeSkill]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.45, 10.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;

    // Gold, White & Skyblue Studio Lighting
    scene.add(new THREE.AmbientLight(0x0f172a, 0.4));
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x070b14, 0.5));

    const keySpot = new THREE.SpotLight(0xffffff, 78, 38, Math.PI / 3.5, 0.5, 1.2);
    keySpot.position.set(-4.2, 9.5, 8.2);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.width = 1024;
    keySpot.shadow.mapSize.height = 1024;
    keySpot.shadow.bias = -0.0005;
    scene.add(keySpot);

    const rimGold = new THREE.PointLight(0xf5c451, 20, 26);
    rimGold.position.set(-6, 3, -3);
    const rimSky = new THREE.PointLight(0x38bdf8, 20, 26);
    rimSky.position.set(6, -2, 4);
    const hoverLight = new THREE.PointLight(0x38bdf8, 0, 4.5);
    scene.add(rimGold, rimSky, hoverLight);

    // Subtle Space Starfield (White & Skyblue stars)
    const starCount = 210;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 32;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 7;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.06,
      transparent: true,
      opacity: 0.65,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Traveling 3D Mechanical Keyboard (6 columns x 3 rows)
    const initialPose = getSectionPose("hero", width);
    const keyboardGroup = new THREE.Group();
    keyboardGroup.position.set(initialPose.x, initialPose.y, initialPose.z);
    keyboardGroup.rotation.set(initialPose.rx, initialPose.ry, initialPose.rz);
    keyboardGroup.scale.setScalar(initialPose.scale);
    scene.add(keyboardGroup);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x0e172a,
      metalness: 0.82,
      roughness: 0.25,
    });
    const chassis = new THREE.Mesh(
      new RoundedBoxGeometry(7.35, 0.48, 4.1, 4, 0.14),
      chassisMat
    );
    chassis.position.y = -0.28;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    keyboardGroup.add(chassis);

    const switchPlate = new THREE.Mesh(
      new THREE.BoxGeometry(6.85, 0.06, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x070b14, metalness: 0.45, roughness: 0.7 })
    );
    switchPlate.position.y = -0.02;
    switchPlate.receiveShadow = true;
    keyboardGroup.add(switchPlate);

    const railMat = new THREE.MeshStandardMaterial({
      color: 0x1a2742,
      metalness: 0.85,
      roughness: 0.22,
    });
    const railTB = new RoundedBoxGeometry(7.3, 0.2, 0.28, 3, 0.05);
    const railSide = new RoundedBoxGeometry(0.28, 0.2, 4.05, 3, 0.05);
    [
      [railTB, 0, 0.03, -1.89],
      [railTB, 0, 0.03, 1.89],
      [railSide, -3.51, 0.03, 0],
      [railSide, 3.51, 0.03, 0],
    ].forEach(([geo, x, y, z]) => {
      const r = new THREE.Mesh(geo, railMat);
      r.position.set(x, y, z);
      r.castShadow = true;
      r.receiveShadow = true;
      keyboardGroup.add(r);
    });

    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xf5c451,
      emissive: 0xf5c451,
      emissiveIntensity: 1.35,
      transparent: true,
      opacity: 0.82,
    });
    const glowGasket = new THREE.Mesh(
      new RoundedBoxGeometry(7.42, 0.07, 4.18, 3, 0.04),
      glowMat
    );
    glowGasket.position.y = -0.44;
    keyboardGroup.add(glowGasket);

    const cols = 6;
    const rows = 3;
    const spacingX = 1.1;
    const spacingZ = 1.12;
    const capGeo = createSculptedKeycapGeometry();
    const topLegendGeo = new THREE.PlaneGeometry(0.62, 0.62);
    const ledBaseGeo = new RoundedBoxGeometry(0.84, 0.07, 0.84, 2, 0.02);
    const keyEntries = [];

    skills.slice(0, 18).forEach((skill, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = (col - (cols - 1) / 2) * spacingX;
      const z = (row - (rows - 1) / 2) * spacingZ;

      const ledMat = new THREE.MeshStandardMaterial({
        color: skill.ledColor,
        emissive: skill.ledColor,
        emissiveIntensity: 0.6,
        roughness: 0.3,
      });
      const ledMesh = new THREE.Mesh(ledBaseGeo, ledMat);
      ledMesh.position.set(x, 0.02, z);
      keyboardGroup.add(ledMesh);

      const keyGroup = new THREE.Group();
      keyGroup.position.set(x, 0.22, z);

      const capMesh = new THREE.Mesh(
        capGeo,
        new THREE.MeshPhysicalMaterial({
          color: skill.capColor,
          roughness: 0.24,
          metalness: 0.1,
          clearcoat: 0.7,
          clearcoatRoughness: 0.18,
        })
      );
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      keyGroup.add(capMesh);

      const legendMesh = new THREE.Mesh(
        topLegendGeo,
        new THREE.MeshBasicMaterial({
          map: createKeycapTexture(skill.keyLabel, skill.keyHint, skill.textColor),
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        })
      );
      legendMesh.rotation.x = -Math.PI / 2;
      legendMesh.position.y = 0.224;
      keyGroup.add(legendMesh);

      capMesh.userData = {
        skill,
        keyGroup,
        ledMat,
        restY: 0.22,
        clickTimer: 0,
        index: idx,
      };
      keyboardGroup.add(keyGroup);
      keyEntries.push(capMesh);
    });

    let currentSection = "hero";
    let waveClock = -1;
    let parallaxX = 0;
    let parallaxY = 0;
    const pointer = new THREE.Vector2(-99, -99);
    const raycaster = new THREE.Raycaster();
    let hoveredMesh = null;
    let pointerBlocked = false;
    const heldPhysicalKeys = new Set();

    const updateSection = () => {
      const next = detectActiveSection();
      if (next !== currentSection) {
        currentSection = next;
        if (next === "skills") waveClock = 0;
      }
    };

    const isBlockedUI = (target) =>
      Boolean(
        target?.closest?.(
          "a, button, input, textarea, .modal-panel, .project-card, .contact-form, .top-nav, .menu-overlay"
        )
      );

    const onPointerMove = (e) => {
      parallaxX = (e.clientX / window.innerWidth) * 2 - 1;
      parallaxY = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.x = parallaxX;
      pointer.y = parallaxY;
      pointerBlocked = isBlockedUI(e.target);
    };

    const onPointerDown = (e) => {
      if (isBlockedUI(e.target)) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(keyEntries);
      if (hits.length > 0) {
        const mesh = hits[0].object;
        mesh.userData.clickTimer = 14;
        onSelectRef.current?.(mesh.userData.skill);
        playKeyDownSound(soundRef.current);
      }
    };

    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

      // Arrow keys step across the 3x6 grid
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        const currIdx = Math.max(
          0,
          keyEntries.findIndex((m) => m.userData.skill.id === activeIdRef.current)
        );
        let nextIdx = currIdx;
        if (e.key === "ArrowRight") nextIdx = (currIdx + 1) % keyEntries.length;
        if (e.key === "ArrowLeft") nextIdx = (currIdx - 1 + keyEntries.length) % keyEntries.length;
        if (e.key === "ArrowDown") nextIdx = (currIdx + cols) % keyEntries.length;
        if (e.key === "ArrowUp") nextIdx = (currIdx - cols + keyEntries.length) % keyEntries.length;
        const targetMesh = keyEntries[nextIdx];
        if (targetMesh) {
          targetMesh.userData.clickTimer = 14;
          onSelectRef.current?.(targetMesh.userData.skill);
          playKeyDownSound(soundRef.current);
        }
        return;
      }

      const match = keyEntries.find((m) => m.userData.skill.shortcut === e.code);
      if (match) {
        if (!heldPhysicalKeys.has(e.code)) {
          heldPhysicalKeys.add(e.code);
          playKeyDownSound(soundRef.current);
        }
        onSelectRef.current?.(match.userData.skill);
      }
    };

    const onKeyUp = (e) => {
      if (heldPhysicalKeys.has(e.code)) {
        heldPhysicalKeys.delete(e.code);
        playKeyUpSound(soundRef.current);
      }
    };

    const onBlur = () => {
      heldPhysicalKeys.clear();
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("scroll", updateSection, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    window.addEventListener("resize", onResize);
    updateSection();

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      const isLight = themeRef.current === "light";
      stars.visible = !isLight;
      stars.rotation.y += 0.0003;
      starMat.opacity = isLight ? 0 : 0.68;

      // Pulse RGB underglow smoothly between Gold (#F5C451) and Skyblue (#38BDF8)
      const mix = 0.5 + 0.5 * Math.sin(t * 1.1);
      const gold = new THREE.Color(0xf5c451);
      const sky = new THREE.Color(0x38bdf8);
      const gasketColor = gold.lerp(sky, mix);
      glowMat.color.copy(gasketColor);
      glowMat.emissive.copy(gasketColor);

      // Travel smoothly between section poses
      const targetPose = getSectionPose(currentSection, window.innerWidth);
      const floatY = Math.sin(t * 1.25) * 0.08;
      const spinY = currentSection === "hero" ? Math.sin(t * 0.5) * 0.16 : 0;

      keyboardGroup.position.x += (targetPose.x - keyboardGroup.position.x) * 0.075;
      keyboardGroup.position.y += (targetPose.y + floatY - keyboardGroup.position.y) * 0.075;
      keyboardGroup.position.z += (targetPose.z - keyboardGroup.position.z) * 0.075;

      keyboardGroup.rotation.x +=
        (targetPose.rx + parallaxY * 0.06 - keyboardGroup.rotation.x) * 0.075;
      keyboardGroup.rotation.y +=
        (targetPose.ry + spinY + parallaxX * 0.09 - keyboardGroup.rotation.y) * 0.075;
      keyboardGroup.rotation.z += (targetPose.rz - keyboardGroup.rotation.z) * 0.075;

      const s = keyboardGroup.scale.x + (targetPose.scale - keyboardGroup.scale.x) * 0.075;
      keyboardGroup.scale.setScalar(s);

      if (waveClock >= 0) {
        waveClock += dt * 4.5;
        if (waveClock > 7.5) waveClock = -1;
      }

      if (pointerBlocked) {
        hoveredMesh = null;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(keyEntries);
        const nextHover = hits.length > 0 ? hits[0].object : null;
        if (nextHover !== hoveredMesh) {
          hoveredMesh = nextHover;
          if (hoveredMesh) {
            onSelectRef.current?.(hoveredMesh.userData.skill);
            playKeyDownSound(soundRef.current);
          }
        }
      }

      let activeWorldPos = null;
      let activeLedColor = null;

      keyEntries.forEach((mesh) => {
        const isHovered = mesh === hoveredMesh;
        const isHeld = heldPhysicalKeys.has(mesh.userData.skill.shortcut);
        const isSelected = mesh.userData.skill.id === activeIdRef.current;
        if (mesh.userData.clickTimer > 0) mesh.userData.clickTimer -= 1;

        let waveLift = 0;
        if (waveClock >= 0) {
          const dist = Math.abs(waveClock - mesh.userData.index * 0.24);
          if (dist < 1.2) waveLift = Math.cos((dist / 1.2) * (Math.PI / 2)) * 0.22;
        }

        const depressed = isHeld || mesh.userData.clickTimer > 0 || isHovered;
        const targetY =
          (depressed ? 0.06 : isSelected ? 0.17 : mesh.userData.restY) + waveLift;
        const kg = mesh.userData.keyGroup;
        kg.position.y += (targetY - kg.position.y) * 0.28;

        const targetEmissive = isHeld ? 3.2 : isHovered ? 2.5 : isSelected ? 1.6 : 0.55;
        mesh.userData.ledMat.emissiveIntensity +=
          (targetEmissive - mesh.userData.ledMat.emissiveIntensity) * 0.2;

        if (isHeld || isHovered || isSelected) {
          activeWorldPos = kg.getWorldPosition(new THREE.Vector3());
          activeLedColor = mesh.userData.skill.ledColor;
        }
      });

      if (activeWorldPos && activeLedColor) {
        hoverLight.color.set(activeLedColor);
        hoverLight.position.lerp(
          new THREE.Vector3(activeWorldPos.x, activeWorldPos.y + 1.4, activeWorldPos.z + 1.2),
          0.2
        );
        hoverLight.intensity += (5.2 - hoverLight.intensity) * 0.16;
      } else {
        hoverLight.intensity += (0 - hoverLight.intensity) * 0.16;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateSection);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("resize", onResize);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            m.map?.dispose();
            m.dispose();
          });
        }
      });
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [skills]);

  return <div ref={mountRef} className="scene-3d-canvas" aria-hidden="true" />;
}
