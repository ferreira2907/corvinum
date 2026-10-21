import { useEffect, useId, useRef, useState } from 'react';
import './ArchitectureScene.css';

// One small, original model is used by both renderers. No external 3D runtime.
const GOLD = [1, 0.886, 0.318];
const BASE_CAMERA = { yaw: 0.69, pitch: 0.49 };
const EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];
const FACES = [
  [0, 3, 2, 1],
  [0, 1, 5, 4],
  [1, 2, 6, 5],
  [2, 3, 7, 6],
  [3, 0, 4, 7],
  [4, 5, 6, 7],
];

function box(x, y, z, width, height, depth, material = 'stone') {
  return {
    material,
    vertices: [
      [x, y, z],
      [x + width, y, z],
      [x + width, y, z + depth],
      [x, y, z + depth],
      [x, y + height, z],
      [x + width, y + height, z],
      [x + width, y + height, z + depth],
      [x, y + height, z + depth],
    ],
  };
}

function buildModel() {
  const boxes = [
    box(-3.7, -0.15, -2.5, 7.4, 0.15, 5, 'base'),
    box(-3.22, 0.05, -2.06, 6.45, 0.2, 4.13, 'slab'),
    box(-3.05, 1.94, -1.95, 6.27, 0.17, 4.12, 'slab'),
    box(-2.53, 3.7, -1.99, 5.95, 0.15, 3.77, 'roof'),
    box(0.35, 2.11, -1.73, 2.54, 1.59, 2.93, 'wall'),
    box(-2.83, 0.25, -1.68, 3.95, 1.69, 0.13, 'wall'),
    box(1.0, 0.25, -1.68, 1.9, 1.69, 2.83, 'glass'),
    box(-2.5, 2.11, -1.7, 0.13, 1.59, 2.91, 'wall'),
    box(-2.5, 2.11, -1.7, 2.85, 1.59, 0.1, 'glass'),
    box(-2.31, 2.11, 1.06, 2.66, 1.4, 0.035, 'glass'),
    box(-3.1, 2.11, 2.02, 6.2, 0.09, 0.065, 'rail'),
    box(-3.1, 2.79, 2.02, 6.2, 0.04, 0.065, 'rail'),
  ];
  // Slender columns leave the ground floor open, like an architectural model.
  [-2.77, -0.48, 2.79].forEach((x) =>
    [-1.58, 1.65].forEach((z) => {
      boxes.push(box(x, 0.25, z, 0.075, 1.69, 0.075, 'column'));
    }),
  );
  [-2.28, -1.4, -0.53, 0.31].forEach((x) =>
    boxes.push(box(x, 2.11, 1.04, 0.028, 1.59, 0.06, 'column')),
  );
  [-3.04, -1.5, 0.05, 1.6, 3.06].forEach((x) =>
    boxes.push(box(x, 2.11, 2.03, 0.025, 0.7, 0.025, 'column')),
  );
  // A timber screen and a broad entrance stair give the model a human scale.
  for (let i = 0; i < 9; i += 1)
    boxes.push(box(0.47 + i * 0.265, 2.2, 1.215, 0.045, 1.4, 0.075, 'screen'));
  for (let i = 0; i < 4; i += 1)
    boxes.push(box(-2.13, -0.12 + i * 0.09, 2.0 + (3 - i) * 0.22, 1.8, 0.09, 0.22, 'slab'));
  // A long roof opening is suggested by a second, offset roof plane.
  boxes.push(box(-2.5, 3.89, -1.98, 1.57, 0.045, 3.75, 'roof'));
  return boxes;
}

const MODEL = buildModel();
const GRID = [];
for (let n = -5; n <= 5; n += 1) {
  GRID.push([
    [n, -0.2, -3.6],
    [n, -0.2, 3.6],
  ]);
}
for (let n = -3; n <= 3; n += 1)
  GRID.push([
    [-5, -0.2, n],
    [5, -0.2, n],
  ]);
const GUIDES = [
  [
    [-3.7, -0.1, 3.22],
    [3.7, -0.1, 3.22],
  ],
  [
    [-3.7, -0.1, 3.05],
    [-3.7, -0.1, 3.4],
  ],
  [
    [3.7, -0.1, 3.05],
    [3.7, -0.1, 3.4],
  ],
  [
    [4.04, -0.1, -2.5],
    [4.04, -0.1, 2.5],
  ],
  [
    [3.9, -0.1, -2.5],
    [4.2, -0.1, -2.5],
  ],
  [
    [3.9, -0.1, 2.5],
    [4.2, -0.1, 2.5],
  ],
];

