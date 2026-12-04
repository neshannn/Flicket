import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, OrbitControls, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import {
  formatDateLabel,
  formatPrice,
  formatTimeLabel,
} from "../../utils/showtime";
import {
  buildSeatLayout,
  CENTRAL_AISLE,
  fallbackFocusSeat,
  findSeatByLabel,
  ROW_RISE,
  ROW_SPACING,
  SCREEN_Z,
} from "./auditoriumLayout";

const SEAT_STYLES = {
  available: {
    color: "#16a34a",
    emissive: "#16a34a",
    intensity: 0.28,
    rim: null,
  },
  selected: {
    color: "#0070d1",
    emissive: "#0070d1",
    intensity: 1.15,
    rim: "#53b1ff",
  },
  locked: {
    color: "#f5a623",
    emissive: "#f5a623",
    intensity: 0.85,
    rim: "#f5a623",
  },
  booked: {
    color: "#991b1b",
    emissive: "#c81b3a",
    intensity: 0.08,
    rim: null,
  },
  conflict: {
    color: "#f5a623",
    emissive: "#f5a623",
    intensity: 0.9,
    rim: "#f5a623",
  },
};

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawCoverImage(ctx, image, x, y, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  );
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text ?? "").split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });

  if (line) lines.push(line);
  return lines;
}

function drawScreenTexture(canvas, info, image) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;

  ctx.clearRect(0, 0, width, height);

  const background = ctx.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#04060b");
  background.addColorStop(0.55, "#0a1224");
  background.addColorStop(1, "#04060b");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width * 0.62,
    height * 0.4,
    10,
    width * 0.62,
    height * 0.4,
    width * 0.55
  );
  glow.addColorStop(0, "rgba(0,112,209,0.22)");
  glow.addColorStop(1, "rgba(0,112,209,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const pad = 52;
  const posterWidth = 296;
  const posterHeight = height - pad * 2;
  const posterX = pad;
  const posterY = pad;

  ctx.save();
  roundedRect(ctx, posterX, posterY, posterWidth, posterHeight, 18);
  ctx.clip();

  if (image) {
    drawCoverImage(ctx, image, posterX, posterY, posterWidth, posterHeight);
  } else {
    const placeholder = ctx.createLinearGradient(
      posterX,
      posterY,
      posterX + posterWidth,
      posterY + posterHeight
    );
    placeholder.addColorStop(0, "#0070d1");
    placeholder.addColorStop(1, "#d53b00");
    ctx.fillStyle = placeholder;
    ctx.fillRect(posterX, posterY, posterWidth, posterHeight);

    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "600 148px Sora, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      String(info.title ?? "F").charAt(0).toUpperCase(),
      posterX + posterWidth / 2,
      posterY + posterHeight / 2
    );
    ctx.textAlign = "left";
  }

  ctx.restore();

  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  roundedRect(ctx, posterX, posterY, posterWidth, posterHeight, 18);
  ctx.stroke();

  const contentX = posterX + posterWidth + 54;
  const contentWidth = width - contentX - pad;

  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "600 18px Inter, sans-serif";
  ctx.fillText("NOW SHOWING", contentX, pad + 2);

  const badge = info.format || "2D";
  ctx.font = "600 20px Inter, sans-serif";
  const badgeWidth = ctx.measureText(badge).width + 36;
  ctx.fillStyle = "#0070d1";
  roundedRect(ctx, contentX, pad + 34, badgeWidth, 38, 19);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(badge, contentX + 18, pad + 43);

  ctx.fillStyle = "#ffffff";
  ctx.font = "600 58px Sora, sans-serif";
  const titleLines = wrapText(ctx, info.title || "Untitled", contentWidth).slice(
    0,
    3
  );
  let titleY = pad + 96;

  titleLines.forEach((line) => {
    ctx.fillText(line, contentX, titleY);
    titleY += 64;
  });

  ctx.fillStyle = "rgba(255,255,255,0.74)";
  ctx.font = "500 22px Inter, sans-serif";
  const meta = [info.date, info.time].filter(Boolean).join("  ·  ");
  ctx.fillText(meta, contentX, Math.min(titleY + 6, height - 118));

  ctx.fillStyle = "rgba(255,255,255,0.46)";
  ctx.font = "500 18px Inter, sans-serif";
  ctx.fillText(
    info.screenName || "Main Auditorium",
    contentX,
    Math.min(titleY + 44, height - 78)
  );

  ctx.fillStyle = "#0070d1";
  ctx.fillRect(contentX, height - pad - 6, Math.min(180, contentWidth), 4);
}

