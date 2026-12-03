import { useCallback, useEffect, useRef, useState } from 'react'
import './IntroSplash.css'

const INTRO_HOLD_MS = 2850
const INTRO_EXIT_MS = 650

// Exact silhouette contours and sampled neon palette from /twinsled-logo.png (512x445)
const LOGO_ASPECT = 445 / 512
const LOGO_SCALE = 2.12

const TUBE_A_POINTS = [
  [0.326, 0.436],
  [0.068, 0.948],
  [0.364, 0.948],
  [0.322, 0.86],
  [0.203, 0.858],
  [0.324, 0.618],
  [0.494, 0.948],
  [0.586, 0.948],
]

const TUBE_A_COLORS = [
  [0.22, 0.96, 0.82],
  [0.0, 0.91, 1.0],
  [0.0, 0.9, 1.0],
  [0.05, 0.92, 1.0],
  [0.02, 0.9, 1.0],
  [0.14, 0.95, 0.95],
  [0.26, 0.72, 1.0],
  [0.46, 0.56, 0.98],
]

const TUBE_B_POINTS = [
  [0.523, 0.036],
  [0.377, 0.326],
  [0.692, 0.948],
  [0.976, 0.948],
  [0.768, 0.523],
  [0.642, 0.524],
  [0.691, 0.626],
  [0.73, 0.631],
  [0.84, 0.856],
  [0.737, 0.858],
  [0.468, 0.322],
  [0.523, 0.218],
  [0.582, 0.329],
  [0.67, 0.327],
]

const TUBE_B_COLORS = [
  [1.0, 0.96, 0.34],
  [0.38, 0.98, 0.62],
  [0.82, 0.28, 0.95],
  [1.0, 0.24, 0.68],
  [1.0, 0.36, 0.58],
  [0.96, 0.48, 0.58],
  [0.98, 0.3, 0.66],
  [1.0, 0.26, 0.7],
  [1.0, 0.24, 0.78],
  [0.9, 0.24, 0.88],
  [0.66, 0.96, 0.44],
  [0.86, 0.96, 0.36],
  [0.86, 0.94, 0.36],
  [0.98, 0.93, 0.36],
]

const RINGS = [
  { cx: 0.129, cy: 0.557, r: 0.0195, color: [0.04, 0.94, 1.0] },
  { cx: 0.047, cy: 0.692, r: 0.0195, color: [0.0, 0.9, 1.0] },
]

function toWorldXY(nx, ny) {
  return [
    (nx - 0.51) * LOGO_SCALE,
    (0.5 - ny) * (LOGO_SCALE * LOGO_ASPECT),
  ]
}

function normalize3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function multiplyMat4(a, b) {
  const out = new Float32Array(16)
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3]
    }
  }
  return out
}

function perspectiveMat4(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad / 2)
  const nf = 1 / (near - far)
  const out = new Float32Array(16)
  out[0] = f / aspect
  out[5] = f
  out[10] = (far + near) * nf
  out[11] = -1
  out[14] = 2 * far * near * nf
  return out
}

function modelMat4(tx, ty, tz, rx, ry, rz, scale) {
  const cx = Math.cos(rx)
  const sx = Math.sin(rx)
  const cy = Math.cos(ry)
  const sy = Math.sin(ry)
  const cz = Math.cos(rz)
  const sz = Math.sin(rz)

  const rotX = new Float32Array([
    1, 0, 0, 0,
    0, cx, sx, 0,
    0, -sx, cx, 0,
    0, 0, 0, 1,
  ])
  const rotY = new Float32Array([
    cy, 0, -sy, 0,
    0, 1, 0, 0,
    sy, 0, cy, 0,
    0, 0, 0, 1,
  ])
  const rotZ = new Float32Array([
    cz, sz, 0, 0,
    -sz, cz, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ])
  const sc = new Float32Array([
    scale, 0, 0, 0,
    0, scale, 0, 0,
    0, 0, scale, 0,
    0, 0, 0, 1,
  ])
  const tr = new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    tx, ty, tz, 1,
  ])

  return multiplyMat4(tr, multiplyMat4(rotY, multiplyMat4(rotX, multiplyMat4(rotZ, sc))))
}

function createMeshBuilder() {
  const data = []
  return {
    pushVertex(px, py, pz, nx, ny, nz, r, g, b, arcU, phase) {
      data.push(px, py, pz, nx, ny, nz, r, g, b, arcU, phase)
    },
    toFloat32() {
      return new Float32Array(data)
    },
    vertexCount() {
      return data.length / 11
    },
  }
}

