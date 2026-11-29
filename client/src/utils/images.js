const BASE = 'https://images.unsplash.com/photo-';
const PRODUCTOS = '/productos/';

export function isCutout(url) {
  return Boolean(url) && url.startsWith(PRODUCTOS);
}

export function unsplash(id, width = 1200) {
  return `${BASE}${id}?auto=format&fit=crop&w=${width}&q=75`;
}

export const IMAGES = {
  hero: '1618221195710-dd6b41faaea6',
  banner: '1631679706909-1844bbd07221',
  contact: '1600210492486-724fe5c67fb0',
  auth: '1586023492125-27b2c045efd7',
};

const CATEGORY_IMAGES = {
  sillones: `${PRODUCTOS}butaca-mendoza.webp`,
  sofas: `${PRODUCTOS}sofa-patagonia.webp`,
  mesas: `${PRODUCTOS}mesa-comedor-pampa.webp`,
  sillas: `${PRODUCTOS}sillas-cordoba.webp`,
  escritorios: `${PRODUCTOS}escritorio-costa.webp`,
  almacenamiento: `${PRODUCTOS}aparador-uspallata.webp`,
};

const FALLBACK_CATEGORY_IMAGES = [
  `${PRODUCTOS}biblioteca-recoleta.webp`,
  `${PRODUCTOS}sillon-copacabana.webp`,
  `${PRODUCTOS}mesa-de-noche-aconcagua.webp`,
];

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function categoryImage(name, index = 0) {
  return (
    CATEGORY_IMAGES[normalize(name)] ??
    FALLBACK_CATEGORY_IMAGES[index % FALLBACK_CATEGORY_IMAGES.length]
  );
}