function useScreenTexture(show) {
  const gl = useThree((state) => state.gl);
  const canvas = useMemo(() => {
    const element = document.createElement("canvas");
    element.width = 1536;
    element.height = 512;
    return element;
  }, []);

  const texture = useMemo(() => {
    const next = new THREE.CanvasTexture(canvas);
    next.colorSpace = THREE.SRGBColorSpace;
    next.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return next;
  }, [canvas, gl]);

  const imageRef = useRef(null);
  const textureRef = useRef(texture);

  useEffect(() => {
    textureRef.current = texture;
  }, [texture]);

  const title = show?.title ?? "";
  const format = show?.format ?? show?.screen_format ?? "2D";
  const startTime = show?.start_time ?? "";
  const showDate = show?.show_date ?? "";
  const screenName = show?.screen_name ?? "";
  const posterUrl = show?.poster_url ?? "";

  useEffect(() => {
    let cancelled = false;

    const draw = () => {
      if (cancelled) return;
      drawScreenTexture(
        canvas,
        {
          title,
          format,
          date: formatDateLabel(showDate),
          time: formatTimeLabel(startTime),
          screenName,
        },
        imageRef.current
      );
      textureRef.current.needsUpdate = true;
    };

    draw();

    if (posterUrl) {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        if (cancelled) return;
        imageRef.current = image;
        draw();
      };
      image.onerror = () => {};
      image.src = posterUrl;
    }

    document.fonts?.ready.then(draw).catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [canvas, format, posterUrl, screenName, showDate, startTime, texture, title]);

  useEffect(() => () => texture.dispose(), [texture]);

  return texture;
}

function CurvedScreen({ show }) {
  const texture = useScreenTexture(show);

  const geometry = useMemo(() => {
    const plane = new THREE.PlaneGeometry(17, 5.67, 72, 12);
    const positions = plane.attributes.position;
    const radius = 24;
    const arc = 0.85;

    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      const theta = (x / 20) * arc;
      positions.setX(index, radius * Math.sin(theta));
      positions.setZ(index, radius * (1 - Math.cos(theta)));
    }

    plane.computeVertexNormals();
    return plane;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group position={[0, 3.35, SCREEN_Z]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.85}
          roughness={0.35}
          metalness={0.05}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 0, -0.32]}>
        <boxGeometry args={[18.2, 6.47, 0.3]} />
        <meshStandardMaterial color="#050505" roughness={0.95} />
      </mesh>

      <mesh position={[0, 0, 1.7]}>
        <planeGeometry args={[22, 10.67]} />
        <meshBasicMaterial
          color="#2f6fed"
          transparent
          opacity={0.055}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <pointLight
        position={[0, 0, 2.2]}
        intensity={38}
        distance={22}
        decay={2}
        color="#8ab4ff"
      />
    </group>
  );
}

function LockIndicator() {
  return (
    <group position={[0, 0.96, 0.18]}>
      <mesh>
        <boxGeometry args={[0.13, 0.1, 0.05]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.065, 0]}>
        <torusGeometry args={[0.045, 0.012, 6, 12, Math.PI]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>
    </group>
  );
}

function SeatTooltip({ seat, price }) {
  const label = `Row ${seat.row} • Seat ${seat.number} • ${formatPrice(price)}`;
  const width = Math.min(5.4, Math.max(2.1, label.length * 0.092));

  return (
    <Billboard position={[0, 1.08, 0]}>
      <RoundedBox args={[width, 0.34, 0.03]} radius={0.17} smoothness={4}>
        <meshBasicMaterial
          color="#08090c"
          transparent
          opacity={0.88}
          depthWrite={false}
        />
      </RoundedBox>
      <Text
        position={[0, 0, 0.025]}
        fontSize={0.14}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.004}
        outlineColor="#000000"
      >
        {label}
      </Text>
    </Billboard>
  );
}