function addCylinderSegment(builder, p0, p1, c0, c1, u0, u1, radius, radialSegs, lengthSubdivs, phase) {
  const dx = p1[0] - p0[0]
  const dy = p1[1] - p0[1]
  const dz = p1[2] - p0[2]
  const segLen = Math.hypot(dx, dy, dz)
  if (segLen < 1e-5) return

  const dir = [dx / segLen, dy / segLen, dz / segLen]
  const ref = Math.abs(dir[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]
  const sideA = normalize3(cross3(dir, ref))
  const sideB = normalize3(cross3(dir, sideA))

  const ringPoint = (t, angle) => {
    const ca = Math.cos(angle)
    const sa = Math.sin(angle)
    const nx = sideA[0] * ca + sideB[0] * sa
    const ny = sideA[1] * ca + sideB[1] * sa
    const nz = sideA[2] * ca + sideB[2] * sa
    return {
      px: p0[0] + dx * t + nx * radius,
      py: p0[1] + dy * t + ny * radius,
      pz: p0[2] + dz * t + nz * radius,
      nx,
      ny,
      nz,
      r: c0[0] + (c1[0] - c0[0]) * t,
      g: c0[1] + (c1[1] - c0[1]) * t,
      b: c0[2] + (c1[2] - c0[2]) * t,
      u: u0 + (u1 - u0) * t,
    }
  }

  for (let s = 0; s < lengthSubdivs; s++) {
    const t0 = s / lengthSubdivs
    const t1 = (s + 1) / lengthSubdivs
    for (let i = 0; i < radialSegs; i++) {
      const a0 = (i / radialSegs) * Math.PI * 2
      const a1 = ((i + 1) / radialSegs) * Math.PI * 2
      const v00 = ringPoint(t0, a0)
      const v10 = ringPoint(t1, a0)
      const v11 = ringPoint(t1, a1)
      const v01 = ringPoint(t0, a1)

      builder.pushVertex(v00.px, v00.py, v00.pz, v00.nx, v00.ny, v00.nz, v00.r, v00.g, v00.b, v00.u, phase)
      builder.pushVertex(v10.px, v10.py, v10.pz, v10.nx, v10.ny, v10.nz, v10.r, v10.g, v10.b, v10.u, phase)
      builder.pushVertex(v11.px, v11.py, v11.pz, v11.nx, v11.ny, v11.nz, v11.r, v11.g, v11.b, v11.u, phase)

      builder.pushVertex(v00.px, v00.py, v00.pz, v00.nx, v00.ny, v00.nz, v00.r, v00.g, v00.b, v00.u, phase)
      builder.pushVertex(v11.px, v11.py, v11.pz, v11.nx, v11.ny, v11.nz, v11.r, v11.g, v11.b, v11.u, phase)
      builder.pushVertex(v01.px, v01.py, v01.pz, v01.nx, v01.ny, v01.nz, v01.r, v01.g, v01.b, v01.u, phase)
    }
  }
}

function addSphereJoint(builder, center, color, u, radius, stacks, slices, phase) {
  for (let i = 0; i < stacks; i++) {
    const phi0 = (i / stacks) * Math.PI
    const phi1 = ((i + 1) / stacks) * Math.PI
    for (let j = 0; j < slices; j++) {
      const th0 = (j / slices) * Math.PI * 2
      const th1 = ((j + 1) / slices) * Math.PI * 2

      const pt = (phi, th) => {
        const sp = Math.sin(phi)
        const nx = sp * Math.cos(th)
        const ny = Math.cos(phi)
        const nz = sp * Math.sin(th)
        return [
          center[0] + nx * radius,
          center[1] + ny * radius,
          center[2] + nz * radius,
          nx,
          ny,
          nz,
        ]
      }

      const v00 = pt(phi0, th0)
      const v10 = pt(phi1, th0)
      const v11 = pt(phi1, th1)
      const v01 = pt(phi0, th1)

      builder.pushVertex(v00[0], v00[1], v00[2], v00[3], v00[4], v00[5], color[0], color[1], color[2], u, phase)
      builder.pushVertex(v10[0], v10[1], v10[2], v10[3], v10[4], v10[5], color[0], color[1], color[2], u, phase)
      builder.pushVertex(v11[0], v11[1], v11[2], v11[3], v11[4], v11[5], color[0], color[1], color[2], u, phase)

      builder.pushVertex(v00[0], v00[1], v00[2], v00[3], v00[4], v00[5], color[0], color[1], color[2], u, phase)
      builder.pushVertex(v11[0], v11[1], v11[2], v11[3], v11[4], v11[5], color[0], color[1], color[2], u, phase)
      builder.pushVertex(v01[0], v01[1], v01[2], v01[3], v01[4], v01[5], color[0], color[1], color[2], u, phase)
    }
  }
}

function addClosedTubeLoop(builder, points2D, colors, zOffset, radius, radialSegs, phase) {
  const pts3D = points2D.map(([nx, ny]) => {
    const [wx, wy] = toWorldXY(nx, ny)
    return [wx, wy, zOffset]
  })

  const segLengths = pts3D.map((p, i) => {
    const q = pts3D[(i + 1) % pts3D.length]
    return Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])
  })
  const totalLen = segLengths.reduce((sum, l) => sum + l, 0) || 1

  let accum = 0
  for (let i = 0; i < pts3D.length; i++) {
    const next = (i + 1) % pts3D.length
    const u0 = accum / totalLen
    accum += segLengths[i]
    const u1 = accum / totalLen
    const subdivs = Math.max(2, Math.round(segLengths[i] * 14))
    addCylinderSegment(
      builder,
      pts3D[i],
      pts3D[next],
      colors[i],
      colors[next],
      u0,
      u1,
      radius,
      radialSegs,
      subdivs,
      phase,
    )
    addSphereJoint(builder, pts3D[i], colors[i], u0, radius, 6, radialSegs, phase)
  }
}

