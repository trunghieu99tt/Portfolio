import { gsap } from 'gsap';
import { FRAG, VERT } from './shaders';
import { makeHashRing, ringPitch, ringRoll } from './formations';

const multiply = (a: number[], b: number[]) => {
  const result = new Array(9).fill(0);
  for (let column = 0; column < 3; column++) {
    for (let row = 0; row < 3; row++) {
      for (let k = 0; k < 3; k++) result[column * 3 + row] += a[k * 3 + row] * b[column * 3 + k];
    }
  }
  return result;
};
const rx = (a: number) => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];
const ry = (a: number) => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
const rz = (a: number) => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];
const roll = rz(ringRoll);

export function startStage(div: HTMLElement, animate: boolean) {
  const hero = div.closest<HTMLElement>('[data-stage]');
  const ringFrame = hero?.querySelector('[data-ring-frame]');
  if (!hero || !ringFrame) return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false });
  if (!gl) return;

  const shader = (type: number, source: string) => {
    const handle = gl.createShader(type);
    if (!handle) return null;
    gl.shaderSource(handle, source);
    gl.compileShader(handle);
    return handle;
  };
  const vertex = shader(gl.VERTEX_SHADER, VERT);
  const fragment = shader(gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  const positions = gl.createBuffer();
  const variations = gl.createBuffer();
  if (!vertex || !fragment || !program || !positions || !variations) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return;
  }

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const placement = uniform('uPlacement');
  const rotation = uniform('uRotation');
  const pointer = uniform('uPtr');
  const time = uniform('uTime');
  const aspect = uniform('uAspect');
  const pixelRatio = uniform('uDpr');
  gl.uniform1f(uniform('uDrift'), animate ? 1 : 0);

  const particleCount = Math.min(innerWidth, innerHeight) < 700 || innerWidth < 900 ? 8000 : 22000;
  const seeds = new Float32Array(particleCount * 4);
  let seed = 1234567;
  for (let i = 0; i < seeds.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    seeds[i] = seed / 4294967296;
  }
  const bindPoints = (name: string, buffer: WebGLBuffer, points: Float32Array) => {
    const attribute = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 4, gl.FLOAT, false, 0, 0);
  };
  bindPoints('aPoint', positions, makeHashRing(particleCount));
  bindPoints('aSeed', variations, seeds);

  const pose = { time: 0, yaw: 0 };
  const scroll = { p: 0 };
  const point = { x: 0, y: 0, strength: 0 };
  let raf = 0;
  let inView = true;
  let disposed = false;
  let ready = false;

  const wanted = () => inView && !disposed && !document.hidden;
  const draw = () => {
    raf = 0;
    if (!wanted()) return;

    const bounds = div.getBoundingClientRect();
    const frame = ringFrame.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !frame.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    const width = Math.round(bounds.width * dpr);
    const height = Math.round(bounds.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // Keep the projected center aligned to the fallback artwork's layout slot.
    const worldPerPixel = 2 * 1.5287 / bounds.height;
    const x = frame.left + frame.width / 2 - bounds.left - bounds.width / 2;
    const y = bounds.height / 2 - (frame.top + frame.height / 2 - bounds.top);
    const sp = animate ? Math.min(1, Math.max(0, -bounds.top / bounds.height)) : 0;
    scroll.p = sp;
    gl.uniform3f(placement, x * worldPerPixel, (y + sp * bounds.height * 0.18) * worldPerPixel, (frame.width / bounds.height) * (1 - sp * 0.35));
    gl.uniformMatrix3fv(rotation, false, multiply(roll, multiply(rx(ringPitch + sp * 1.0 + point.y * 0.15), ry(pose.yaw + sp * 2.4 + point.x * 0.15))));
    gl.uniform3f(pointer, point.x, point.y, point.strength);
    gl.uniform1f(time, pose.time);
    gl.uniform1f(aspect, width / height);
    gl.uniform1f(pixelRatio, dpr);
    gl.drawArrays(gl.POINTS, 0, particleCount);
    if (!ready) {
      if (gl.getError() !== gl.NO_ERROR) {
        dispose();
        return;
      }
      div.appendChild(canvas);
      hero.dataset.webgl = '';
      ready = true;
    }
  };

  const redraw = () => {
    if (!raf && wanted()) raf = requestAnimationFrame(draw);
  };
  const turn = animate ? gsap.to(pose, {
    time: 4.25,
    yaw: 0.74,
    duration: 4.25,
    ease: 'power1.out',
    onUpdate: redraw,
  }) : null;
  const hover = animate && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const settings = { duration: 0.38, ease: 'power2.out', onUpdate: redraw };
  const moveX = hover ? gsap.quickTo(point, 'x', settings) : null;
  const moveY = hover ? gsap.quickTo(point, 'y', settings) : null;
  const strength = hover ? gsap.quickTo(point, 'strength', settings) : null;

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const bounds = div.getBoundingClientRect();
    moveX?.(((event.clientX - bounds.left) / bounds.width) * 2 - 1);
    moveY?.(1 - ((event.clientY - bounds.top) / bounds.height) * 2);
    strength?.(1);
  };
  const onLeave = () => {
    moveX?.(0);
    moveY?.(0);
    strength?.(0);
  };
  const intersection = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    redraw();
  });
  intersection.observe(div);
  const resize = new ResizeObserver(redraw);
  resize.observe(div);
  resize.observe(ringFrame);

  const onScroll = () => redraw();
  if (animate) addEventListener('scroll', onScroll, { passive: true });

  const dispose = () => {
    removeEventListener('scroll', onScroll);
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    turn?.kill();
    moveX?.tween.kill();
    moveY?.tween.kill();
    strength?.tween.kill();
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', redraw);
    canvas.removeEventListener('webglcontextlost', dispose);
    intersection.disconnect();
    resize.disconnect();
    gl.deleteBuffer(positions);
    gl.deleteBuffer(variations);
    gl.deleteProgram(program);
    if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
    delete hero.dataset.webgl;
  };

  if (hover) {
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
  }
  document.addEventListener('visibilitychange', redraw);
  canvas.addEventListener('webglcontextlost', dispose);
  redraw();
  return dispose;
}