function Seat3D({ seat, state, price, onSelect }) {
  const groupRef = useRef(null);
  const downRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const style = SEAT_STYLES[state] ?? SEAT_STYLES.available;
  const interactive = state === "available" || state === "selected";

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: style.color,
        emissive: style.emissive,
        emissiveIntensity: style.intensity,
        roughness: 0.52,
        metalness: 0.08,
      }),
    [style.color, style.emissive, style.intensity]
  );
  const materialRef = useRef(material);

  useEffect(() => {
    materialRef.current = material;
  }, [material]);

  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => {
    document.body.style.cursor = "";
  }, []);

  useFrame(({ clock }, delta) => {
    if (groupRef.current) {
      const baseY = seat.position[1];
      const targetY = baseY + (hovered && interactive ? 0.07 : 0);
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetY,
        10,
        delta
      );
    }

    if (state === "conflict") {
      materialRef.current.emissiveIntensity =
        0.85 + Math.sin(clock.elapsedTime * 10) * 0.65 + 0.35;
    } else {
      materialRef.current.emissiveIntensity = style.intensity;
    }
  });

  const handlePointerDown = (event) => {
    downRef.current = {
      x: event.nativeEvent?.clientX ?? 0,
      y: event.nativeEvent?.clientY ?? 0,
    };
  };

  const handlePointerOver = (event) => {
    event.stopPropagation();
    if (interactive) {
      setHovered(true);
      document.body.style.cursor = "pointer";
    } else {
      document.body.style.cursor = "not-allowed";
    }
  };

  const handlePointerOut = (event) => {
    event.stopPropagation();
    setHovered(false);
    document.body.style.cursor = "";
  };

  const handleClick = (event) => {
    event.stopPropagation();

    const start = downRef.current;
    if (start) {
      const dx = (event.nativeEvent?.clientX ?? 0) - start.x;
      const dy = (event.nativeEvent?.clientY ?? 0) - start.y;
      if (Math.hypot(dx, dy) > 6) return;
    }

    if (interactive) onSelect?.(seat);
  };

  return (
    <group ref={groupRef} position={seat.position}>
      <mesh material={material} position={[0, 0.26, 0]}>
        <boxGeometry args={[0.46, 0.16, 0.44]} />
      </mesh>
      <mesh material={material} position={[0, 0.55, 0.2]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.46, 0.52, 0.12]} />
      </mesh>
      <mesh material={material} position={[-0.27, 0.37, 0.02]}>
        <boxGeometry args={[0.08, 0.2, 0.44]} />
      </mesh>
      <mesh material={material} position={[0.27, 0.37, 0.02]}>
        <boxGeometry args={[0.08, 0.2, 0.44]} />
      </mesh>
      <mesh material={material} position={[0, 0.68, 0.2]}>
        <boxGeometry args={[0.36, 0.12, 0.1]} />
      </mesh>
      <mesh material={material} position={[0, 0.12, 0]}>
        <boxGeometry args={[0.34, 0.12, 0.34]} />
      </mesh>

      {style.rim ? (
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[0.56, 0.035, 0.54]} />
          <meshBasicMaterial
            color={style.rim}
            transparent
            opacity={0.38}
            toneMapped={false}
          />
        </mesh>
      ) : null}

      {state === "locked" || state === "conflict" ? <LockIndicator /> : null}

      {hovered && interactive ? (
        <SeatTooltip seat={seat} price={price} />
      ) : null}

      <mesh
        position={[0, 0.46, 0]}
        onPointerDown={handlePointerDown}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <boxGeometry args={[0.62, 0.98, 0.6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function AuditoriumStructure({ layout }) {
  const {
    totalWidth,
    depth,
    centerZ,
    backZ,
    rows,
    aisleCenter,
  } = layout;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, centerZ]}>
        <planeGeometry args={[totalWidth + 10, depth + 13]} />
        <meshStandardMaterial color="#050607" roughness={0.9} metalness={0.12} />
      </mesh>

      <mesh position={[-(totalWidth / 2 + 3.4), 3, centerZ]}>
        <boxGeometry args={[0.25, 6.4, depth + 8]} />
        <meshStandardMaterial color="#0a0b0e" roughness={0.95} />
      </mesh>
      <mesh position={[totalWidth / 2 + 3.4, 3, centerZ]}>
        <boxGeometry args={[0.25, 6.4, depth + 8]} />
        <meshStandardMaterial color="#0a0b0e" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3, backZ + 3.7]}>
        <boxGeometry args={[totalWidth + 7.2, 6.4, 0.25]} />
        <meshStandardMaterial color="#08090c" roughness={0.95} />
      </mesh>

      {rows.map((row) => (
        <group key={row.row}>
          <mesh position={[0, row.y - ROW_RISE / 2, row.z]}>
            <boxGeometry
              args={[totalWidth + 2.6, ROW_RISE, ROW_SPACING * 0.92]}
            />
            <meshStandardMaterial
              color="#101114"
              roughness={0.86}
              metalness={0.16}
            />
          </mesh>

          <mesh position={[0, row.y + 0.016, row.z - ROW_SPACING * 0.46]}>
            <boxGeometry args={[totalWidth + 2.2, 0.025, 0.035]} />
            <meshBasicMaterial color="#f5a623" toneMapped={false} />
          </mesh>
        </group>
      ))}

      <mesh position={[-(totalWidth / 2 + 0.62), 0.02, centerZ]}>
        <boxGeometry args={[0.05, 0.03, depth + 1.6]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>
      <mesh position={[totalWidth / 2 + 0.62, 0.02, centerZ]}>
        <boxGeometry args={[0.05, 0.03, depth + 1.6]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>

      <mesh position={[aisleCenter - CENTRAL_AISLE / 2 + 0.05, 0.02, centerZ]}>
        <boxGeometry args={[0.035, 0.03, depth]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>
      <mesh position={[aisleCenter + CENTRAL_AISLE / 2 - 0.05, 0.02, centerZ]}>
        <boxGeometry args={[0.035, 0.03, depth]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>

      <mesh position={[-(totalWidth / 2 + 3.15), 2.2, centerZ]}>
        <boxGeometry args={[0.06, 0.06, depth + 5]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>
      <mesh position={[totalWidth / 2 + 3.15, 2.2, centerZ]}>
        <boxGeometry args={[0.06, 0.06, depth + 5]} />
        <meshBasicMaterial color="#f5a623" toneMapped={false} />
      </mesh>
    </group>
  );
}

function RowLabels({ layout }) {
  return (
    <>
      {layout.rows.map((row) => (
        <group key={row.row}>
          <Text
            position={[-layout.totalWidth / 2 - 0.9, row.y + 0.18, row.z]}
            fontSize={0.24}
            color="#7d828a"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.22}
          >
            {row.row}
          </Text>
          <Text
            position={[layout.totalWidth / 2 + 0.9, row.y + 0.18, row.z]}
            fontSize={0.24}
            color="#7d828a"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.22}
          >
            {row.row}
          </Text>
        </group>
      ))}
    </>
  );
}

function getDesiredView(mode, focusSeat, layout) {
  const { centerZ, backZ, depth } = layout;

  if (mode === "pov" && focusSeat) {
    const [x, y, z] = focusSeat.position;
    return {
      position: new THREE.Vector3(x, y + 1.06, z + 0.12),
      target: new THREE.Vector3(x, y + 1.0, z - 2.2),
    };
  }

  if (mode === "top") {
    return {
      position: new THREE.Vector3(0, Math.max(24, depth * 2.2), centerZ + 0.8),
      target: new THREE.Vector3(0, 0, centerZ),
    };
  }

  return {
    position: new THREE.Vector3(
      0,
      Math.max(10, depth * 1.15),
      backZ + Math.max(9, depth * 0.9)
    ),
    target: new THREE.Vector3(0, 2.2, centerZ - 1.5),
  };
}

function CameraRig({ mode, focusSeat, layout }) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const desiredRef = useRef(getDesiredView("overview", null, layout));
  const animatingRef = useRef(true);

  const layoutRef = useRef(layout);
  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  useEffect(() => {
    const focus =
      mode === "pov"
        ? findSeatByLabel(layoutRef.current, focusSeat) ??
          fallbackFocusSeat(layoutRef.current)
        : null;

    desiredRef.current = getDesiredView(mode, focus, layoutRef.current);
    animatingRef.current = true;

    if (controlsRef.current) {
      controlsRef.current.enabled = false;
    }
  }, [focusSeat, mode]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (animatingRef.current) {
      const desired = desiredRef.current;
      const alpha = 1 - Math.exp(-6 * delta);

      camera.position.lerp(desired.position, alpha);
      controls.target.lerp(desired.target, alpha);
      controls.update();

      if (
        camera.position.distanceTo(desired.position) < 0.02 &&
        controls.target.distanceTo(desired.target) < 0.02
      ) {
        camera.position.copy(desired.position);
        controls.target.copy(desired.target);
        controls.update();
        animatingRef.current = false;
        controls.enabled = true;
      }
    }
  });

  const isPov = mode === "pov";
  const isTop = mode === "top";

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      enablePan={!isPov}
      enableRotate={!isTop}
      enableZoom={!isPov}
      minDistance={isTop ? 10 : isPov ? 0.8 : 7}
      maxDistance={isTop ? 42 : isPov ? 8 : 40}
      minPolarAngle={isTop ? 0 : isPov ? Math.PI / 2 - 0.42 : 0.12}
      maxPolarAngle={isTop ? 0.08 : isPov ? Math.PI / 2 + 0.34 : 1.48}
      minAzimuthAngle={isPov ? -0.85 : -Infinity}
      maxAzimuthAngle={isPov ? 0.85 : Infinity}
    />
  );
}