function addTorusRing(builder, cxNorm, cyNorm, rNorm, color, zOffset, tubeRadius, majorSegs, minorSegs, phase) {
  const [cx, cy] = toWorldXY(cxNorm, cyNorm)
  const majorR = rNorm * LOGO_SCALE

  const pt = (uIdx, vIdx) => {
    const u = (uIdx / majorSegs) * Math.PI * 2
    const v = (vIdx / minorSegs) * Math.PI * 2
    const cu = Math.cos(u)
    const su = Math.sin(u)
    const cv = Math.cos(v)
    const sv = Math.sin(v)
    const nx = cu * cv
    const ny = su * cv
    const nz = sv
    return {
      px: cx + (majorR + tubeRadius * cv) * cu,
      py: cy + (majorR + tubeRadius * cv) * su,
      pz: zOffset + tubeRadius * sv,
      nx,
      ny,
      nz,
      arcU: uIdx / majorSegs,
    }
  }

  for (let i = 0; i < majorSegs; i++) {
    for (let j = 0; j < minorSegs; j++) {
      const v00 = pt(i, j)
      const v10 = pt(i + 1, j)
      const v11 = pt(i + 1, j + 1)
      const v01 = pt(i, j + 1)

      builder.pushVertex(v00.px, v00.py, v00.pz, v00.nx, v00.ny, v00.nz, color[0], color[1], color[2], v00.arcU, phase)
      builder.pushVertex(v10.px, v10.py, v10.pz, v10.nx, v10.ny, v10.nz, color[0], color[1], color[2], v10.arcU, phase)
      builder.pushVertex(v11.px, v11.py, v11.pz, v11.nx, v11.ny, v11.nz, color[0], color[1], color[2], v11.arcU, phase)

      builder.pushVertex(v00.px, v00.py, v00.pz, v00.nx, v00.ny, v00.nz, color[0], color[1], color[2], v00.arcU, phase)
      builder.pushVertex(v11.px, v11.py, v11.pz, v11.nx, v11.ny, v11.nz, color[0], color[1], color[2], v11.arcU, phase)
      builder.pushVertex(v01.px, v01.py, v01.pz, v01.nx, v01.ny, v01.nz, color[0], color[1], color[2], v01.arcU, phase)
    }
  }
}

function addExtrudedBackingLoop(builder, points2D, colors, zFront, zBack, halfWidth, phase) {
  const pts2D = points2D.map(([nx, ny]) => toWorldXY(nx, ny))
  const segLengths = pts2D.map((p, i) => {
    const q = pts2D[(i + 1) % pts2D.length]
    return Math.hypot(q[0] - p[0], q[1] - p[1])
  })
  const totalLen = segLengths.reduce((sum, l) => sum + l, 0) || 1

  const pushQuad = (a, b, c, d, n, col0, col1, u0, u1) => {
    builder.pushVertex(a[0], a[1], a[2], n[0], n[1], n[2], col0[0], col0[1], col0[2], u0, phase)
    builder.pushVertex(b[0], b[1], b[2], n[0], n[1], n[2], col1[0], col1[1], col1[2], u1, phase)
    builder.pushVertex(c[0], c[1], c[2], n[0], n[1], n[2], col1[0], col1[1], col1[2], u1, phase)

    builder.pushVertex(a[0], a[1], a[2], n[0], n[1], n[2], col0[0], col0[1], col0[2], u0, phase)
    builder.pushVertex(c[0], c[1], c[2], n[0], n[1], n[2], col1[0], col1[1], col1[2], u1, phase)
    builder.pushVertex(d[0], d[1], d[2], n[0], n[1], n[2], col0[0], col0[1], col0[2], u0, phase)
  }

  let accum = 0
  for (let i = 0; i < pts2D.length; i++) {
    const next = (i + 1) % pts2D.length
    const p0 = pts2D[i]
    const p1 = pts2D[next]
    const len = segLengths[i]
    if (len < 1e-5) continue

    const u0 = accum / totalLen
    accum += len
    const u1 = accum / totalLen

    const tx = (p1[0] - p0[0]) / len
    const ty = (p1[1] - p0[1]) / len
    const px = -ty * halfWidth
    const py = tx * halfWidth

    const fL0 = [p0[0] + px, p0[1] + py, zFront]
    const fL1 = [p1[0] + px, p1[1] + py, zFront]
    const fR0 = [p0[0] - px, p0[1] - py, zFront]
    const fR1 = [p1[0] - px, p1[1] - py, zFront]

    const bL0 = [p0[0] + px, p0[1] + py, zBack]
    const bL1 = [p1[0] + px, p1[1] + py, zBack]
    const bR0 = [p0[0] - px, p0[1] - py, zBack]
    const bR1 = [p1[0] - px, p1[1] - py, zBack]

    const nLeft = normalize3([px, py, 0])
    const nRight = [-nLeft[0], -nLeft[1], 0]

    // Left extruded wall
    pushQuad(fL0, fL1, bL1, bL0, nLeft, colors[i], colors[next], u0, u1)
    // Right extruded wall
    pushQuad(bR0, bR1, fR1, fR0, nRight, colors[i], colors[next], u0, u1)
    // Back cap
    pushQuad(bL0, bL1, bR1, bR0, [0, 0, -1], colors[i], colors[next], u0, u1)
    // Front cap behind tube
    pushQuad(fR0, fR1, fL1, fL0, [0, 0, 1], colors[i], colors[next], u0, u1)
  }
}