function faceColor(material, side, mode) {
  const colors = {
    base: [0.18, 0.145, 0.175],
    slab: [0.51, 0.445, 0.26],
    roof: [0.67, 0.579, 0.3],
    wall: [0.41, 0.335, 0.245],
    glass: [0.185, 0.178, 0.205],
    rail: [0.73, 0.63, 0.3],
    column: [0.79, 0.67, 0.33],
    screen: [0.67, 0.535, 0.26],
  };
  const strength = [0.59, 0.78, 0.92, 0.71, 0.68, 1.14][side];
  const color = colors[material] || colors.wall;
  return color.map((value, i) => {
    const shaded = Math.min(value * strength, 1);
    return mode === 'structure' ? [0.16, 0.12, 0.16][i] * 0.74 + shaded * 0.26 : shaded;
  });
}

function project(point, camera = BASE_CAMERA) {
  const [x, y, z] = point;
  const depth = x * Math.sin(camera.yaw) + z * Math.cos(camera.yaw);
  return [
    x * Math.cos(camera.yaw) - z * Math.sin(camera.yaw),
    (y - 1.2) * Math.cos(camera.pitch) - depth * Math.sin(camera.pitch),
    (y - 1.2) * Math.sin(camera.pitch) + depth * Math.cos(camera.pitch),
  ];
}

function StaticModel({ mode }) {
  const shapePoints = (points) =>
    points
      .map((point) => {
        const [x, y] = project(point);
        return `${(320 + x * 51).toFixed(2)},${(278 - y * 51).toFixed(2)}`;
      })
      .join(' ');
  const faces = MODEL.flatMap((part, partIndex) =>
    FACES.map((indices, side) => {
      const points = indices.map((index) => part.vertices[index]);
      const color = faceColor(part.material, side, mode);
      return {
        id: `${partIndex}-${side}`,
        points,
        depth: points.reduce((sum, point) => sum + project(point)[2], 0) / 4,
        color,
      };
    }),
  ).sort((a, b) => a.depth - b.depth);
  return (
    <svg
      className="architecture-scene__fallback"
      viewBox="0 0 640 550"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="#ffe251" strokeWidth="0.6" opacity="0.13">
        {GRID.map((points, index) => (
          <polyline key={index} points={shapePoints(points)} />
        ))}
      </g>
      <g stroke="#ffe251" strokeWidth={mode === 'structure' ? 0.9 : 0.65} strokeLinejoin="round">
        {faces.map((face) => (
          <polygon
            key={face.id}
            points={shapePoints(face.points)}
            fill={`rgb(${face.color.map((v) => Math.round(v * 255)).join(',')})`}
            strokeOpacity={mode === 'structure' ? 0.84 : 0.64}
          />
        ))}
      </g>
      <g fill="none" stroke="#ffe251" strokeWidth="0.65" opacity="0.52">
        {GUIDES.map((points, index) => (
          <polyline key={index} points={shapePoints(points)} />
        ))}
      </g>
    </svg>
  );
}

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Shader unavailable');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    throw new Error('Shader compilation failed');
  }
  return shader;
}

