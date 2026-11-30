import html from './bag-defs';

// Shared SVG shapes (box, tote, hobo, bucket) used by every product that has no photo yet.
export default function BagDefs() {
  return <div aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0 }} dangerouslySetInnerHTML={{ __html: html }} />;
}
