import { useEffect, useRef, useState } from 'react'
import { Cloth } from '../cloth/sim'

const NX = 25
const NY = 25

const VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec2 a_uv;

uniform vec2 u_cardSize;
uniform vec2 u_canvasSize;

out vec2 v_uv;
out vec3 v_normal;
out vec3 v_room;

const float FOCAL = 1.65;

void main() {
  vec3 room = vec3(a_pos.x - u_cardSize.x * 0.5, a_pos.y - u_cardSize.y * 0.5, a_pos.z);
  float d = FOCAL * max(u_canvasSize.y, 1.0);
  float near = d / max(d - room.z, 10.0);

  vec2 px = u_canvasSize * 0.5 + room.xy * near;

  vec2 ndc = (px / u_canvasSize) * vec2(2.0, -2.0) + vec2(-1.0, 1.0);
  gl_Position = vec4(ndc, 0.0, 1.0);

  v_uv = a_uv;
  v_normal = a_normal;
  v_room = room;
}
`

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
in vec3 v_normal;
in vec3 v_room;

uniform sampler2D u_tex;
uniform vec2 u_cardSize;
uniform vec2 u_canvasSize;

out vec4 outColor;

const vec3 LIGHT = vec3(-0.35, -0.55, 0.76);
const float FILL = 0.72;
const float WRAP = 0.45;
const float THREAD = 2.4;
const float WEAVE = 0.16;
const float SHEEN = 0.28;
const float FOCAL = 1.65;

void main() {
  vec2 w = max(fwidth(v_uv), vec2(1e-6));
  vec2 e = min(v_uv, 1.0 - v_uv) / w;
  float edge = clamp(min(e.x, e.y), 0.0, 1.0);

  vec4 texel = texture(u_tex, v_uv);

  vec3 eye = vec3(0.0, 0.0, FOCAL * max(u_canvasSize.y, 1.0)) - v_room;
  vec3 n0 = normalize(v_normal);
  bool back = dot(n0, eye) < 0.0;
  vec3 n = back ? -n0 : n0;

  vec3 rgb = mix(texel.rgb, vec3(dot(texel.rgb, vec3(0.3333))), back ? 0.45 : 0.0);

  // Subtle woven fabric micro-normal + thread gap
  vec2 threads = v_uv * u_cardSize / THREAD;
  float fine = max(fwidth(threads).x, fwidth(threads).y);
  float grain = 1.0 - smoothstep(0.22, 0.5, fine);

  vec2 wave = threads * 6.2831853;
  vec2 tilt = vec2(sin(wave.x) * (0.5 + 0.5 * cos(wave.y)), sin(wave.y) * (0.5 + 0.5 * cos(wave.x)));
  vec3 across = vec3(1.0, 0.0, 0.0);
  vec3 down = vec3(0.0, 1.0, 0.0);
  vec3 woven = normalize(n + (across * tilt.x + down * tilt.y) * WEAVE * grain);

  float gap = (0.5 - 0.5 * cos(wave.x)) * (0.5 - 0.5 * cos(wave.y));
  rgb *= (1.0 - 0.06 * grain * gap);

  // Wrap cloth lighting
  vec3 l = normalize(LIGHT);
  float facing = clamp((dot(woven, l) + WRAP) / (1.0 + WRAP), 0.0, 1.0);
  float lying = (dot(vec3(0.0, 0.0, 1.0), l) + WRAP) / (1.0 + WRAP);
  float lightFactor = FILL + (1.0 - FILL) * facing / max(lying, 0.001);
  rgb *= lightFactor;

  // Fabric grazing sheen
  vec3 toEye = normalize(eye);
  float glance = pow(1.0 - abs(dot(n, toEye)), 2.5) - pow(1.0 - abs(toEye.z), 2.5);
  rgb += (vec3(1.0) - rgb) * max(glance, 0.0) * SHEEN * (back ? 0.4 : 1.0);

  float a = edge * texel.a;
  outColor = vec4(rgb * a, a);
}
`