function buildLogoGeometries() {
  const backing = createMeshBuilder()
  addExtrudedBackingLoop(backing, TUBE_A_POINTS, TUBE_A_COLORS, -0.025, -0.155, 0.036, 0.0)
  addExtrudedBackingLoop(backing, TUBE_B_POINTS, TUBE_B_COLORS, -0.025, -0.155, 0.036, 0.37)

  const core = createMeshBuilder()
  addClosedTubeLoop(core, TUBE_A_POINTS, TUBE_A_COLORS, 0.02, 0.024, 12, 0.0)
  addClosedTubeLoop(core, TUBE_B_POINTS, TUBE_B_COLORS, 0.02, 0.024, 12, 0.37)
  // Rear mirror-edge neon accent tubes on the back of the 3D housing so full 360° spins glow from behind too
  addClosedTubeLoop(core, TUBE_A_POINTS, TUBE_A_COLORS, -0.168, 0.015, 8, 0.5)
  addClosedTubeLoop(core, TUBE_B_POINTS, TUBE_B_COLORS, -0.168, 0.015, 8, 0.87)
  RINGS.forEach((ring, idx) => {
    addTorusRing(core, ring.cx, ring.cy, ring.r, ring.color, 0.02, 0.014, 24, 10, 0.2 + idx * 0.4)
  })

  const halo = createMeshBuilder()
  addClosedTubeLoop(halo, TUBE_A_POINTS, TUBE_A_COLORS, 0.02, 0.072, 10, 0.0)
  addClosedTubeLoop(halo, TUBE_B_POINTS, TUBE_B_COLORS, 0.02, 0.072, 10, 0.37)
  addClosedTubeLoop(halo, TUBE_A_POINTS, TUBE_A_COLORS, -0.168, 0.048, 8, 0.5)
  addClosedTubeLoop(halo, TUBE_B_POINTS, TUBE_B_COLORS, -0.168, 0.048, 8, 0.87)
  RINGS.forEach((ring, idx) => {
    addTorusRing(halo, ring.cx, ring.cy, ring.r, ring.color, 0.02, 0.044, 20, 8, 0.2 + idx * 0.4)
  })

  // Ambient 3D floating light sparks
  const particleCount = 68
  const particles = new Float32Array(particleCount * 8)
  const palette = [
    [0.0, 0.9, 1.0],
    [0.45, 0.98, 0.65],
    [1.0, 0.92, 0.35],
    [0.72, 0.38, 1.0],
    [1.0, 0.24, 0.72],
  ]

  for (let i = 0; i < particleCount; i++) {
    const seed = (i + 1) * 1.6180339
    const angle = (seed * 12.9898) % (Math.PI * 2)
    const dist = 0.65 + ((i * 37) % 100) / 72
    const x = Math.cos(angle) * dist
    const y = Math.sin(angle) * dist * 0.82
    const z = (((i * 53) % 100) / 100 - 0.5) * 1.9
    const col = palette[i % palette.length]
    const size = 2.6 + ((i * 29) % 10) * 0.48
    const speed = 0.6 + ((i * 17) % 10) * 0.14

    const base = i * 8
    particles[base + 0] = x
    particles[base + 1] = y
    particles[base + 2] = z
    particles[base + 3] = col[0]
    particles[base + 4] = col[1]
    particles[base + 5] = col[2]
    particles[base + 6] = size
    particles[base + 7] = speed
  }

  return {
    backingData: backing.toFloat32(),
    backingCount: backing.vertexCount(),
    coreData: core.toFloat32(),
    coreCount: core.vertexCount(),
    haloData: halo.toFloat32(),
    haloCount: halo.vertexCount(),
    particleData: particles,
    particleCount,
  }
}

