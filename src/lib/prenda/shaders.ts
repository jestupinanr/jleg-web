export const vertice = /* glsl */ `
attribute float lado;
uniform float torsion, tiempo, separa, capa;
varying vec2 vUv2;
varying vec3 vN, vP, vO;
varying float vLado, vNz;

void main() {
  vUv2 = uv; vLado = lado; vO = position; vNz = normal.z;
  vec3 p = position, n = normal;

  // Los paneles de color (capa = 1) se despegan de la base.
  p += vec3(n.x, n.y * .3, n.z) * capa * separa * .72;
  p.z += capa * separa * sign(n.z) * .25 * smoothstep(0., .5, abs(n.z));

  // Tela: respiración leve y torsión que llega tarde al giro.
  float bajo = smoothstep(2.4, -3., p.y), manga = smoothstep(1.3, 2., abs(p.x));
  p.z += sin(p.x * 2.1 + tiempo * 1.3 + p.y * 1.4) * .028 * bajo * (1. + manga);
  p.x += sin(tiempo * .9 + p.y * 1.1) * .022 * bajo;
  float a = torsion * bajo * (1. + .6 * manga), c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  n.xz = mat2(c, -s, s, c) * n.xz;

  vec4 q = modelViewMatrix * vec4(p, 1.);
  vP = q.xyz;
  vN = normalMatrix * n;
  gl_Position = projectionMatrix * q;
}`;

export const fragmento = /* glsl */ `
uniform sampler2D deF, deB, aF, aB, panelF, panelB, logo;
uniform vec3 tintaDe, tintaA;
uniform vec4 logoCaja; // centro u, centro v, ancho, alto (en UV)
uniform float mezcla, separa, capa;
varying vec2 vUv2;
varying vec3 vN, vP, vO;
varying float vLado, vNz;

// Color de la foto: el nuevo entra de abajo hacia arriba con borde ondulado.
float frenteMezcla() { return smoothstep(-.06, .06, mezcla * 7.4 - 3.7 - vO.y + .18 * sin(vO.x * 3. + vO.z * 4.)); }
vec3 foto(vec2 u) {
  float bias = 4.5 * smoothstep(.5, .12, abs(vNz)); // suaviza el costado, donde la foto se estira
  vec3 a = vLado < .5 ? texture2D(deF, u, bias).rgb : texture2D(deB, u, bias).rgb;
  vec3 b = vLado < .5 ? texture2D(aF, u, bias).rgb : texture2D(aB, u, bias).rgb;
  return mix(a, b, frenteMezcla());
}
float luz(vec2 u) { return dot(foto(u), vec3(.3, .5, .2)); }

void main() {
  float m = vLado < .5 ? texture2D(panelF, vUv2).r : texture2D(panelB, vUv2).r;
  if (capa > .5 && m < .5) discard;

  vec3 n = normalize(vN);
  bool dentro = !gl_FrontFacing;
  if (dentro) n = -n;

  vec3 color = foto(vUv2);
  vec2 lu = (vUv2 - logoCaja.xy) / logoCaja.zw + .5;
  if (vLado < .5 && lu.x > 0. && lu.x < 1. && lu.y > 0. && lu.y < 1.)
    color = mix(color, mix(tintaDe, tintaA, frenteMezcla()), texture2D(logo, lu).a * .8);

  vec3 base = pow(color, vec3(2.2));
  if (capa < .5 && !dentro)
    base = mix(base, vec3(.0085, .008, .0095) + base * .10, smoothstep(.35, .65, m) * smoothstep(.02, .2, separa));

  // Relieve de arrugas sacado de la foto, más un tejido fino.
  float e = .0028, h = luz(vUv2);
  vec2 d = vec2(luz(vUv2 + vec2(e, 0.)) - h, luz(vUv2 + vec2(0., e)) - h) / (h + .16);
  float cerca = 1. - smoothstep(6., 15., -vP.z - 6.);
  vec2 k = vec2(vO.x + vO.z * .7, vO.y) * 62.;
  float tejido = sin(k.x + step(.5, fract(k.y / 12.566)) * 3.1416) * sin(k.y);
  vec3 tangente = normalize(vec3(1., 0., -n.x / max(.25, n.z)));
  n = normalize(n - vec3(d * 2.1, 0.) + tangente * tejido * .03 * cerca);

  vec3 v = normalize(-vP), L1 = normalize(vec3(-.55, .75, .75));
  vec3 L2 = normalize(vec3(.95, .15, -.35)), L3 = normalize(vec3(-.9, .05, -.5));
  float clave = pow(max(0., dot(n, L1) * .72 + .28), 1.3);
  float fres = pow(1. - max(0., dot(n, v)), 3.);
  float contra = max(0., dot(n, L2)) + .7 * max(0., dot(n, L3));
  float brillo = pow(max(0., dot(n, normalize(L1 + v))), 22.);

  vec3 c = base * (.34 + 1.2 * clave)
         + (base * .9 + .035) * (contra * .95 * (.3 + fres) + fres * .5)
         + brillo * (.018 + base * .09);
  c *= 1. - .07 * tejido * cerca;
  if (dentro) c = capa > .5 ? base * .28 : base * (.10 + .25 * clave) * vec3(1., .97, .98);

  gl_FragColor = vec4(pow(c * 1.12 / (1. + c * .3), vec3(1. / 2.2)), 1.);
}`;

export const sombraV = /* glsl */ `
varying vec2 u;
void main() { u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

export const sombraF = /* glsl */ `
varying vec2 u;
void main() { float d = length(u * vec2(1., 1.6)); gl_FragColor = vec4(0., 0., 0., .4 * exp(-d * d * 5.) * smoothstep(1., .6, d)); }`;
