import TWEEN from "@tweenjs/tween.js";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { User } from "./types";
import { useLotteryGridStore } from "./useLotteryGridStore";

// Helper to create a card texture matching the template style
const createCardTexture = (
  user: User,
  width: number,
  height: number,
  scale: number,
  avatarSize: number,
  fontSize: number,
  nicknameLimit: number
): THREE.CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Template Style:
    // background-color: rgba(0, 127, 127, 0.25 ~ 0.75);
    // border: 1px solid rgba(127, 255, 255, 0.25);
    // box-shadow: 0px 0px 12px rgba(0, 255, 255, 0.5);

    // Random opacity for background to match template
    const opacity = Math.random() * 0.5 + 0.25;
    ctx.fillStyle = `rgba(0, 127, 127, ${opacity})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Glow/Shadow simulation (inner glow)
    const gradient = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      canvas.width / 4,
      canvas.width / 2,
      canvas.height / 2,
      canvas.width
    );
    gradient.addColorStop(0, "rgba(0, 255, 255, 0)");
    gradient.addColorStop(1, "rgba(0, 255, 255, 0.2)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = "rgba(127, 255, 255, 0.25)";
    ctx.lineWidth = 2 * scale; // Thicker for visibility
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    // Avatar
    // Template: width 80px, height 80px (relative to 140px card width)
    // border: 2px solid rgba(127, 255, 255, 0.75);
    const avatarRadius = 40 * scale * avatarSize;
    const centerX = canvas.width / 2;
    const centerY = 60 * scale; // Positioned from top

    // Avatar Border
    ctx.beginPath();
    ctx.arc(centerX, centerY, avatarRadius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(127, 255, 255, 0.75)";
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    ctx.fillStyle = "#000";
    ctx.fill();

    // Name
    // Template: bottom 20px, font-size 18px, bold, white
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.font = `bold ${18 * scale}px Arial`;
    ctx.textAlign = "center";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 5;

    let displayName = user.name;
    if (nicknameLimit > 0 && displayName.length > nicknameLimit) {
      displayName = displayName.substring(0, nicknameLimit) + "...";
    }

    ctx.fillText(displayName, centerX, canvas.height - 20 * scale);
    ctx.shadowBlur = 0;

    // UID (Top Right)
    // Template: top 10px, right 10px, font-size 12px, color rgba(127, 255, 255, 0.75)
    ctx.fillStyle = "rgba(127, 255, 255, 0.75)";
    ctx.font = `${12 * scale}px Arial`;
    ctx.textAlign = "right";
    ctx.fillText(user.id.toString(), canvas.width - 10 * scale, 20 * scale);

    // Load image if available
    if (user.avatarUrl) {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = user.avatarUrl;
      img.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, avatarRadius, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, centerX - avatarRadius, centerY - avatarRadius, avatarRadius * 2, avatarRadius * 2);
        ctx.restore();
        // Re-draw border on top
        ctx.beginPath();
        ctx.arc(centerX, centerY, avatarRadius, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(127, 255, 255, 0.75)";
        ctx.lineWidth = 2 * scale;
        ctx.stroke();

        texture.needsUpdate = true;
      };
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

export const useLotteryGridScene = (containerRef: React.RefObject<HTMLDivElement>) => {
  const { state, setState, config, allUsers, setVisibleUsers, setCurrentWinner, getCachedTexture, setCachedTexture } =
    useLotteryGridStore();

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cardsRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isInitializedRef = useRef(false);
  const stateRef = useRef(state);
  const initialCameraPosRef = useRef<THREE.Vector3 | null>(null);
  const gridCenterRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTickSound = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      // High pitch short beep
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
      console.warn("Audio play failed", e);
    }
  };

  // Sync state to ref for animation loop
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Initialize Scene
  useEffect(() => {
    if (!containerRef.current || isInitializedRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    if (width === 0 || height === 0) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    // Template: camera.position.z = 2500; camera.position.y = 200;
    const camera = new THREE.PerspectiveCamera(40, width / height, 1, 10000);
    camera.position.set(0, 200, 2500);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(0, 0, 1000);
    scene.add(dirLight);

    // Cards Group
    const cardsGroup = new THREE.Group();
    scene.add(cardsGroup);
    cardsRef.current = cardsGroup;

    // Animation Loop
    const animate = (time: number) => {
      animationFrameRef.current = requestAnimationFrame(animate);
      TWEEN.update(time);
      renderer.render(scene, camera);
    };
    animate(0);

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    isInitializedRef.current = true;

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
      isInitializedRef.current = false;
    };
  }, [containerRef]);

  // Create/Update Cards based on Users
  useEffect(() => {
    if (!cardsRef.current || allUsers.length === 0) return;

    // Clear existing
    while (cardsRef.current.children.length > 0) {
      const child = cardsRef.current.children[0];
      cardsRef.current.remove(child);
      if (child instanceof THREE.Mesh) {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
          else child.material.dispose();
        }
      }
    }

    // Grid Configuration
    const cols = config.gridColumns || 5;
    // Keep rows per layer fixed or configurable? Let's infer or keep fixed for now to match "tunnel" feel.
    // Actually, let's make it a wall if columns is large, or a tunnel if columns is small.
    // The template was 5x5 layers.
    // Let's use config.gridColumns for columns.
    // And maybe calculate rows based on aspect ratio or just keep it 5?
    // Let's stick to the "tunnel" logic: fill a layer of cols * rows, then move to next layer.
    const rowsPerLayer = 5;
    const layerSize = cols * rowsPerLayer;

    const cWidth = config.cardWidth || 140;
    const cHeight = config.cardHeight || 180;
    const gapX = config.gridGapX || 60;
    const gapY = config.gridGapY || 60;
    const gapZ = 300; // Depth spacing

    const geometry = new THREE.PlaneGeometry(cWidth, cHeight);
    // Border thickness: previously +8 (4px each side), now +4 (2px each side) as requested (0.5x)
    const borderGeometry = new THREE.PlaneGeometry(cWidth + 4, cHeight + 4);
    const borderMaterial = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });

    allUsers.forEach((user, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols) % rowsPerLayer;
      const layer = Math.floor(i / layerSize);

      // Center the grid
      const x = (col - (cols - 1) / 2) * (cWidth + gapX);
      const y = -(row - (rowsPerLayer - 1) / 2) * (cHeight + gapY);
      const z = layer * gapZ - 1000;

      let texture = getCachedTexture(user.id);
      if (!texture) {
        texture = createCardTexture(
          user,
          cWidth,
          cHeight,
          config.cardScale,
          config.avatarSize,
          config.nicknameFontSize,
          config.nicknameLimit || 6
        );
        setCachedTexture(user.id, texture);
      }

      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
      });

      const card = new THREE.Mesh(geometry, material);

      // Add Highlight Border (Hidden by default)
      const borderMesh = new THREE.Mesh(borderGeometry, borderMaterial.clone()); // Clone to allow individual control if needed
      borderMesh.position.z = -2; // Behind the card
      borderMesh.visible = false;
      borderMesh.name = "border";
      card.add(borderMesh);

      // Entry Animation: Fly in from remote
      // Start far away in Z, and random X/Y spread
      const startX = x + (Math.random() - 0.5) * 4000;
      const startY = y + (Math.random() - 0.5) * 4000;
      const startZ = z - 5000; // Start from deep background

      card.position.set(startX, startY, startZ);
      card.userData = { id: user.id, originalPos: { x, y, z } };

      // Animate to grid position
      new TWEEN.Tween(card.position)
        .to({ x, y, z }, 2000 + Math.random() * 1000) // Random duration for natural feel
        .easing(TWEEN.Easing.Exponential.Out)
        .start();

      cardsRef.current?.add(card);
    });

    // Dynamic Camera Positioning
    if (cameraRef.current && cardsRef.current.children.length > 0) {
      // Calculate Bounding Box of the final grid positions
      const box = new THREE.Box3();
      cardsRef.current.children.forEach((child) => {
        const { x, y, z } = child.userData.originalPos;
        box.expandByPoint(new THREE.Vector3(x, y, z));
      });

      // Expand by half card size to get full bounds (approx 140x180)
      box.min.x -= 70;
      box.min.y -= 90;
      box.max.x += 70;
      box.max.y += 90;

      const size = new THREE.Vector3();
      box.getSize(size);

      const fov = cameraRef.current.fov * (Math.PI / 180);
      const aspect = cameraRef.current.aspect;

      // Calculate distance to fit height
      let distance = size.y / (2 * Math.tan(fov / 2));

      // Calculate distance to fit width
      const distanceW = size.x / (2 * aspect * Math.tan(fov / 2));

      if (distanceW > distance) {
        distance = distanceW;
      }

      // Add padding
      distance *= 2.0; // Increased padding for wider view

      // Target Z: The front of the grid (max Z) + distance
      const targetZ = box.max.z + distance;

      const center = new THREE.Vector3();
      box.getCenter(center);
      gridCenterRef.current.copy(center);

      // Store initial camera position for reset
      initialCameraPosRef.current = new THREE.Vector3(0, center.y, targetZ);

      // Start Camera Animation
      // Start closer to the front of the grid
      cameraRef.current.position.set(0, center.y, box.max.z + 500);

      new TWEEN.Tween(cameraRef.current.position)
        .to({ x: 0, y: center.y, z: targetZ }, 3000) // Sync with max fly-in time
        .easing(TWEEN.Easing.Cubic.Out)
        .onUpdate(() => {
          cameraRef.current?.lookAt(0, center.y, 0);
        })
        .start();
    }
    setVisibleUsers(allUsers);
  }, [allUsers, config.cardScale, config.avatarSize, config.nicknameFontSize]); // Lottery Logic
  const startLottery = (withCountdown = true) => {
    // Allow starting if IDLE, PAUSED, or COUNTDOWN (triggered by UI)
    if (state !== "IDLE" && state !== "PAUSED" && state !== "COUNTDOWN") return;

    if (withCountdown) {
      setState("COUNTDOWN");
      setTimeout(() => {
        setState("SPINNING");
        stateRef.current = "SPINNING"; // Force update ref immediately
        startSpinAnimation();
      }, 3000);
    } else {
      setState("SPINNING");
      stateRef.current = "SPINNING"; // Force update ref immediately
      startSpinAnimation();
    }
  };

  const startSpinAnimation = () => {
    if (!cardsRef.current || !cameraRef.current) return;
    const children = cardsRef.current.children;
    if (children.length === 0) return;

    // 1. Dim all cards initially
    children.forEach((card) => {
      if (card instanceof THREE.Mesh) {
        const mat = card.material as THREE.MeshBasicMaterial;
        new TWEEN.Tween(mat).to({ opacity: 0.2 }, 500).start();
        new TWEEN.Tween(mat.color).to({ r: 1, g: 1, b: 1 }, 500).start();
        const border = card.getObjectByName("border");
        if (border) border.visible = false;
      }
    });

    // Logic from index.html: runGridLotteryAnimation
    let jumpCount = 0;

    // Calculate total jumps based on spinDuration
    // Average jump duration is approx 166ms.
    // totalJumps * 166 = spinDuration
    const duration = config.spinDuration || 5000;
    const totalJumps = Math.max(10, Math.round(duration / 166));

    let lastIndex = -1;

    // Pre-calculate winner index
    const winnerIndex = Math.floor(Math.random() * allUsers.length);

    const nextJump = () => {
      // If state changed (e.g. reset), stop
      // If STOPPING, we proceed to pick winner immediately
      if (stateRef.current !== "SPINNING" && stateRef.current !== "STOPPING") return;

      // 1. Remove previous highlight
      if (lastIndex !== -1 && children[lastIndex]) {
        const prevCard = children[lastIndex] as THREE.Mesh;
        const mat = prevCard.material as THREE.MeshBasicMaterial;
        // Restore to dimmed state
        new TWEEN.Tween(mat).to({ opacity: 0.2 }, 100).start();
        new TWEEN.Tween(mat.color).to({ r: 1, g: 1, b: 1 }, 100).start();
        new TWEEN.Tween(prevCard.scale).to({ x: 1, y: 1, z: 1 }, 100).start();
        const border = prevCard.getObjectByName("border");
        if (border) border.visible = false;
      }

      // 2. Check if done or forced stop
      if (jumpCount >= totalJumps || stateRef.current === "STOPPING") {
        pickWinner(winnerIndex);
        return;
      }

      // 3. Calculate delay (Fast -> Slow)
      // t from 0 to 1
      const t = jumpCount / totalJumps;
      // Delay from 50ms to 400ms (Quadratic easing)
      const delay = 50 + 350 * (t * t);

      // 4. Pick next index
      let currentIndex;
      if (jumpCount === totalJumps - 1) {
        currentIndex = winnerIndex;
      } else {
        // Avoid repeating same card
        do {
          currentIndex = Math.floor(Math.random() * children.length);
        } while (currentIndex === lastIndex && children.length > 1);
      }

      // 5. Highlight current
      if (children[currentIndex]) {
        const card = children[currentIndex] as THREE.Mesh;
        const mat = card.material as THREE.MeshBasicMaterial;

        // Active Style: Yellow Border, Scale 1.1, Full Opacity
        mat.opacity = 1.0;
        mat.color.setHex(0xffffff); // Normal color

        const border = card.getObjectByName("border");
        if (border && border instanceof THREE.Mesh) {
          border.visible = true;
          if (!Array.isArray(border.material)) {
            const mat = border.material as THREE.MeshBasicMaterial;
            mat.color.setHex(0xffff00); // Yellow
          }
        }

        new TWEEN.Tween(card.scale).to({ x: 1.1, y: 1.1, z: 1.1 }, 100).start();

        playTickSound();
      }

      lastIndex = currentIndex;
      jumpCount++;

      setTimeout(nextJump, delay);
    };

    nextJump();
  };

  const pickWinner = (index: number) => {
    if (!cardsRef.current || !cameraRef.current) return;

    const winner = allUsers[index];
    const card = cardsRef.current.children[index] as THREE.Mesh;

    if (card) {
      // Dim all other cards to emphasize the winner
      cardsRef.current.children.forEach((child) => {
        if (child !== card && child instanceof THREE.Mesh) {
          const mat = child.material as THREE.MeshBasicMaterial;
          new TWEEN.Tween(mat).to({ opacity: 0.1 }, 1000).start();
        }
      });

      // Winner Style: Restore to original (White, Opacity 1.0), White Border, Scale 3.0
      const mat = card.material as THREE.MeshBasicMaterial;
      // Use Tween to ensure opacity is restored even if other tweens are running
      new TWEEN.Tween(mat).to({ opacity: 1.0 }, 100).start();
      new TWEEN.Tween(mat.color).to({ r: 1, g: 1, b: 1 }, 100).start();

      const border = card.getObjectByName("border");
      if (border) {
        border.visible = true;
        ((border as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setHex(0xffffff); // White
      }

      // Fly to front center
      // We want the card to be close to the camera, in front of everything.
      const camPos = cameraRef.current.position.clone();
      const centerY = gridCenterRef.current.y;

      // Camera pulls back slightly (e.g. +800)
      const targetCamZ = camPos.z + 800;

      // Calculate distance to make card fill ~70% of vertical FOV
      // This ensures clarity regardless of screen size or FOV
      const vFOV = (cameraRef.current.fov * Math.PI) / 180;
      const finalScale = 3.0;
      const cardHeight = (config.cardHeight || 180) * finalScale;
      // distance = height / (2 * tan(fov/2))
      // We want cardHeight to be 70% of visible height
      const visibleHeight = cardHeight / 0.3;
      const distanceToCam = visibleHeight / (2 * Math.tan(vFOV / 2));

      const targetCardZ = targetCamZ - distanceToCam;

      new TWEEN.Tween(card.position)
        .to({ x: 0, y: centerY, z: targetCardZ }, 1000)
        .easing(TWEEN.Easing.Exponential.Out)
        .onComplete(() => {
          // Delay showing result modal by 0.5s
          setTimeout(() => {
            setCurrentWinner(winner);
            setState("RESULT");
          }, 500);
        })
        .start();

      new TWEEN.Tween(card.scale)
        .to({ x: finalScale, y: finalScale, z: finalScale }, 1000)
        .easing(TWEEN.Easing.Back.Out)
        .start();

      // Camera Move: Pull back
      new TWEEN.Tween(cameraRef.current.position)
        .to({ x: 0, y: centerY, z: targetCamZ }, 1500)
        .easing(TWEEN.Easing.Exponential.Out)
        .onUpdate(() => {
          cameraRef.current?.lookAt(0, centerY, 0);
        })
        .start();
    }
  };

  const stopLottery = () => {
    if (state === "RESULT" || state === "STOPPING") return;
    setState("STOPPING");
    stateRef.current = "STOPPING"; // Force update ref immediately
  };

  const resetView = (callback?: () => void) => {
    if (!cameraRef.current || !sceneRef.current) return;

    const targetPos = initialCameraPosRef.current || { x: 0, y: 200, z: 2500 };

    // Reset cards
    if (cardsRef.current) {
      cardsRef.current.children.forEach((card) => {
        const { x, y, z } = card.userData.originalPos;
        new TWEEN.Tween(card.position).to({ x, y, z }, 1000).start();
        new TWEEN.Tween(card.rotation).to({ x: 0, y: 0, z: 0 }, 1000).start();
        new TWEEN.Tween(card.scale).to({ x: 1, y: 1, z: 1 }, 1000).start();

        if (card instanceof THREE.Mesh) {
          const mat = card.material as THREE.MeshBasicMaterial;
          new TWEEN.Tween(mat).to({ opacity: 1.0 }, 1000).start();
          new TWEEN.Tween(mat.color).to({ r: 1, g: 1, b: 1 }, 1000).start();
        }
      });
    }

    new TWEEN.Tween(cameraRef.current.position)
      .to({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, 1500)
      .easing(TWEEN.Easing.Cubic.Out)
      .onUpdate(() => {
        cameraRef.current?.lookAt(0, targetPos.y, 0);
      })
      .onComplete(() => {
        setState("IDLE");
        setCurrentWinner(null);
        if (callback) callback();
      })
      .start();
  };

  return {
    startLottery,
    stopLottery,
    resetView
  };
};