function createRenderer(canvas) {
  let gl;
  try {
    gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    });
  } catch {
    return null;
  }
  if (!gl) return null;
  const resources = [];
  let vertexShader;
  let fragmentShader;
  let program;
  try {
    vertexShader = createShader(
      gl,
      gl.VERTEX_SHADER,
      `
      attribute vec3 aPosition;
      attribute vec4 aColor;
      uniform vec4 uCamera;
      uniform float uAspect;
      varying vec4 vColor;
      void main() {
        float d = aPosition.x * uCamera.y + aPosition.z * uCamera.x;
        float x = aPosition.x * uCamera.x - aPosition.z * uCamera.y;
        float y = (aPosition.y - 1.2) * uCamera.z - d * uCamera.w;
        float z = (aPosition.y - 1.2) * uCamera.w + d * uCamera.z;
        gl_Position = vec4(x * 0.18545 / uAspect, y * 0.18545 - 0.0109, -z * 0.075, 1.0);
        vColor = aColor;
      }
    `,
    );
    fragmentShader = createShader(
      gl,
      gl.FRAGMENT_SHADER,
      'precision mediump float; varying vec4 vColor; void main() { gl_FragColor = vColor; }',
    );
    program = gl.createProgram();
    if (!program) throw new Error('Program unavailable');
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Program linking failed');
  } catch {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  const position = gl.getAttribLocation(program, 'aPosition');
  const color = gl.getAttribLocation(program, 'aColor');
  const camera = gl.getUniformLocation(program, 'uCamera');
  const aspect = gl.getUniformLocation(program, 'uAspect');
  const dispose = () => {
    resources.forEach((buffer) => gl.deleteBuffer(buffer));
    gl.deleteProgram(program);
  };
  if (position < 0 || color < 0 || !camera || !aspect) {
    dispose();
    return null;
  }
  const makeBuffer = (values) => {
    const buffer = gl.createBuffer();
    if (!buffer) throw new Error('Buffer unavailable');
    resources.push(buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    return { buffer, count: values.length / 7 };
  };
  const mesh = {};
  let grid;
  let guides;
  try {
    ['structure', 'volumes'].forEach((mode) => {
      const triangles = [];
      const lines = [];
      MODEL.forEach((part) => {
        FACES.forEach((indices, side) => {
          const rgba = [...faceColor(part.material, side, mode), 1];
          [0, 1, 2, 0, 2, 3].forEach((index) =>
            triangles.push(...part.vertices[indices[index]], ...rgba),
          );
        });
        EDGES.forEach((edge) =>
          edge.forEach((index) =>
            lines.push(...part.vertices[index], ...GOLD, mode === 'structure' ? 0.9 : 0.72),
          ),
        );
      });
      mesh[mode] = { triangles: makeBuffer(triangles), lines: makeBuffer(lines) };
    });
    grid = makeBuffer(GRID.flatMap((line) => line.flatMap((point) => [...point, ...GOLD, 0.115])));
    guides = makeBuffer(
      GUIDES.flatMap((line) => line.flatMap((point) => [...point, ...GOLD, 0.46])),
    );
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR)
      throw new Error('Buffer allocation failed');
  } catch {
    dispose();
    return null;
  }
  const drawBuffer = (buffer, type) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer.buffer);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(color);
    gl.vertexAttribPointer(color, 4, gl.FLOAT, false, 28, 12);
    gl.drawArrays(type, 0, buffer.count);
  };
  return {
    draw(mode, view) {
      if (gl.isContextLost()) return false;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform4f(
        camera,
        Math.cos(view.yaw),
        Math.sin(view.yaw),
        Math.cos(view.pitch),
        Math.sin(view.pitch),
      );
      gl.uniform1f(aspect, canvas.width / canvas.height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      drawBuffer(grid, gl.LINES);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1, 1);
      drawBuffer(mesh[mode].triangles, gl.TRIANGLES);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      drawBuffer(mesh[mode].lines, gl.LINES);
      drawBuffer(guides, gl.LINES);
      return !gl.isContextLost() && gl.getError() === gl.NO_ERROR;
    },
    dispose,
  };
}