const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec3 aColor;
  attribute float aArcU;
  attribute float aPhase;

  uniform mat4 uProjection;
  uniform mat4 uModel;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vColor;
  varying float vArcU;
  varying float vPhase;

  void main() {
    vec4 worldPos = uModel * vec4(aPosition, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = mat3(uModel) * aNormal;
    vColor = aColor;
    vArcU = aArcU;
    vPhase = aPhase;
    gl_Position = uProjection * worldPos;
  }
`

const FRAGMENT_SHADER = `
  precision mediump float;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vColor;
  varying float vArcU;
  varying float vPhase;

  uniform float uTime;
  uniform float uReveal;
  uniform float uMode; // 0.0 = 3D acrylic backing, 1.0 = neon core tube, 2.0 = volumetric halo

  float neonFlowPulse(float u, float t, float phase) {
    float p1 = fract(u - t * 0.72 + phase);
    float head1 = smoothstep(0.0, 0.04, p1) * exp(-p1 * 7.5);

    float p2 = fract(u - t * 0.72 + phase + 0.5);
    float head2 = smoothstep(0.0, 0.04, p2) * exp(-p2 * 9.0);

    return clamp(head1 * 1.15 + head2 * 0.85, 0.0, 1.45);
  }

  void main() {
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(-vWorldPos);
    float ndotv = abs(dot(N, V));
    float flow = neonFlowPulse(vArcU, uTime, vPhase);
    float sweep = 0.5 + 0.5 * sin((vWorldPos.x * 2.6 - vWorldPos.y * 1.8) - uTime * 3.8);
    float ignite = smoothstep(0.0, 1.0, uReveal);

    if (uMode < 0.5) {
      // Dark smoked-acrylic / brushed metallic 3D extrusion body
      vec3 L1 = normalize(vec3(0.65, 0.75, 0.9));
      vec3 L2 = normalize(vec3(-0.7, -0.4, 0.6));
      float diff = max(dot(N, L1), 0.0) * 0.55 + max(dot(N, L2), 0.0) * 0.25;
      vec3 H = normalize(L1 + V);
      float spec = pow(max(dot(N, H), 0.0), 28.0);
      float fresnel = pow(1.0 - ndotv, 2.4);

      vec3 baseDark = vec3(0.035, 0.045, 0.072);
      vec3 edgeBounce = vColor * (0.28 + 0.58 * fresnel + 0.45 * flow) * ignite;
      vec3 col = baseDark + baseDark * diff * 2.2 + edgeBounce + vec3(0.75, 0.92, 1.0) * spec * 0.45;
      gl_FragColor = vec4(col, 0.96 * ignite);
      return;
    }

    if (uMode < 1.5) {
      // Glowing 3D neon glass tube with white-hot core + traveling neon energy pulse
      float coreHot = pow(ndotv, 1.75);
      float rimGlow = pow(1.0 - ndotv, 1.4);
      vec3 tubeColor = mix(vColor * 1.15, vec3(1.0, 0.995, 1.0), coreHot * 0.88);
      vec3 flowBoost = mix(vColor, vec3(1.0), 0.72) * flow * 1.05;
      vec3 shimmer = vColor * sweep * 0.22;
      vec3 finalCol = (tubeColor + flowBoost + shimmer + vColor * rimGlow * 0.35) * (0.45 + 0.55 * ignite);
      gl_FragColor = vec4(finalCol, ignite);
      return;
    }

    // Volumetric 3D additive bloom halo that brightens as neon flow races through
    float softRadial = pow(ndotv, 3.1);
    float alpha = softRadial * (0.19 + flow * 0.34 + sweep * 0.05) * ignite;
    vec3 glowCol = mix(vColor, vec3(1.0), flow * 0.32);
    gl_FragColor = vec4(glowCol * (1.1 + flow * 0.65), alpha);
  }
`

const PARTICLE_VERT = `
  attribute vec3 aPos;
  attribute vec3 aCol;
  attribute float aSize;
  attribute float aSpeed;

  uniform mat4 uProjection;
  uniform float uTime;
  uniform float uDpr;
  uniform float uReveal;

  varying vec3 vCol;
  varying float vAlpha;

  void main() {
    float angle = uTime * 0.28 * aSpeed;
    float c = cos(angle);
    float s = sin(angle);
    vec3 p = vec3(
      aPos.x * c - aPos.z * s,
      aPos.y + sin(uTime * aSpeed + aPos.x * 3.0) * 0.09,
      aPos.x * s + aPos.z * c - 3.6
    );
    vec4 clip = uProjection * vec4(p, 1.0);
    gl_Position = clip;
    gl_PointSize = clamp((aSize * uDpr * 2.8) / max(-p.z, 1.2), 1.5, 16.0);
    vCol = aCol;
    vAlpha = (0.35 + 0.4 * sin(uTime * 2.6 * aSpeed + aPos.y * 5.0)) * uReveal;
  }
`

const PARTICLE_FRAG = `
  precision mediump float;

  varying vec3 vCol;
  varying float vAlpha;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r = length(d);
    if (r > 0.5) discard;
    float glow = pow(1.0 - r * 2.0, 2.4);
    gl_FragColor = vec4(vCol * 1.2, glow * vAlpha * 0.72);
  }