function AuditoriumScene({
  show,
  seats,
  selected,
  currentUserId,
  conflictSeats,
  mode,
  focusSeat,
  onSelectSeat,
}) {
  const layout = useMemo(
    () => buildSeatLayout(seats, show),
    [seats, show]
  );

  const focus = useMemo(() => {
    if (!focusSeat) return null;
    return findSeatByLabel(layout, focusSeat) ?? fallbackFocusSeat(layout);
  }, [focusSeat, layout]);

  const resolvedSeats = useMemo(() => {
    return layout.seats.map((seat) => {
      let state = "available";

      if (conflictSeats.includes(seat.seat_label)) {
        state = "conflict";
      } else if (selected.includes(seat.seat_label)) {
        state = "selected";
      } else if (seat.status === "booked") {
        state = "booked";
      } else if (seat.status === "locked") {
        state =
          Number(seat.locked_by) === Number(currentUserId)
            ? "available"
            : "locked";
      }

      return { seat, state };
    });
  }, [conflictSeats, currentUserId, layout.seats, selected]);

  const price = Number(show?.ticket_price) || 0;

  return (
    <>
      <color attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#000000", 30, 80]} />

      <ambientLight intensity={0.32} color="#9fb4d1" />
      <hemisphereLight
        args={["#4c7dbf", "#050505", 0.42]}
        position={[0, 12, 0]}
      />
      <pointLight
        position={[0, 7, 8]}
        intensity={18}
        distance={28}
        decay={2}
        color="#f5a623"
      />
      <pointLight
        position={[-9, 5, 2]}
        intensity={12}
        distance={22}
        decay={2}
        color="#f5a623"
      />
      <pointLight
        position={[9, 5, 2]}
        intensity={12}
        distance={22}
        decay={2}
        color="#f5a623"
      />

      <CurvedScreen show={show} />
      <AuditoriumStructure layout={layout} />
      <RowLabels layout={layout} />

      {resolvedSeats.map(({ seat, state }) => (
        <Seat3D
          key={seat.id ?? seat.seat_label}
          seat={seat}
          state={state}
          price={price}
          onSelect={onSelectSeat}
        />
      ))}

      <CameraRig mode={mode} focusSeat={focus?.seat_label} layout={layout} />
    </>
  );
}

export default function Auditorium3D(props) {
  return (
    <Canvas
      camera={{ position: [0, 14, 22], fov: 45, near: 0.1, far: 200 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      className="!absolute !inset-0"
    >
      <AuditoriumScene {...props} />
    </Canvas>
  );
}