export default function ArchitectureScene({ compact = false }) {
  const figureRef = useRef(null);
  const canvasRef = useRef(null);
  const renderRef = useRef(null);
  const modeRef = useRef('volumes');
  const [mode, setMode] = useState('volumes');
  const [ready, setReady] = useState(false);
  const captionId = useId();
  const stageId = useId();

  useEffect(() => {
    modeRef.current = mode;
    renderRef.current?.();
  }, [mode]);

  useEffect(() => {
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    if (!figure || !canvas) return undefined;
    if (!window.matchMedia) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const smallScreen = window.matchMedia('(max-width: 680px)');
    let renderer = null;
    let disposed = false;
    let visible = false;
    let unavailable = false;
    let contextLost = false;
    let frame = 0;
    let pointer = { x: 0, y: 0 };
    const stopFrame = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
    };
    const staticOnly = () => reducedMotion.matches || smallScreen.matches;
    const render = () => {
      frame = 0;
      if (disposed || !visible || unavailable || contextLost || document.hidden || staticOnly())
        return;
      if (!renderer) {
        renderer = createRenderer(canvas);
        if (!renderer) {
          unavailable = true;
          setReady(false);
          return;
        }
      }
      const bounds = figure.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(bounds.width * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const scroll = Math.max(
        -1,
        Math.min(1, (bounds.top + bounds.height / 2 - window.innerHeight / 2) / window.innerHeight),
      );
      let rendered = false;
      try {
        rendered = renderer.draw(modeRef.current, {
          yaw: BASE_CAMERA.yaw + pointer.x * 0.085,
          pitch: BASE_CAMERA.pitch + pointer.y * 0.035 + scroll * 0.025,
        });
      } catch {
        /* Keep the SVG if this device cannot render the model. */
      }
      if (!rendered) {
        renderer.dispose();
        renderer = null;
        unavailable = true;
      }
      setReady(rendered);
    };
    const schedule = () => {
      if (
        !frame &&
        !disposed &&
        !unavailable &&
        !contextLost &&
        visible &&
        !document.hidden &&
        !staticOnly()
      )
        frame = window.requestAnimationFrame(render);
    };
    renderRef.current = schedule;
    const onPointerMove = (event) => {
      if (event.pointerType === 'touch' || staticOnly()) return;
      const bounds = figure.getBoundingClientRect();
      pointer = {
        x: (event.clientX - bounds.left) / bounds.width - 0.5,
        y: (event.clientY - bounds.top) / bounds.height - 0.5,
      };
      schedule();
    };
    const onPointerLeave = () => {
      pointer = { x: 0, y: 0 };
      schedule();
    };
    const onPreferenceChange = () => {
      stopFrame();
      pointer = { x: 0, y: 0 };
      setReady(false);
      if (staticOnly()) {
        renderer?.dispose();
        renderer = null;
      } else schedule();
    };
    const onContextLost = (event) => {
      event.preventDefault();
      stopFrame();
      contextLost = true;
      renderer = null;
      setReady(false);
    };
    const onContextRestored = () => {
      contextLost = false;
      unavailable = false;
      renderer = null;
      schedule();
    };
    const onVisibilityChange = () => {
      if (document.hidden) stopFrame();
      else schedule();
    };
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              if (visible) schedule();
              else stopFrame();
            },
            { rootMargin: '0px' },
          )
        : null;
    if (observer) observer.observe(figure);
    else {
      visible = true;
      schedule();
    }
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    resizeObserver?.observe(figure);
    figure.addEventListener('pointermove', onPointerMove, { passive: true });
    figure.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    reducedMotion.addEventListener?.('change', onPreferenceChange);
    smallScreen.addEventListener?.('change', onPreferenceChange);
    return () => {
      disposed = true;
      stopFrame();
      renderer?.dispose();
      renderRef.current = null;
      observer?.disconnect();
      resizeObserver?.disconnect();
      figure.removeEventListener('pointermove', onPointerMove);
      figure.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotion.removeEventListener?.('change', onPreferenceChange);
      smallScreen.removeEventListener?.('change', onPreferenceChange);
    };
  }, []);

  return (
    <figure
      ref={figureRef}
      className={`architecture-scene${ready ? ' architecture-scene--ready' : ''}${compact ? ' architecture-scene--compact' : ''}`}
      aria-labelledby={captionId}
    >
      <div className="architecture-scene__heading" aria-hidden="true">
        <span>ESTUDO Nº 001</span>
        <span>PERSPECTIVA / ISO</span>
      </div>
      <div
        id={stageId}
        className="architecture-scene__stage"
        role="img"
        aria-label={`Maquete arquitetônica isométrica de uma casa modernista em dois pavimentos, exibindo ${mode === 'structure' ? 'a estrutura em linhas amarelas' : 'volumes, lajes e fachadas em tons dourados'}.`}
      >
        <StaticModel mode={mode} />
        <canvas ref={canvasRef} className="architecture-scene__canvas" aria-hidden="true" />
        <div className="architecture-scene__north" aria-hidden="true">
          <span>N</span>
          <svg viewBox="0 0 28 34">
            <path d="M14 31V5M6 15l8-10 8 10" />
          </svg>
        </div>
        <div className="architecture-scene__scale" aria-hidden="true">
          <span>0</span>
          <i />
          <span>5 m</span>
        </div>
        <span className="architecture-scene__axis" aria-hidden="true">
          X / Y / Z
        </span>
      </div>
      <figcaption className="architecture-scene__caption">
        <span id={captionId} className="architecture-scene__description">
          <i aria-hidden="true" /> Modelo conceitual<span>O começo de uma possibilidade.</span>
        </span>
        <div
          className="architecture-scene__controls"
          role="group"
          aria-label="Visualização da maquete"
        >
          <button
            type="button"
            aria-controls={stageId}
            aria-pressed={mode === 'structure'}
            onClick={() => setMode('structure')}
          >
            Estrutura
          </button>
          <button
            type="button"
            aria-controls={stageId}
            aria-pressed={mode === 'volumes'}
            onClick={() => setMode('volumes')}
          >
            Volumes
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
