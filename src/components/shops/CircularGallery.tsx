// @ts-nocheck
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl';
import { useEffect, useRef } from 'react';

import './CircularGallery.css';

function debounce(func, wait) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

function lerp(p1, p2, t) {
  return p1 + (p2 - p1) * t;
}

function autoBind(instance) {
  const proto = Object.getPrototypeOf(instance);
  Object.getOwnPropertyNames(proto).forEach((key) => {
    if (key !== 'constructor' && typeof instance[key] === 'function') {
      instance[key] = instance[key].bind(instance);
    }
  });
}

const DEFAULT_FONT = 'bold 30px Figtree';
const DEFAULT_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Figtree:wght@400;700&display=swap';

function deriveFontFamilyFromUrl(url) {
  const fileName = (url.split('/').pop() || 'custom-font').split('?')[0];
  const base = fileName.replace(/\.(woff2?|ttf|otf|eot)$/i, '');
  return base.replace(/[^a-zA-Z0-9-_ ]/g, '').trim() || 'CircularGalleryFont';
}

async function loadFontFromStylesheet(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch font stylesheet (${response.status})`);
  const cssText = await response.text();
  const faceBlocks = cssText.match(/@font-face\s*{[^}]*}/g) || [];
  let family = null;
  const fontFaces = [];
  for (const block of faceBlocks) {
    const familyMatch = block.match(/font-family:\s*['"]?([^;'"]+)['"]?/);
    const urlMatch = block.match(/url\(\s*['"]?([^'")]+)['"]?\s*\)/);
    if (!familyMatch || !urlMatch) continue;
    family = familyMatch[1].trim();
    const descriptors: any = {};
    const weightMatch = block.match(/font-weight:\s*([^;]+);/);
    const styleMatch = block.match(/font-style:\s*([^;]+);/);
    const rangeMatch = block.match(/unicode-range:\s*([^;]+);/);
    if (weightMatch) descriptors.weight = weightMatch[1].trim();
    if (styleMatch) descriptors.style = styleMatch[1].trim();
    if (rangeMatch) descriptors.unicodeRange = rangeMatch[1].trim();
    fontFaces.push(new FontFace(family, `url(${urlMatch[1]})`, descriptors));
  }
  if (!family) throw new Error('No @font-face rule found in the stylesheet');
  await Promise.allSettled(
    fontFaces.map(async (face) => {
      await face.load();
      (document as any).fonts.add(face);
    })
  );
  return family;
}

async function loadFontFromFile(url) {
  const family = deriveFontFamilyFromUrl(url);
  const fontFace = new FontFace(family, `url(${url})`);
  await fontFace.load();
  (document as any).fonts.add(fontFace);
  return family;
}

async function loadCustomFont(fontUrl) {
  const isStylesheet =
    fontUrl.includes('fonts.googleapis.com') || /\.css(\?.*)?$/i.test(fontUrl);
  return isStylesheet ? loadFontFromStylesheet(fontUrl) : loadFontFromFile(fontUrl);
}

async function resolveFont(font, fontUrl) {
  const effectiveUrl = fontUrl || (font === DEFAULT_FONT ? DEFAULT_FONT_URL : null);
  if (!effectiveUrl) {
    if ((document as any).fonts && (document as any).fonts.load) {
      try {
        await (document as any).fonts.load(font);
        await (document as any).fonts.ready;
      } catch {}
    }
    return font;
  }
  try {
    const family = await loadCustomFont(effectiveUrl);
    const sizeMatch = font.match(/^\s*(.*?\d+px)/);
    const prefix = sizeMatch ? sizeMatch[1].trim() : 'bold 30px';
    const resolved = `${prefix} "${family}"`;
    if ((document as any).fonts && (document as any).fonts.load) {
      try {
        await (document as any).fonts.load(resolved);
      } catch {}
    }
    return resolved;
  } catch (error) {
    console.error('CircularGallery: unable to load font from', fontUrl, error);
    return font;
  }
}

function getFontSize(font) {
  const match = font.match(/(\d+)px/);
  return match ? parseInt(match[1], 10) : 30;
}

function createTextTexture(gl, text, font = 'bold 30px monospace', color = 'black') {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  context.font = font;
  const metrics = context.measureText(text);
  const textWidth = Math.ceil(metrics.width);
  const textHeight = Math.ceil(getFontSize(font) * 1.2);
  canvas.width = textWidth + 20;
  canvas.height = textHeight + 20;
  context.font = font;
  context.fillStyle = color;
  context.textBaseline = 'middle';
  context.textAlign = 'center';
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillText(text, canvas.width / 2, canvas.height / 2);
  const texture = new Texture(gl, { generateMipmaps: false });
  texture.image = canvas;
  return { texture, width: canvas.width, height: canvas.height };
}

class Title {
  constructor({ gl, plane, renderer, text, textColor = '#545050', font = '30px sans-serif' }) {
    autoBind(this);
    (this as any).gl = gl;
    (this as any).plane = plane;
    (this as any).renderer = renderer;
    (this as any).text = text;
    (this as any).textColor = textColor;
    (this as any).font = font;
    (this as any).createMesh();
  }
  createMesh() {
    const { texture, width, height } = createTextTexture(
      (this as any).gl,
      (this as any).text,
      (this as any).font,
      (this as any).textColor
    );
    const geometry = new Plane((this as any).gl);
    const program = new Program((this as any).gl, {
      vertex: `
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform sampler2D tMap;
        varying vec2 vUv;
        void main() {
          vec4 color = texture2D(tMap, vUv);
          if (color.a < 0.1) discard;
          gl_FragColor = color;
        }
      `,
      uniforms: { tMap: { value: texture } },
      transparent: true,
    });
    (this as any).mesh = new Mesh((this as any).gl, { geometry, program });
    const aspect = width / height;
    const textHeight = (this as any).plane.scale.y * 0.15;
    const textWidth = textHeight * aspect;
    (this as any).mesh.scale.set(textWidth, textHeight, 1);
    (this as any).mesh.position.y = -(this as any).plane.scale.y * 0.5 - textHeight * 0.5 - 0.05;
    (this as any).mesh.setParent((this as any).plane);
  }
}

class Media {
  constructor({
    geometry,
    gl,
    image,
    index,
    length,
    renderer,
    scene,
    screen,
    text,
    viewport,
    bend,
    textColor,
    borderRadius = 0,
    font,
  }) {
    const t: any = this;
    t.extra = 0;
    t.geometry = geometry;
    t.gl = gl;
    t.image = image;
    t.index = index;
    t.length = length;
    t.renderer = renderer;
    t.scene = scene;
    t.screen = screen;
    t.text = text;
    t.viewport = viewport;
    t.bend = bend;
    t.textColor = textColor;
    t.borderRadius = borderRadius;
    t.font = font;
    t.createShader();
    t.createMesh();
    t.createTitle();
    t.onResize();
  }
  createShader() {
    const t: any = this;
    const texture = new Texture(t.gl, { generateMipmaps: true });
    t.program = new Program(t.gl, {
      depthTest: false,
      depthWrite: false,
      vertex: `
        precision highp float;
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform vec2 uImageSizes;
        uniform vec2 uPlaneSizes;
        uniform sampler2D tMap;
        uniform float uBorderRadius;
        varying vec2 vUv;
        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b;
          return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
        }
        void main() {
          vec2 ratio = vec2(
            min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
            min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
          );
          vec2 uv = vec2(
            vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
            vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
          );
          vec4 color = texture2D(tMap, uv);
          float d = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);
          float edgeSmooth = 0.002;
          float alpha = 1.0 - smoothstep(-edgeSmooth, edgeSmooth, d);
          gl_FragColor = vec4(color.rgb, alpha);
        }
      `,
      uniforms: {
        tMap: { value: texture },
        uPlaneSizes: { value: [0, 0] },
        uImageSizes: { value: [0, 0] },
        uSpeed: { value: 0 },
        uTime: { value: 100 * Math.random() },
        uBorderRadius: { value: t.borderRadius },
      },
      transparent: true,
    });
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = t.image;
    img.onload = () => {
      texture.image = img;
      t.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight];
    };
  }
  createMesh() {
    const t: any = this;
    t.plane = new Mesh(t.gl, { geometry: t.geometry, program: t.program });
    t.plane.setParent(t.scene);
  }
  createTitle() {
    const t: any = this;
    t.title = new Title({
      gl: t.gl,
      plane: t.plane,
      renderer: t.renderer,
      text: t.text,
      textColor: t.textColor,
      font: t.font,
    });
  }
  update(scroll, direction) {
    const t: any = this;
    t.plane.position.x = t.x - scroll.current - t.extra;
    const x = t.plane.position.x;
    const H = t.viewport.width / 2;
    if (t.bend === 0) {
      t.plane.position.y = 0;
      t.plane.rotation.z = 0;
    } else {
      const B_abs = Math.abs(t.bend);
      const R = (H * H + B_abs * B_abs) / (2 * B_abs);
      const effectiveX = Math.min(Math.abs(x), H);
      const arc = R - Math.sqrt(R * R - effectiveX * effectiveX);
      if (t.bend > 0) {
        t.plane.position.y = -arc;
        t.plane.rotation.z = -Math.sign(x) * Math.asin(effectiveX / R);
      } else {
        t.plane.position.y = arc;
        t.plane.rotation.z = Math.sign(x) * Math.asin(effectiveX / R);
      }
    }
    t.speed = scroll.current - scroll.last;
    t.program.uniforms.uTime.value += 0.04;
    t.program.uniforms.uSpeed.value = t.speed;
    const planeOffset = t.plane.scale.x / 2;
    const viewportOffset = t.viewport.width / 2;
    t.isBefore = t.plane.position.x + planeOffset < -viewportOffset;
    t.isAfter = t.plane.position.x - planeOffset > viewportOffset;
    if (direction === 'right' && t.isBefore) {
      t.extra -= t.widthTotal;
      t.isBefore = t.isAfter = false;
    }
    if (direction === 'left' && t.isAfter) {
      t.extra += t.widthTotal;
      t.isBefore = t.isAfter = false;
    }
  }
  onResize({ screen, viewport }: any = {}) {
    const t: any = this;
    if (screen) t.screen = screen;
    if (viewport) {
      t.viewport = viewport;
      if (t.plane.program.uniforms.uViewportSizes) {
        t.plane.program.uniforms.uViewportSizes.value = [t.viewport.width, t.viewport.height];
      }
    }
    t.scale = t.screen.height / 1500;
    t.plane.scale.y = (t.viewport.height * (900 * t.scale)) / t.screen.height;
    t.plane.scale.x = (t.viewport.width * (700 * t.scale)) / t.screen.width;
    t.plane.program.uniforms.uPlaneSizes.value = [t.plane.scale.x, t.plane.scale.y];
    t.padding = 2;
    t.width = t.plane.scale.x + t.padding;
    t.widthTotal = t.width * t.length;
    t.x = t.width * t.index;
  }
}

class App {
  constructor(
    container,
    {
      items,
      bend,
      textColor = '#ffffff',
      borderRadius = 0,
      font = 'bold 30px Figtree',
      scrollSpeed = 2,
      scrollEase = 0.05,
      fontUrl = '',
    }: any = {}
  ) {
    const t: any = this;
    document.documentElement.classList.remove('no-js');
    t.container = container;
    t.scrollSpeed = scrollSpeed;
    t.scroll = { ease: scrollEase, current: 0, target: 0, last: 0 };
    t.onCheckDebounce = debounce(t.onCheck.bind(t), 200);
    t.createRenderer();
    t.createCamera();
    t.createScene();
    t.onResize();
    t.createGeometry();
    t._initMedias = () => t.createMedias(items, bend, textColor, borderRadius, font);
    resolveFont(font, fontUrl).then((resolvedFont) => {
      if (t.destroyed) return;
      t.createMedias(items, bend, textColor, borderRadius, resolvedFont);
    });
    t.update();
    t.addEventListeners();
  }
  createRenderer() {
    const t: any = this;
    t.renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
    });
    t.gl = t.renderer.gl;
    t.gl.clearColor(0, 0, 0, 0);
    t.container.appendChild(t.gl.canvas);
  }
  createCamera() {
    const t: any = this;
    t.camera = new Camera(t.gl);
    t.camera.fov = 45;
    t.camera.position.z = 20;
  }
  createScene() {
    (this as any).scene = new Transform();
  }
  createGeometry() {
    (this as any).planeGeometry = new Plane((this as any).gl, {
      heightSegments: 50,
      widthSegments: 100,
    });
  }
  createMedias(items, bend = 1, textColor, borderRadius, font) {
    const t: any = this;
    const defaultItems = [
      { image: `https://picsum.photos/seed/1/800/600?grayscale`, text: 'Bridge' },
      { image: `https://picsum.photos/seed/2/800/600?grayscale`, text: 'Desk Setup' },
    ];
    const galleryItems = items && items.length ? items : defaultItems;
    t.mediasImages = galleryItems.concat(galleryItems);
    t.medias = t.mediasImages.map((data, index) => {
      return new Media({
        geometry: t.planeGeometry,
        gl: t.gl,
        image: data.image,
        index,
        length: t.mediasImages.length,
        renderer: t.renderer,
        scene: t.scene,
        screen: t.screen,
        text: data.text,
        viewport: t.viewport,
        bend,
        textColor,
        borderRadius,
        font,
      });
    });
  }
  onTouchDown(e) {
    const t: any = this;
    t.isDown = true;
    t.scroll.position = t.scroll.current;
    t.start = e.touches ? e.touches[0].clientX : e.clientX;
  }
  onTouchMove(e) {
    const t: any = this;
    if (!t.isDown) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const distance = (t.start - x) * (t.scrollSpeed * 0.025);
    t.scroll.target = t.scroll.position + distance;
  }
  onTouchUp() {
    const t: any = this;
    t.isDown = false;
    t.onCheck();
  }
  onWheel(e) {
    const t: any = this;
    const delta = e.deltaY || e.wheelDelta || e.detail;
    t.scroll.target += (delta > 0 ? t.scrollSpeed : -t.scrollSpeed) * 0.2;
    t.onCheckDebounce();
  }
  onKeyDown(e) {
    const t: any = this;
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        t.scroll.target += t.scrollSpeed * 5;
        t.onCheckDebounce();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        t.scroll.target -= t.scrollSpeed * 5;
        t.onCheckDebounce();
        break;
      case 'Home':
        e.preventDefault();
        t.scroll.target = 0;
        t.onCheckDebounce();
        break;
      default:
        break;
    }
  }
  onCheck() {
    const t: any = this;
    if (!t.medias || !t.medias[0]) return;
    const width = t.medias[0].width;
    const itemIndex = Math.round(Math.abs(t.scroll.target) / width);
    const item = width * itemIndex;
    t.scroll.target = t.scroll.target < 0 ? -item : item;
  }
  onResize() {
    const t: any = this;
    t.screen = {
      width: t.container.clientWidth,
      height: t.container.clientHeight,
    };
    t.renderer.setSize(t.screen.width, t.screen.height);
    t.camera.perspective({ aspect: t.screen.width / t.screen.height });
    const fov = (t.camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * t.camera.position.z;
    const width = height * t.camera.aspect;
    t.viewport = { width, height };
    if (t.medias) {
      t.medias.forEach((media) => media.onResize({ screen: t.screen, viewport: t.viewport }));
    }
  }
  update() {
    const t: any = this;
    t.scroll.current = lerp(t.scroll.current, t.scroll.target, t.scroll.ease);
    const direction = t.scroll.current > t.scroll.last ? 'right' : 'left';
    if (t.medias) {
      t.medias.forEach((media) => media.update(t.scroll, direction));
    }
    t.renderer.render({ scene: t.scene, camera: t.camera });
    t.scroll.last = t.scroll.current;
    t.raf = window.requestAnimationFrame(t.update.bind(t));
  }
  addEventListeners() {
    const t: any = this;
    t.boundOnResize = t.onResize.bind(t);
    t.boundOnWheel = t.onWheel.bind(t);
    t.boundOnTouchDown = t.onTouchDown.bind(t);
    t.boundOnTouchMove = t.onTouchMove.bind(t);
    t.boundOnTouchUp = t.onTouchUp.bind(t);
    t.boundOnKeyDown = t.onKeyDown.bind(t);

    window.addEventListener('resize', t.boundOnResize);
    t.container.addEventListener('wheel', t.boundOnWheel, { passive: true });
    t.container.addEventListener('mousedown', t.boundOnTouchDown);
    window.addEventListener('mousemove', t.boundOnTouchMove);
    window.addEventListener('mouseup', t.boundOnTouchUp);
    t.container.addEventListener('touchstart', t.boundOnTouchDown, { passive: true });
    window.addEventListener('touchmove', t.boundOnTouchMove, { passive: true });
    window.addEventListener('touchend', t.boundOnTouchUp);
    t.container.addEventListener('keydown', t.boundOnKeyDown);
  }
  destroy() {
    const t: any = this;
    t.destroyed = true;
    window.cancelAnimationFrame(t.raf);
    window.removeEventListener('resize', t.boundOnResize);
    t.container?.removeEventListener('wheel', t.boundOnWheel);
    t.container?.removeEventListener('mousedown', t.boundOnTouchDown);
    window.removeEventListener('mousemove', t.boundOnTouchMove);
    window.removeEventListener('mouseup', t.boundOnTouchUp);
    t.container?.removeEventListener('touchstart', t.boundOnTouchDown);
    window.removeEventListener('touchmove', t.boundOnTouchMove);
    window.removeEventListener('touchend', t.boundOnTouchUp);
    t.container?.removeEventListener('keydown', t.boundOnKeyDown);
    if (t.renderer && t.renderer.gl && t.renderer.gl.canvas?.parentNode) {
      t.renderer.gl.canvas.parentNode.removeChild(t.renderer.gl.canvas);
    }
  }
}

interface CircularGalleryProps {
  items?: { image: string; text: string }[];
  bend?: number;
  textColor?: string;
  borderRadius?: number;
  font?: string;
  fontUrl?: string;
  scrollSpeed?: number;
  scrollEase?: number;
}

export default function CircularGallery({
  items,
  bend = 3,
  textColor = '#ffffff',
  borderRadius = 0.05,
  font = 'bold 30px Figtree',
  fontUrl = '',
  scrollSpeed = 2,
  scrollEase = 0.05,
}: CircularGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const app = new App(containerRef.current, {
      items,
      bend,
      textColor,
      borderRadius,
      font,
      fontUrl,
      scrollSpeed,
      scrollEase,
    });
    return () => app.destroy();
  }, [items, bend, textColor, borderRadius, font, fontUrl, scrollSpeed, scrollEase]);

  return <div className="circular-gallery" ref={containerRef} tabIndex={0} />;
}