`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc)
  if (!vs || !fs) return null
  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return program
}

// Canvas 2D 3D-projected fallback when WebGL is unavailable
function startCanvas2DFallback(canvas, pointerRef) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  let rafId = 0
  const start = performance.now()

  const project = (x, y, z, rx, ry, w, h, scale) => {
    const cy = Math.cos(ry)
    const sy = Math.sin(ry)
    const x1 = x * cy - z * sy
    const z1 = x * sy + z * cy

    const cx = Math.cos(rx)
    const sx = Math.sin(rx)
    const y2 = y * cx - z1 * sx
    const z2 = y * sx + z1 * cx

    const fov = 3.5
    const persp = fov / (fov + 3.4 - z2)
    const unit = Math.min(w, h) * 0.36 * scale
    return [w * 0.5 + x1 * unit * persp, h * 0.5 - y2 * unit * persp]
  }

  const drawLoop = (pts, strokeStyle, z, rx, ry, w, h, scale, lineWidth, blur) => {
    ctx.save()
    ctx.beginPath()
    pts.forEach(([nx, ny], i) => {
      const [wx, wy] = toWorldXY(nx, ny)
      const [sx, sy] = project(wx, wy, z, rx, ry, w, h, scale)
      if (i === 0) ctx.moveTo(sx, sy)
      else ctx.lineTo(sx, sy)
    })
    ctx.closePath()
    ctx.strokeStyle = strokeStyle
    ctx.lineWidth = lineWidth
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.shadowColor = strokeStyle
    ctx.shadowBlur = blur
    ctx.stroke()
    ctx.restore()
  }

  const frame = (now) => {
    const elapsed = (now - start) / 1000
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width * dpr))
    const h = Math.max(1, Math.round(rect.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }

    ctx.clearRect(0, 0, w, h)

    const spinP = Math.min(elapsed / 2.2, 1)
    const easedSpin = 1 - Math.pow(1 - spinP, 4)
    const ry = -Math.PI * 2 * (1 - easedSpin) + Math.sin(elapsed * 1.4) * 0.08 + pointerRef.current.x * 0.25
    const rx = 0.28 * (1 - easedSpin) + 0.05 + pointerRef.current.y * 0.18
    const scale = 0.72 + 0.28 * Math.min(1, 1 - Math.pow(1 - Math.min(elapsed / 0.85, 1), 3))

    const gradA = ctx.createLinearGradient(w * 0.2, h * 0.8, w * 0.6, h * 0.35)
    gradA.addColorStop(0, '#00e5ff')
    gradA.addColorStop(1, '#58b4ff')

    const gradB = ctx.createLinearGradient(w * 0.45, h * 0.15, w * 0.85, h * 0.85)
    gradB.addColorStop(0, '#fff248')
    gradB.addColorStop(0.45, '#5dff8f')
    gradB.addColorStop(1, '#ff2bd6')

    drawLoop(TUBE_A_POINTS, 'rgba(18, 28, 44, 0.9)', -0.11, rx, ry, w, h, scale, 7 * dpr, 0)
    drawLoop(TUBE_B_POINTS, 'rgba(18, 28, 44, 0.9)', -0.11, rx, ry, w, h, scale, 7 * dpr, 0)
    drawLoop(TUBE_A_POINTS, gradA, 0.02, rx, ry, w, h, scale, 4.5 * dpr, 22 * dpr)
    drawLoop(TUBE_B_POINTS, gradB, 0.02, rx, ry, w, h, scale, 4.5 * dpr, 22 * dpr)
    drawLoop(TUBE_A_POINTS, '#ffffff', 0.025, rx, ry, w, h, scale, 1.8 * dpr, 6 * dpr)
    drawLoop(TUBE_B_POINTS, '#ffffff', 0.025, rx, ry, w, h, scale, 1.8 * dpr, 6 * dpr)

    rafId = window.requestAnimationFrame(frame)
  }

  rafId = window.requestAnimationFrame(frame)
  return () => window.cancelAnimationFrame(rafId)
}

function shouldShowIntro() {
  if (typeof window === 'undefined') return false

  const params = new URLSearchParams(window.location.search)
  if (params.get('intro') === '1') return true
  if (params.has('t')) return false

  const path = window.location.pathname.toLowerCase()
  if (path === '/checkout' || path === '/checkout/') return false

  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false
    }

    const navEntry = window.performance?.getEntriesByType?.('navigation')?.[0]
    const navType = navEntry?.type

    if (navType === 'reload') return true
    if (navType === 'back_forward') return false

    const referrer = document.referrer
    if (referrer) {
      try {
        if (new URL(referrer).origin === window.location.origin) {
          return false
        }
      } catch {
        // Ignore malformed referrer
      }
    }

    return true
  } catch {
    return true
  }
}

function IntroSplash() {
  const [visible, setVisible] = useState(shouldShowIntro)
  const [exiting, setExiting] = useState(false)
  const canvasRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const exitStartedRef = useRef(false)
  const exitTimerRef = useRef(null)

  const dismiss = useCallback(() => {
    if (exitStartedRef.current) return
    exitStartedRef.current = true
    setExiting(true)
    exitTimerRef.current = window.setTimeout(() => {
      setVisible(false)
      exitTimerRef.current = null
    }, INTRO_EXIT_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!visible) return undefined

    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    const holdTimer = window.setTimeout(dismiss, INTRO_HOLD_MS)

    const onKeyDown = (event) => {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') {
        dismiss()
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(holdTimer)
      window.removeEventListener('keydown', onKeyDown)
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
    }
  }, [visible, dismiss])

  useEffect(() => {
    if (!visible) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const gl =
      canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      }) ||
      canvas.getContext('experimental-webgl', {
        alpha: true,
        antialias: true,
      })

    if (!gl) {
      return startCanvas2DFallback(canvas, pointerRef)
    }

    const meshProgram = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER)
    const particleProgram = createProgram(gl, PARTICLE_VERT, PARTICLE_FRAG)

    if (!meshProgram || !particleProgram) {
      return startCanvas2DFallback(canvas, pointerRef)
    }

    const geo = buildLogoGeometries()

    const createBuffer = (data) => {
      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      return buf
    }

    const backingBuf = createBuffer(geo.backingData)
    const coreBuf = createBuffer(geo.coreData)
    const haloBuf = createBuffer(geo.haloData)
    const particleBuf = createBuffer(geo.particleData)

    const mLoc = {
      aPosition: gl.getAttribLocation(meshProgram, 'aPosition'),
      aNormal: gl.getAttribLocation(meshProgram, 'aNormal'),
      aColor: gl.getAttribLocation(meshProgram, 'aColor'),
      aArcU: gl.getAttribLocation(meshProgram, 'aArcU'),
      aPhase: gl.getAttribLocation(meshProgram, 'aPhase'),
      uProjection: gl.getUniformLocation(meshProgram, 'uProjection'),
      uModel: gl.getUniformLocation(meshProgram, 'uModel'),
      uTime: gl.getUniformLocation(meshProgram, 'uTime'),
      uReveal: gl.getUniformLocation(meshProgram, 'uReveal'),
      uMode: gl.getUniformLocation(meshProgram, 'uMode'),
    }

    const pLoc = {
      aPos: gl.getAttribLocation(particleProgram, 'aPos'),
      aCol: gl.getAttribLocation(particleProgram, 'aCol'),
      aSize: gl.getAttribLocation(particleProgram, 'aSize'),
      aSpeed: gl.getAttribLocation(particleProgram, 'aSpeed'),
      uProjection: gl.getUniformLocation(particleProgram, 'uProjection'),
      uTime: gl.getUniformLocation(particleProgram, 'uTime'),
      uDpr: gl.getUniformLocation(particleProgram, 'uDpr'),
      uReveal: gl.getUniformLocation(particleProgram, 'uReveal'),
    }

    const bindMeshAttributes = (buffer) => {
      const stride = 11 * 4
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(mLoc.aPosition)
      gl.vertexAttribPointer(mLoc.aPosition, 3, gl.FLOAT, false, stride, 0)
      gl.enableVertexAttribArray(mLoc.aNormal)
      gl.vertexAttribPointer(mLoc.aNormal, 3, gl.FLOAT, false, stride, 3 * 4)
      gl.enableVertexAttribArray(mLoc.aColor)
      gl.vertexAttribPointer(mLoc.aColor, 3, gl.FLOAT, false, stride, 6 * 4)
      gl.enableVertexAttribArray(mLoc.aArcU)
      gl.vertexAttribPointer(mLoc.aArcU, 1, gl.FLOAT, false, stride, 9 * 4)
      gl.enableVertexAttribArray(mLoc.aPhase)
      gl.vertexAttribPointer(mLoc.aPhase, 1, gl.FLOAT, false, stride, 10 * 4)
    }

    const bindParticleAttributes = () => {
      const stride = 8 * 4
      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuf)
      gl.enableVertexAttribArray(pLoc.aPos)
      gl.vertexAttribPointer(pLoc.aPos, 3, gl.FLOAT, false, stride, 0)
      gl.enableVertexAttribArray(pLoc.aCol)
      gl.vertexAttribPointer(pLoc.aCol, 3, gl.FLOAT, false, stride, 3 * 4)
      gl.enableVertexAttribArray(pLoc.aSize)
      gl.vertexAttribPointer(pLoc.aSize, 1, gl.FLOAT, false, stride, 6 * 4)
      gl.enableVertexAttribArray(pLoc.aSpeed)
      gl.vertexAttribPointer(pLoc.aSpeed, 1, gl.FLOAT, false, stride, 7 * 4)
    }

    const disableMeshAttributes = () => {
      if (mLoc.aPosition >= 0) gl.disableVertexAttribArray(mLoc.aPosition)
      if (mLoc.aNormal >= 0) gl.disableVertexAttribArray(mLoc.aNormal)
      if (mLoc.aColor >= 0) gl.disableVertexAttribArray(mLoc.aColor)
      if (mLoc.aArcU >= 0) gl.disableVertexAttribArray(mLoc.aArcU)
      if (mLoc.aPhase >= 0) gl.disableVertexAttribArray(mLoc.aPhase)
    }

    const disableParticleAttributes = () => {
      if (pLoc.aPos >= 0) gl.disableVertexAttribArray(pLoc.aPos)
      if (pLoc.aCol >= 0) gl.disableVertexAttribArray(pLoc.aCol)
      if (pLoc.aSize >= 0) gl.disableVertexAttribArray(pLoc.aSize)
      if (pLoc.aSpeed >= 0) gl.disableVertexAttribArray(pLoc.aSpeed)
    }

    let rafId = 0
    const startTime = performance.now()

    const render = (now) => {
      const elapsed = (now - startTime) / 1000
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const width = Math.max(1, Math.round(rect.width * dpr))
      const height = Math.max(1, Math.round(rect.height * dpr))

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }

      // Smooth pointer parallax easing
      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.08
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.08

      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

      const aspect = width / height
      const projection = perspectiveMat4((40 * Math.PI) / 180, aspect, 0.1, 20)

      // Smooth 3D cinematic reveal + full 360° sculptural spin settling gracefully toward viewer
      const reveal = Math.min(1, elapsed / 0.65)
      const spinProgress = Math.min(1, elapsed / 2.25)
      const easedSpin = 1 - Math.pow(1 - spinProgress, 3.6)
      const scaleProgress = Math.min(1, elapsed / 0.9)
      const easedScale = 1 - Math.pow(1 - scaleProgress, 3)

      const rotY =
        -Math.PI * 2.0 * (1 - easedSpin) +
        Math.sin(elapsed * 1.45) * 0.075 +
        pointerRef.current.x * 0.28
      const rotX =
        0.34 * (1 - easedSpin) +
        0.04 +
        Math.cos(elapsed * 1.1) * 0.03 +
        pointerRef.current.y * 0.18
      const rotZ = -0.08 * (1 - easedSpin)
      const floatY = Math.sin(elapsed * 2.0) * 0.04
      const scale = 0.68 + 0.34 * easedScale
      const cameraZ = aspect < 1 ? -4.35 : -3.75

      const model = modelMat4(0, floatY, cameraZ, rotX, rotY, rotZ, scale)

      // 1) Floating ambient 3D particles
      disableMeshAttributes()
      gl.useProgram(particleProgram)
      gl.disable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
      bindParticleAttributes()
      gl.uniformMatrix4fv(pLoc.uProjection, false, projection)
      gl.uniform1f(pLoc.uTime, elapsed)
      gl.uniform1f(pLoc.uDpr, dpr)
      gl.uniform1f(pLoc.uReveal, reveal)
      gl.drawArrays(gl.POINTS, 0, geo.particleCount)
      disableParticleAttributes()

      // 2) 3D solid smoked-acrylic extrusion body
      gl.useProgram(meshProgram)
      gl.enable(gl.DEPTH_TEST)
      gl.depthMask(true)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      gl.uniformMatrix4fv(mLoc.uProjection, false, projection)
      gl.uniformMatrix4fv(mLoc.uModel, false, model)
      gl.uniform1f(mLoc.uTime, elapsed)
      gl.uniform1f(mLoc.uReveal, reveal)

      bindMeshAttributes(backingBuf)
      gl.uniform1f(mLoc.uMode, 0.0)
      gl.drawArrays(gl.TRIANGLES, 0, geo.backingCount)

      // 3) Core 3D glowing neon glass tubes
      bindMeshAttributes(coreBuf)
      gl.uniform1f(mLoc.uMode, 1.0)
      gl.drawArrays(gl.TRIANGLES, 0, geo.coreCount)

      // 4) Volumetric additive 3D neon bloom halo
      gl.depthMask(false)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
      bindMeshAttributes(haloBuf)
      gl.uniform1f(mLoc.uMode, 2.0)
      gl.drawArrays(gl.TRIANGLES, 0, geo.haloCount)
      gl.depthMask(true)

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(rafId)
      gl.deleteBuffer(backingBuf)
      gl.deleteBuffer(coreBuf)
      gl.deleteBuffer(haloBuf)
      gl.deleteBuffer(particleBuf)
      gl.deleteProgram(meshProgram)
      gl.deleteProgram(particleProgram)
    }
  }, [visible])

  if (!visible) return null

  const handlePointerMove = (event) => {
    const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
    const ny = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1
    pointerRef.current.targetX = nx
    pointerRef.current.targetY = ny
  }

  return (
    <div
      className={`intro-splash ${exiting ? 'intro-splash--exiting' : ''}`}
      onPointerMove={handlePointerMove}
      onClick={dismiss}
      role="presentation"
      aria-label="TWINSLED giriş animasyonu"
    >
      <div className="intro-splash__grid" aria-hidden="true" />
      <div className="intro-splash__ambient intro-splash__ambient--cyan" aria-hidden="true" />
      <div className="intro-splash__ambient intro-splash__ambient--pink" aria-hidden="true" />

      <div className="intro-splash__stage">
        <div className="intro-splash__canvas-wrap">
          <canvas ref={canvasRef} className="intro-splash__canvas" />
          <div className="intro-splash__floor-glow" aria-hidden="true" />
        </div>

        <div className="intro-splash__brand">
          <div className="intro-splash__wordmark" aria-label="TWINSLED">
            <span className="intro-splash__wordmark-glow" aria-hidden="true">TWINSLED</span>
            <span className="intro-splash__wordmark-text">TWINSLED</span>
          </div>

          <div className="intro-splash__tagline">NEON &amp; LED STUDIO</div>

          <div className="intro-splash__energy-bar" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="intro-splash__skip"
        onClick={(event) => {
          event.stopPropagation()
          dismiss()
        }}
      >
        Geç
      </button>
    </div>
  )
}

export default IntroSplash
