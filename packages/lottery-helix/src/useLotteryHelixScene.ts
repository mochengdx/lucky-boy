import * as TWEEN from "@tweenjs/tween.js";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useLotteryHelixStore } from "./useLotteryHelixStore";
import { AudioController } from "./utils/audio";

const CARD_THEME_COLORS = [
  { background: "#DE2910", border: "#FFFFFF" }, // 中国红 (Chinese Red)
  { background: "#177CB0", border: "#FFFFFF" }, // 天青 (Azure)
  { background: "#8D4BBB", border: "#FFFFFF" }, // 紫檀 (Purple Sandalwood)
  { background: "#F05654", border: "#FFFFFF" }, // 银红 (Silver Red)
  { background: "#66CCFF", border: "#FFFFFF" }, // 蔚蓝 (Cerulean)
  { background: "#C77EB5", border: "#FFFFFF" }, // 葛巾紫 (Gejin Purple)
  { background: "#F1939C", border: "#FFFFFF" } // 桃夭 (Peach Blossom)
];

export function useLotteryHelixScene(containerRef: React.RefObject<HTMLDivElement | null>) {
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const helixGroupRef = useRef<THREE.Group | null>(null);
  const cardsRef = useRef<THREE.Mesh[]>([]);
  const particlesRef = useRef<THREE.Points | null>(null);
  const animRef = useRef<number | null>(null);
  const swapIntervalRef = useRef<number | null>(null);
  const highlightedCardRef = useRef<THREE.Mesh | null>(null);
  const highlightTweensRef = useRef<any[]>([]);

  // Interaction Refs
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const lastInteractionTimeRef = useRef(0);

  // Store
  const {
    visibleUsers,
    getCachedTexture,
    setCachedTexture,
    setCurrentWinner,
    config,
    allUsers,
    setVisibleUsers,
    clearTextureCache
  } = useLotteryHelixStore();

  // Helper to calculate dynamic layout based on card count
  const getDynamicLayout = () => {
    const count = Math.min(visibleUsers.length, config.cardCount);
    // If no users, use default config
    if (count <= 0) return { height: config.height, turns: config.turns };

    const cardsPerStrand = Math.ceil(count / 2);
    // Desired vertical spacing per card (e.g. 2.5x card height)
    const spacing = config.cardHeight * 2.5;

    // Calculate height needed
    const neededHeight = Math.max(600, cardsPerStrand * spacing);

    // Use the smaller of configured height or needed height
    const effectiveHeight = Math.min(config.height, neededHeight);

    // Scale turns proportionally
    const effectiveTurns = Math.max(1.5, config.turns * (effectiveHeight / config.height));

    return { height: effectiveHeight, turns: effectiveTurns };
  };

  // Helper to calculate ideal Z distance based on screen size
  const getIdealDistance = () => {
    const { height: effectiveHeight } = getDynamicLayout();
    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / height;

    // For Helix, we want to see the whole height
    const targetHeight = effectiveHeight * 1.2;
    const fov = 60 * (Math.PI / 180);
    let dist = targetHeight / 2 / Math.tan(fov / 2);

    if (aspect < 1) {
      dist = dist / aspect;
    }
    return Math.max(dist, 1000);
  };

  // 1. 初始化场景 / Initialize Scene
  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const fogColor = config.backgroundColor || 0x050510;
    scene.fog = new THREE.FogExp2(fogColor, 0.0008);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 5000);
    camera.position.z = getIdealDistance();
    cameraRef.current = camera;

    // preserveDrawingBuffer: true is required for screenshots to work correctly
    // Optimization: Only enable if tools are shown to save performance
    // 创建 WebGL 渲染器 / Create WebGL Renderer
    // antialias: 抗锯齿 / Antialiasing
    // alpha: 透明背景 / Transparent background
    // preserveDrawingBuffer: 是否保留绘图缓冲区（用于截图） / Whether to preserve drawing buffer (for screenshots)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: config.showTools });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Interaction Handlers
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const store = useLotteryHelixStore.getState();
      if (store.state !== "IDLE" || !store.config.allowInteraction) return;

      isDraggingRef.current = true;
      lastInteractionTimeRef.current = Date.now();

      const clientX = "touches" in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = "touches" in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;

      previousMousePositionRef.current = { x: clientX, y: clientY };
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingRef.current || !helixGroupRef.current) return;

      const store = useLotteryHelixStore.getState();
      if (store.state !== "IDLE") return;

      lastInteractionTimeRef.current = Date.now();

      const clientX = "touches" in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = "touches" in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;

      const deltaX = clientX - previousMousePositionRef.current.x;
      // const deltaY = clientY - previousMousePositionRef.current.y;

      // Rotate helix
      helixGroupRef.current.rotation.y += deltaX * 0.005;
      // helixGroupRef.current.rotation.x += deltaY * 0.005; // Helix usually rotates around Y axis

      previousMousePositionRef.current = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
      lastInteractionTimeRef.current = Date.now();
    };

    // Add listeners
    const domElement = renderer.domElement;
    domElement.addEventListener("mousedown", onPointerDown);
    domElement.addEventListener("mousemove", onPointerMove);
    domElement.addEventListener("mouseup", onPointerUp);
    domElement.addEventListener("mouseleave", onPointerUp);

    domElement.addEventListener("touchstart", onPointerDown);
    domElement.addEventListener("touchmove", onPointerMove);
    domElement.addEventListener("touchend", onPointerUp);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const pl = new THREE.PointLight(0x177cb0, 1, 2000);
    pl.position.set(500, 500, 500);
    scene.add(pl);

    // Helix Group
    const helixGroup = new THREE.Group();
    helixGroupRef.current = helixGroup;
    scene.add(helixGroup);

    // Central Axis (Optional)
    // const axisGeo = new THREE.CylinderGeometry(2, 2, config.height, 32);
    // helixGroup.add(
    //   new THREE.Mesh(
    //     axisGeo,
    //     new THREE.MeshBasicMaterial({ color: 0x177cb0, transparent: true, opacity: 0.3 })
    //   )
    // );

    // Starfield
    createStarfield(scene);

    // Particles
    createMovingParticles(scene, config.particleCount);

    // Resize Handler
    const onResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
      cameraRef.current.position.z = getIdealDistance();

      rebuildCards();
    };
    window.addEventListener("resize", onResize);

    // Animation Loop
    const animate = (time: number) => {
      try {
        animRef.current = requestAnimationFrame(animate);
        (TWEEN as any).update(time);

        const store = useLotteryHelixStore.getState();
        const currentState = store.state;
        const currentConfig = store.config;

        let currentSpinSpeed = 0;

        // 根据状态设置旋转速度 / Set spin speed based on state
        if (currentState === "SPINNING") currentSpinSpeed = currentConfig.spinSpeedMax;
        else if (currentState === "IDLE") currentSpinSpeed = 0.002;
        else currentSpinSpeed = 0;

        // 旋转星球组 / Rotate Planet Group
        if (currentState !== "RESULT" && helixGroupRef.current) {
          if (currentState === "SPINNING") {
            helixGroupRef.current.rotation.y -= currentSpinSpeed;
          } else if (currentState === "IDLE") {
            const now = Date.now();
            const shouldRotate =
              !currentConfig.allowInteraction ||
              (!isDraggingRef.current && now - lastInteractionTimeRef.current > 3000);
            if (shouldRotate) {
              helixGroupRef.current.rotation.y -= currentSpinSpeed;
            }
          }
        }

        // Particle Animation
        if (particlesRef.current) {
          const particles = particlesRef.current;
          const pos = particles.geometry.attributes.position.array as Float32Array;
          const vels = particles.geometry.userData.vels;
          for (let i = 0; i < currentConfig.particleCount; i++) {
            pos[i * 3] += vels[i * 3] * 0.1;
            pos[i * 3 + 1] += vels[i * 3 + 1] * 0.1;
            if (pos[i * 3] > 2000) pos[i * 3] = -2000;
            if (pos[i * 3 + 1] > 2000) pos[i * 3 + 1] = -2000;
          }
          particles.geometry.attributes.position.needsUpdate = true;
        }

        renderer.render(scene, camera);
      } catch (e) {
        console.error("Three.js rendering error, resetting page...", e);
        if (animRef.current) cancelAnimationFrame(animRef.current);
        window.location.reload();
      }
    };
    animate(0);

    return () => {
      window.removeEventListener("resize", onResize);

      domElement.removeEventListener("mousedown", onPointerDown);
      domElement.removeEventListener("mousemove", onPointerMove);
      domElement.removeEventListener("mouseup", onPointerUp);
      domElement.removeEventListener("mouseleave", onPointerUp);

      domElement.removeEventListener("touchstart", onPointerDown);
      domElement.removeEventListener("touchmove", onPointerMove);
      domElement.removeEventListener("touchend", onPointerUp);

      if (animRef.current) cancelAnimationFrame(animRef.current);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [config.showTools]);

  // Update fog color when background color changes
  useEffect(() => {
    if (sceneRef.current && sceneRef.current.fog && config.backgroundColor) {
      // @ts-expect-error: fog color type mismatch
      sceneRef.current.fog.color.set(config.backgroundColor);
    }
  }, [config.backgroundColor]);

  // 2. 监听配置变化：重建粒子 / Watch Config: Rebuild Particles
  useEffect(() => {
    if (sceneRef.current) {
      createMovingParticles(sceneRef.current, config.particleCount);
    }
  }, [config.particleCount, config.showTools]);

  // 3. 监听配置变化：重建卡片 / Watch Config: Rebuild Cards
  useEffect(() => {
    if (visibleUsers.length !== config.cardCount && allUsers.length > 0) {
      setVisibleUsers(allUsers.slice(0, config.cardCount));
    }
  }, [config.cardCount, allUsers]);

  // 监听外观配置变化，清空缓存并强制刷新
  useEffect(() => {
    clearTextureCache();
    rebuildCards();
  }, [config.cardScale, config.avatarSize, config.nicknameLimit, config.nicknameFontSize, config.cardWidth]);

  // 4. 创建/更新卡片 / Create or Update Cards
  useEffect(() => {
    rebuildCards();

    // Update camera distance when layout changes
    if (cameraRef.current) {
      const targetZ = getIdealDistance();
      if (Math.abs(cameraRef.current.position.z - targetZ) > 10) {
        new TWEEN.Tween(cameraRef.current.position).to({ z: targetZ }, 1000).easing(TWEEN.Easing.Quadratic.Out).start();
      }
    }
  }, [visibleUsers, config.showTools]);

  const rebuildCards = () => {
    if (!helixGroupRef.current || visibleUsers.length === 0) return;

    // Clear existing cards

    cardsRef.current.forEach((c) => helixGroupRef.current?.remove(c));
    cardsRef.current = [];

    // Helix Layout
    const users = visibleUsers.slice(0, config.cardCount);
    const { height: effectiveHeight, turns: effectiveTurns } = getDynamicLayout();

    users.forEach((user, i) => {
      // Helix Calculation
      // Double Helix: Two strands
      // Strand 1: Even indices
      // Strand 2: Odd indices

      const isStrand2 = i % 2 !== 0;
      const indexInStrand = Math.floor(i / 2);
      const totalInStrand = Math.ceil(users.length / 2);

      const progress = indexInStrand / totalInStrand;

      // Vertical position: from -height/2 to height/2
      const y = (progress - 0.5) * effectiveHeight;

      // Angle: turns * 2PI * progress
      let angle = progress * effectiveTurns * Math.PI * 2;

      // Offset second strand by PI
      if (isStrand2) {
        angle += Math.PI;
      }

      const x = Math.cos(angle) * config.radius;
      const z = Math.sin(angle) * config.radius;

      const pos = new THREE.Vector3(x, y, z);

      // Get or create texture
      let tex = getCachedTexture(user.id);
      if (!tex) {
        tex = createCardTexture(user);
        setCachedTexture(user.id, tex);
      }

      // Create Card Mesh
      const isMobile = window.innerWidth < 768;
      const mobileScale = isMobile ? 1.5 : 1;
      const finalScale = config.cardScale * mobileScale;

      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(config.cardWidth * finalScale, config.cardHeight * finalScale),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true })
      );
      card.position.copy(pos);

      // Orient card to face outward from the helix axis (Y-axis)
      // Vector from center (0, y, 0) to pos (x, y, z) is (x, 0, z)
      const lookAtPos = new THREE.Vector3(x * 2, y, z * 2);
      card.lookAt(lookAtPos);

      card.userData = { id: user.id, data: user };

      helixGroupRef.current?.add(card);
      cardsRef.current.push(card);
    });
  };

  // 5. 轮换逻辑 / Swapping Logic
  useEffect(() => {
    if (swapIntervalRef.current) clearInterval(swapIntervalRef.current);

    swapIntervalRef.current = window.setInterval(() => {
      const store = useLotteryHelixStore.getState();
      if (store.state !== "IDLE" && store.state !== "SPINNING") return;

      // 随机替换 swapCount 个用户
      const currentVisible = [...store.visibleUsers];
      const all = store.allUsers;
      if (all.length === 0) return;

      // 简单的随机替换策略
      for (let i = 0; i < config.swapCount; i++) {
        const replaceIdx = Math.floor(Math.random() * currentVisible.length);
        const newCandidate = all[Math.floor(Math.random() * all.length)];
        currentVisible[replaceIdx] = newCandidate;
      }
      setVisibleUsers(currentVisible);
    }, config.swapInterval);

    return () => {
      if (swapIntervalRef.current) clearInterval(swapIntervalRef.current);
    };
  }, [config.swapInterval, config.swapCount, allUsers]);

  // 辅助函数：创建星空 / Helper: Create Starfield
  const createStarfield = (scene: THREE.Scene) => {
    const geo = new THREE.BufferGeometry();
    const pos = [];
    for (let i = 0; i < 1500; i++) {
      pos.push(
        THREE.MathUtils.randFloatSpread(4000),
        THREE.MathUtils.randFloatSpread(4000),
        THREE.MathUtils.randFloatSpread(4000)
      );
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x888899, size: 2 })));
  };

  // 辅助函数：创建粒子 / Helper: Create Particles
  const createMovingParticles = (scene: THREE.Scene, count: number) => {
    if (particlesRef.current) {
      scene.remove(particlesRef.current);
      particlesRef.current.geometry.dispose();
      (particlesRef.current.material as THREE.Material).dispose();
      particlesRef.current = null;
    }

    const geo = new THREE.BufferGeometry();
    const pos = [],
      colors = [],
      sizes = [],
      vels = [];
    const theme = [
      new THREE.Color("#DE2910"), // 中国红
      new THREE.Color("#104E8B"), // 深蓝色
      new THREE.Color("#FFC125"), // 金色
      new THREE.Color("#C0C0C0") // 银色
    ];

    for (let i = 0; i < count; i++) {
      pos.push((Math.random() - 0.5) * 4000, (Math.random() - 0.5) * 4000, (Math.random() - 0.5) * 1000);
      const c = theme[Math.floor(Math.random() * theme.length)];
      colors.push(c.r, c.g, c.b);
      sizes.push(Math.random() * 8 + 4);
      vels.push((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, 0);
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.Float32BufferAttribute(sizes, 1));
    geo.userData = { vels };

    const particles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ size: 9, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending })
    );
    particlesRef.current = particles;
    scene.add(particles);
  };

  // 辅助函数：创建卡片纹理 / Helper: Create Card Texture
  const createCardTexture = (user: any) => {
    const resolutionScale = 3; // Increase resolution for sharpness (3x)
    const baseWidth = 256;
    const baseHeight = 140;

    const canvas = document.createElement("canvas");
    canvas.width = baseWidth * resolutionScale;
    canvas.height = baseHeight * resolutionScale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.Texture();

    // Scale all drawing operations
    ctx.scale(resolutionScale, resolutionScale);

    const theme = CARD_THEME_COLORS[Math.floor(Math.random() * CARD_THEME_COLORS.length)];

    // Background
    ctx.fillStyle = theme.background;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    // @ts-expect-error: roundRect is new in Canvas API
    if (ctx.roundRect) ctx.roundRect(5, 5, 246, 130, 15);
    else ctx.rect(5, 5, 246, 130); // Fallback
    ctx.fill();
    ctx.stroke();

    // Avatar
    const baseRadius = 35;
    const avatarRadius = baseRadius * config.avatarSize;
    const avatarX = 60;
    const avatarY = 70;

    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#444";
    ctx.fill();
    ctx.stroke();

    // Text
    const safeTextMargin = 15;
    const textStartX = Math.max(110, avatarX + avatarRadius + safeTextMargin);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = `bold ${config.nicknameFontSize}px Arial`;

    let name = user.name;
    if (name.length > config.nicknameLimit) {
      name = name.substring(0, config.nicknameLimit) + "...";
    }
    ctx.fillText(name, textStartX, 60);

    ctx.fillStyle = "#1DD1A1";
    ctx.font = "20px Arial";
    ctx.fillText(`ID: ${user.id.slice(0, 2)}***${user.id.slice(-4)}`, textStartX, 95);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (rendererRef.current) {
      tex.anisotropy = rendererRef.current.capabilities.getMaxAnisotropy();
    }

    // Load image async
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, avatarX - avatarRadius, avatarY - avatarRadius, avatarRadius * 2, avatarRadius * 2);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
      ctx.stroke();
      tex.needsUpdate = true;
    };
    img.src = user.avatarUrl;

    return tex;
  };

  // 停止抽奖逻辑 / Stop Lottery Logic
  // Handles the animation sequence when stopping the lottery to pick a winner.
  // 处理停止抽奖时的动画序列，用于选中获奖者。
  const stopLottery = (onComplete: () => void) => {
    if (!helixGroupRef.current || !cameraRef.current) return;

    // 1. Pick Winner
    // 随机选择一个获奖者卡片 / Randomly pick a winner card
    const winnerCard = cardsRef.current[Math.floor(Math.random() * cardsRef.current.length)];
    setCurrentWinner(winnerCard.userData.data);

    const targetPos = winnerCard.position.clone();

    // 2. Dual-Axis Locking Calculation
    // 双轴锁定计算，计算旋转角度使获奖卡片面向相机
    // A. Y-Axis Rotation
    const angleY = Math.atan2(targetPos.x, targetPos.z);
    let targetY = -angleY;
    const currentY = helixGroupRef.current.rotation.y;
    const TWO_PI = Math.PI * 2;
    // Ensure smooth rotation direction
    // 确保旋转方向平滑
    while (targetY > currentY) targetY -= TWO_PI;
    targetY -= TWO_PI * 2; // Spin a bit more / 多转几圈

    // B. X-Axis Rotation (Pitch)
    const radiusProjected = Math.sqrt(targetPos.x * targetPos.x + targetPos.z * targetPos.z);
    const angleX = Math.atan2(targetPos.y, radiusProjected);
    const targetX = angleX;

    // 3. Animate Rotation
    // 使用 Tween 动画旋转星球 / Animate planet rotation using Tween
    new TWEEN.Tween(helixGroupRef.current.rotation)
      .to({ y: targetY, x: targetX }, 6000) // Slow down rotation (3000 -> 6000)
      .easing(TWEEN.Easing.Cubic.Out)
      .onComplete(() => {
        // 4. Move Camera
        // 移动相机接近获奖卡片 / Move camera closer to winner card
        new TWEEN.Tween(cameraRef.current!.position)
          .to({ x: 0, y: 0, z: 850 }, 1000)
          .easing(TWEEN.Easing.Quadratic.Out)
          .onComplete(() => {
            highlightCard(winnerCard);
            // Wait 0.2s before showing result modal
            // 暂停 0.2s 再显示结果弹窗
            setTimeout(() => {
              onComplete();
            }, 200);
          })
          .start();
      })
      .start();
  };

  // 清除高亮特效 / Clear Highlight Effects
  const clearHighlight = () => {
    if (highlightedCardRef.current) {
      const card = highlightedCardRef.current;

      // Reset Scale
      const baseScale = config.cardScale;
      new TWEEN.Tween(card.scale).to({ x: baseScale, y: baseScale, z: baseScale }, 300).start();

      // Remove highlight effects
      const toRemove: THREE.Object3D[] = [];
      card.traverse((child) => {
        if (child.userData.isHighlightEffect) {
          toRemove.push(child);
        }
      });

      toRemove.forEach((child) => {
        child.parent?.remove(child);
        // Dispose resources
        child.traverse((c) => {
          if (c instanceof THREE.Mesh) {
            if (c.geometry) c.geometry.dispose();
            if (c.material) {
              if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
              else c.material.dispose();
            }
          }
        });
      });

      highlightedCardRef.current = null;
    }

    // Stop looping tweens
    highlightTweensRef.current.forEach((t) => t.stop());
    highlightTweensRef.current = [];
  };

  // 高亮卡片特效 / Highlight Card Effect
  const highlightCard = (card: THREE.Mesh) => {
    clearHighlight();
    highlightedCardRef.current = card;
    const baseScale = config.cardScale;

    // 1. Scale Up
    const scaleTween = new TWEEN.Tween(card.scale)
      .to({ x: baseScale * 1.5, y: baseScale * 1.5, z: baseScale * 1.5 }, 600)
      .easing(TWEEN.Easing.Back.Out)
      .start();
    highlightTweensRef.current.push(scaleTween);

    // 2. Glow Background
    const glowGeo = new THREE.PlaneGeometry(
      config.cardWidth * config.cardScale * 1.25,
      config.cardHeight * config.cardScale * 1.25
    );
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.z = -1;
    glow.userData.isHighlightEffect = true;
    card.add(glow);

    // Breathing
    const breathTween1 = new TWEEN.Tween(glowMat).to({ opacity: 0.2 }, 800).yoyo(true).repeat(Infinity).start();
    const breathTween2 = new TWEEN.Tween(glow.scale).to({ x: 1.15, y: 1.15 }, 800).yoyo(true).repeat(Infinity).start();
    highlightTweensRef.current.push(breathTween1, breathTween2);

    // 3. Flash
    const flashGeo = new THREE.PlaneGeometry(
      config.cardWidth * config.cardScale * 1.5,
      config.cardHeight * config.cardScale * 1.5
    );
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.z = 1;
    flash.userData.isHighlightEffect = true;
    card.add(flash);
    const flashTween = new TWEEN.Tween(flashMat)
      .to({ opacity: 0 }, 500)
      .onComplete(() => card.remove(flash))
      .start();
    highlightTweensRef.current.push(flashTween);
  };

  // 重置视角 / Reset View
  const resetView = (onComplete?: () => void) => {
    if (!cameraRef.current || !helixGroupRef.current) return;

    // Clear highlight effects
    clearHighlight();

    // Reset Camera
    const p1 = new Promise<void>((resolve) => {
      new TWEEN.Tween(cameraRef.current!.position)
        .to({ x: 0, y: 0, z: getIdealDistance() }, 1500)
        .easing(TWEEN.Easing.Quadratic.InOut)
        .onUpdate(() => cameraRef.current!.lookAt(0, 0, 0))
        .onComplete(() => resolve())
        .start();
    });

    // Reset Planet Rotation
    // Only reset X (pitch) to 0 to make planet upright. Keep Y (yaw) as is to avoid spinning back.
    // 仅重置 X 轴为 0 使星球直立。保持 Y 轴不变以避免回旋。
    const p2 = new Promise<void>((resolve) => {
      new TWEEN.Tween(helixGroupRef.current!.rotation)
        .to({ x: 0 }, 1200)
        .easing(TWEEN.Easing.Quadratic.Out)
        .onComplete(() => resolve())
        .start();
    });

    Promise.all([p1, p2]).then(() => {
      if (onComplete) onComplete();
    });
  };

  const explode = (onComplete?: () => void) => {
    if (!helixGroupRef.current) {
      onComplete?.();
      return;
    }

    // Audio
    AudioController.playBoom();

    // Capture current cards to avoid issues if cards are rebuilt during animation
    const currentCards = [...cardsRef.current];

    // Scatter
    currentCards.forEach((card) => {
      const originalPos = card.position.clone();
      const originalRot = card.rotation.clone();

      // Store original in userData if not already
      if (!card.userData.originalPos) {
        card.userData.originalPos = originalPos;
        card.userData.originalRot = originalRot;
      }

      const targetPos = new THREE.Vector3(
        (Math.random() - 0.5) * 3000,
        (Math.random() - 0.5) * 3000,
        (Math.random() - 0.5) * 3000
      );

      const targetRot = new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );

      // Outward Tween
      new TWEEN.Tween(card.position).to(targetPos, 1000).easing(TWEEN.Easing.Exponential.Out).start();

      new TWEEN.Tween(card.rotation).to({ x: targetRot.x, y: targetRot.y, z: targetRot.z }, 1000).start();
    });

    // Reassemble after delay
    setTimeout(() => {
      AudioController.playWhoosh();

      let completedCount = 0;
      const total = currentCards.length;

      if (total === 0) {
        onComplete?.();
        return;
      }

      currentCards.forEach((card) => {
        const originalPos = card.userData.originalPos;
        const originalRot = card.userData.originalRot;

        // Safety check: if originalPos is missing, skip animation
        if (!originalPos || !originalRot) {
          completedCount++;
          if (completedCount === total) {
            onComplete?.();
          }
          return;
        }

        new TWEEN.Tween(card.position).to(originalPos, 800).easing(TWEEN.Easing.Back.Out).start();

        new TWEEN.Tween(card.rotation)
          .to({ x: originalRot.x, y: originalRot.y, z: originalRot.z }, 800)
          .onComplete(() => {
            completedCount++;
            if (completedCount === total) {
              onComplete?.();
            }
          })
          .start();
      });
    }, 1200);
  };

  return {
    stopLottery,
    resetView,
    explode
  };
}
