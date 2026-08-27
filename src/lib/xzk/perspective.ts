import type { PerspectiveBackend } from './types'

const VERTEX_SHADER = `
  attribute vec2 a_position;
  attribute vec2 a_uv;
  varying vec2 v_uv;

  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_uv = a_uv;
  }
`

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform sampler2D u_texture;
  uniform float u_perspective;
  varying vec2 v_uv;

  void main() {
    float leftEdge = u_perspective * v_uv.y;
    float rightEdge = 1.0 - leftEdge;

    if (v_uv.x < leftEdge || v_uv.x > rightEdge) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float sourceX = (v_uv.x - leftEdge) / (rightEdge - leftEdge);
    gl_FragColor = texture2D(u_texture, vec2(sourceX, v_uv.y));
  }
`

export function choosePerspectiveBackend(webglAvailable: boolean): PerspectiveBackend {
  return webglAvailable ? 'webgl' : 'canvas'
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('无法创建 WebGL 着色器。')

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || '未知错误'
    gl.deleteShader(shader)
    throw new Error(`WebGL 着色器编译失败：${message}`)
  }

  return shader
}

function warpWithWebGl(source: HTMLCanvasElement, perspective: number): HTMLCanvasElement {
  const output = document.createElement('canvas')
  output.width = source.width
  output.height = source.height

  const gl = output.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  })
  if (!gl) throw new Error('当前浏览器未启用 WebGL。')

  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
  const program = gl.createProgram()
  if (!program) throw new Error('无法创建 WebGL 程序。')

  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`WebGL 程序链接失败：${gl.getProgramInfoLog(program) || '未知错误'}`)
  }
  gl.useProgram(program)

  const positionBuffer = gl.createBuffer()
  const uvBuffer = gl.createBuffer()
  if (!positionBuffer || !uvBuffer) throw new Error('无法创建 WebGL 缓冲区。')

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1]),
    gl.STATIC_DRAW,
  )
  const positionLocation = gl.getAttribLocation(program, 'a_position')
  gl.enableVertexAttribArray(positionLocation)
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)

  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    gl.STATIC_DRAW,
  )
  const uvLocation = gl.getAttribLocation(program, 'a_uv')
  gl.enableVertexAttribArray(uvLocation)
  gl.vertexAttribPointer(uvLocation, 2, gl.FLOAT, false, 0, 0)

  const texture = gl.createTexture()
  if (!texture) throw new Error('无法创建 WebGL 纹理。')
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    source,
  )

  const perspectiveLocation = gl.getUniformLocation(program, 'u_perspective')
  gl.uniform1f(perspectiveLocation, perspective)
  gl.viewport(0, 0, output.width, output.height)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

  gl.deleteTexture(texture)
  gl.deleteBuffer(positionBuffer)
  gl.deleteBuffer(uvBuffer)
  gl.deleteShader(vertexShader)
  gl.deleteShader(fragmentShader)
  gl.deleteProgram(program)

  return output
}

function warpWithCanvas(source: HTMLCanvasElement, perspective: number): HTMLCanvasElement {
  const output = document.createElement('canvas')
  output.width = source.width
  output.height = source.height
  const context = output.getContext('2d')
  if (!context) throw new Error('无法创建 Canvas 2D 上下文。')

  const stripHeight = 2
  for (let y = 0; y < source.height; y += stripHeight) {
    const progress = y / Math.max(source.height - 1, 1)
    const inset = source.width * perspective * progress
    const destinationWidth = source.width - inset * 2
    const height = Math.min(stripHeight, source.height - y)

    context.drawImage(
      source,
      0,
      y,
      source.width,
      height,
      inset,
      y,
      destinationWidth,
      height + 0.5,
    )
  }

  return output
}

export function warpPerspective(
  source: HTMLCanvasElement,
  perspective: number,
): { canvas: HTMLCanvasElement; backend: PerspectiveBackend } {
  try {
    return { canvas: warpWithWebGl(source, perspective), backend: 'webgl' }
  } catch {
    return { canvas: warpWithCanvas(source, perspective), backend: 'canvas' }
  }
}