function compileShader(gl, type, src) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export default function ClothImage({ src, alt, motionRef, index, paused = false }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const brushRef = useRef(null)
  const pausedRef = useRef(paused)
  const pointerPrevRef = useRef({ x: 0, y: 0, t: 0, active: false })
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    })

    if (!gl) {
      setFallback(true)
      return
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) {
      setFallback(true)
      return
    }

    const program = gl.createProgram()
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true)
      return
    }

    // Build grid UVs & triangle indices
    const count = NX * NY
    const uvs = new Float32Array(count * 2)
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const k = (j * NX + i) * 2
        uvs[k] = i / (NX - 1)
        uvs[k + 1] = j / (NY - 1)
      }
    }

    const indices = new Uint16Array((NX - 1) * (NY - 1) * 6)
    let ptr = 0
    for (let j = 0; j < NY - 1; j++) {
      for (let i = 0; i < NX - 1; i++) {
        const a = j * NX + i
        const b = a + 1
        const c = a + NX
        const d = c + 1
        indices[ptr++] = a
        indices[ptr++] = b
        indices[ptr++] = c
        indices[ptr++] = b
        indices[ptr++] = d
        indices[ptr++] = c
      }
    }

    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)

    const posData = new Float32Array(count * 3)
    const posBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
    gl.bufferData(gl.ARRAY_BUFFER, posData.byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)

    const normBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf)
    gl.bufferData(gl.ARRAY_BUFFER, count * 3 * 4, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0)

    const uvBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf)
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(2)
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0)

    const idxBuf = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([240, 240, 240, 255])
    )

    let texReady = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.generateMipmap(gl.TEXTURE_2D)
      texReady = true
    }
    img.src = src

    const uCardSize = gl.getUniformLocation(program, 'u_cardSize')
    const uCanvasSize = gl.getUniformLocation(program, 'u_canvasSize')
    const uTex = gl.getUniformLocation(program, 'u_tex')

    let cardW = wrap.clientWidth || 240
    let cardH = wrap.clientHeight || 240
    const padScale = 1.32
    let canvasW = cardW * padScale
    let canvasH = cardH * padScale

    let cloth = new Cloth(cardW, cardH, NX, NY)
    cloth.wake()

    const syncSize = () => {
      const w = wrap.clientWidth || 240
      const h = wrap.clientHeight || 240
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvasW = w * padScale
      canvasH = h * padScale

      if (Math.abs(w - cardW) > 2 || Math.abs(h - cardH) > 2) {
        cardW = w
        cardH = h
        cloth = new Cloth(cardW, cardH, NX, NY)
        cloth.wake()
      }

      const targetW = Math.round(canvasW * dpr)
      const targetH = Math.round(canvasH * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }
    }

    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(wrap)

    let rafId = 0
    let lastTime = performance.now()
    let prevSimX = 0
    let prevSimY = 0

    const render = (now) => {
      rafId = requestAnimationFrame(render)
      if (!texReady || pausedRef.current) {
        lastTime = now
        return
      }

      const dt = Math.min((now - lastTime) / 1000, 1 / 30) || 1 / 60
      lastTime = now

      const m = motionRef?.current?.[index]
      const simX = m ? m.x * 0.35 : 0
      const simY = m ? m.y * 0.35 : 0

      // Prevent violent stretch when a card wraps around the infinite loop
      if (Math.abs(simX - prevSimX) > 100 || Math.abs(simY - prevSimY) > 100) {
        cloth.place(simX, simY, 0)
        cloth.wake()
      }
      prevSimX = simX
      prevSimY = simY

      // Decay brush if pointer stopped moving
      const brush = brushRef.current
      if (brush && now - pointerPrevRef.current.t > 90) {
        brushRef.current = null
      }

      cloth.step(dt, simX, simY, 0, now / 1000, brush)

      for (let i = 0; i < count; i++) {
        const k = i * 3
        posData[k] = cloth.pos[k] - cloth.x
        posData[k + 1] = cloth.pos[k + 1] - cloth.y
        posData[k + 2] = cloth.pos[k + 2]
      }

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

      gl.useProgram(program)
      gl.bindVertexArray(vao)

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(uTex, 0)
      gl.uniform2f(uCardSize, cardW, cardH)
      gl.uniform2f(uCanvasSize, canvasW, canvasH)

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, posData)
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, cloth.normal)

      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      gl.deleteTexture(tex)
      gl.deleteBuffer(posBuf)
      gl.deleteBuffer(normBuf)
      gl.deleteBuffer(uvBuf)
      gl.deleteBuffer(idxBuf)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [src, index, motionRef])

  const handlePointerMove = (e) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const rect = wrap.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * (wrap.clientWidth || 240)
    const y = ((e.clientY - rect.top) / rect.height) * (wrap.clientHeight || 240)
    const now = performance.now()
    const prev = pointerPrevRef.current

    if (prev.active) {
      const dt = Math.max((now - prev.t) / 1000, 0.008)
      const vx = Math.max(-700, Math.min(700, (x - prev.x) / dt))
      const vy = Math.max(-700, Math.min(700, (y - prev.y) / dt))
      brushRef.current = {
        x,
        y,
        vx,
        vy,
        reach: (wrap.clientWidth || 240) * 0.28,
      }
    }

    pointerPrevRef.current = { x, y, t: now, active: true }
  }

  const handlePointerLeave = () => {
    pointerPrevRef.current.active = false
    brushRef.current = null
  }

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative aspect-square w-full overflow-visible"
    >
      {fallback ? (
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="h-full w-full object-cover"
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-label={alt}
          className="pointer-events-none absolute -inset-[16%] h-[132%] w-[132%]"
        />
      )}
    </div>
  )
}
