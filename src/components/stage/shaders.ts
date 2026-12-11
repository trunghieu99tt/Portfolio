export const VERT = `#version 300 es
precision highp float;
in vec4 aPoint; in vec4 aSeed;
uniform float uTime, uAspect, uDpr, uDrift;
uniform vec3 uPlacement, uPtr;
uniform mat3 uRotation;
out vec3 vCol; out float vI;
const float F = 2.7475;
void main() {
  vec3 p = uRotation*(aPoint.xyz*uPlacement.z) + vec3(uPlacement.xy, 0.0);
  float w = aPoint.w;
  float t = uTime;
  p += uDrift*(0.01 + 0.005*aSeed.w)*vec3(sin(t*0.5+aSeed.x*40.0), sin(t*0.43+aSeed.y*40.0), sin(t*0.37+aSeed.z*40.0));
  float spark = step(aSeed.w, 0.04);
  w = mix(w, max(w, 0.95), spark);
  w *= 0.85 + 0.15*sin(t*(1.5+3.0*aSeed.z) + aSeed.w*30.0)*uDrift + 0.15*(1.0-uDrift);
  float depth = 4.2 - p.z;
  vec2 ndc = vec2(p.x*F/uAspect, p.y*F)/depth;
  vec2 d2 = (ndc - uPtr.xy)*vec2(uAspect, 1.0);
  float L = length(d2);
  if (L < 0.16 && uPtr.z > 0.0) {
    float k = 1.0 - L/0.16; k = k*k*(3.0-2.0*k);
    ndc += normalize(d2 + 1e-5)/vec2(uAspect,1.0)*k*0.16*uPtr.z;
  }
  gl_Position = vec4(ndc*depth, 0.0, depth);
  gl_PointSize = (2.0 + 4.6*pow(w, 1.4))*uDpr*(4.2/depth)*(1.0 + 0.5*spark);
  vec3 dim = vec3(0.184,0.490,0.341), mint = vec3(0.561,0.878,0.706), paper = vec3(0.965,0.953,0.914);
  vCol = mix(mix(dim, mint, smoothstep(0.0, 0.55, w)), paper, smoothstep(0.78, 1.1, w));
  vI = (0.3 + 0.7*w) * mix(1.0, 0.45, smoothstep(3.6, 5.2, depth));
}`;

export const FRAG = `#version 300 es
precision mediump float;
in vec3 vCol; in float vI;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - 0.5)*2.0;
  if (d > 1.0) discard;
  float s = (exp(-d*d*8.0) + 0.4*exp(-d*d*2.5))*(1.0 - d*d)*vI*1.7;
  vec3 c = vCol*s;
  o = vec4(c, max(c.r, max(c.g, c.b)));
}`;
