// Shows the product photo when there is one, otherwise the drawn bag in the product's colour.
const isLight = (hex) => {
  const n = parseInt(String(hex).slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 215;
};

export default function BagArt({ p }) {
  if (p.image_url) return <img src={p.image_url} alt={p.name} loading="lazy" />;
  const color = /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#e8b9cf';
  return (
    <svg viewBox="0 0 240 240" role="img" aria-label={p.name} style={{ '--c': color, '--m': isLight(color) ? '#c58fa9' : '#ffffff' }}>
      <use href={'#' + p.shape} />
    </svg>
  );
}
