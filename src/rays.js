// أشعة الضوء من Paper Shaders (Apache 2.0): https://shaders.paper.design/god-rays
import {
  ShaderMount, ShaderFitOptions, getShaderColorFromString, getShaderNoiseTexture, godRaysFragmentShader,
} from '@paper-design/shaders';

const color = getShaderColorFromString;
const SPEED = 0.45;

// يقيس المشهد على ارتفاع الشاشة دائمًا، فيبقى مصدر الضوء فوق في الجوال والكمبيوتر
const fitFor = (el) => ShaderFitOptions[el.clientHeight > el.clientWidth ? 'cover' : 'contain'];

export async function mountRays(el, calm) {
  const noise = getShaderNoiseTexture();
  await noise.decode();
  const colors = ['#1F5C57', '#17484A', '#FFC36B', '#123A40'].map(color);
  const mount = new ShaderMount(el, godRaysFragmentShader, {
    u_colorBack: color('#07131A'),
    u_colorBloom: color('#FFC36B'),
    u_colors: colors,
    u_colorsCount: colors.length,
    u_bloom: 0,
    u_intensity: 0.55,
    u_density: 0.22,
    u_spotty: 0.22,
    u_midSize: 0.5,
    u_midIntensity: 0.3,
    u_noiseTexture: noise,
    u_fit: fitFor(el),
    u_scale: 1,
    u_rotation: 0,
    u_offsetX: 0,
    u_offsetY: -0.56,
    u_originX: 0.5,
    u_originY: 0.5,
    u_worldWidth: 0,
    u_worldHeight: 0,
  }, { alpha: false }, calm.matches ? 0 : SPEED, 9000, 1, 1600 * 900);
  calm.addEventListener('change', () => mount.setSpeed(calm.matches ? 0 : SPEED));
  new ResizeObserver(() => mount.setUniforms({ u_fit: fitFor(el) })).observe(el);
  el.classList.add('ready');
}
