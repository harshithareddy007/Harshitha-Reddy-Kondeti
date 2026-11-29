const noiseSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="128" height="128" filter="url(#grain)"/></svg>';

const noiseTexture = `url("data:image/svg+xml,${encodeURIComponent(noiseSvg)}")`;

export function Noise() {
  return (
    <div
      aria-hidden="true"
      className="noise-overlay"
      style={{ backgroundImage: noiseTexture }}
    />
  );
}
