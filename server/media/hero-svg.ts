/**
 * Homepage presentation of the animated CONNECTION LAND wordmark (the SVG picked in
 * Admin › Content › Homepage › Hero). The file in the Media Library is never changed;
 * these edits only apply to `?presentation=hero`, and only when the SVG has the
 * wordmark's own structure. Any other SVG is returned untouched.
 *
 * Owner brief (Dec 2026): calmer light so the word leads — beams about 55–60% softer,
 * less glow around the letters, a crisp silver/chrome face instead of a blue haze,
 * and a word that stays readable through the whole animation loop.
 */

const MARKERS = ['<g id="cl-lasers"', 'id="cl-ch"', 'id="cl-wf"'];

/** True when the SVG is the CONNECTION LAND wordmark this presentation was made for. */
export function isConnectionLandWordmark(source: string) {
  return MARKERS.every((marker) => source.includes(marker));
}

/** Replaces one linear/radial gradient definition by id, keeping its attributes. */
function replaceGradientStops(source: string, id: string, stops: string) {
  const pattern = new RegExp(`(<(linearGradient|radialGradient) id="${id}"[^>]*>)[\\s\\S]*?(</\\2>)`);
  return source.replace(pattern, (_match, open: string, _tag: string, close: string) => `${open}${stops}${close}`);
}

export function refineConnectionLandWordmark(input: string) {
  if (!isConnectionLandWordmark(input) || input.includes('data-hero-refined')) return input;
  let source = input;

  // Light beams: the whole laser fan at ~40% (group opacity multiplies the beams' own flicker).
  source = source.replace('<g id="cl-lasers"', '<g id="cl-lasers" opacity=".4"');
  // The sweeping spotlight that crossed the word and washed out its middle.
  source = source.replace('<g class="cl-sw">', '<g class="cl-sw" opacity=".35">');
  // Background haze behind the word.
  source = replaceGradientStops(source, 'cl-hzg', '<stop offset="0" stop-color="#2a7dff" stop-opacity=".12"/><stop offset="1" stop-color="#2a7dff" stop-opacity="0"/>');

  // Glow around the letters (pre-baked glow tiles) a little lower.
  source = source.replace(/<use href="#(cl-G\d+)"\/>/g, '<use href="#$1" opacity=".55"/>');

  // Chrome face: bright silver with a thin, mid-grey horizon so the middle of the
  // letters no longer sinks into the dark background.
  source = replaceGradientStops(
    source,
    'cl-ch',
    '<stop offset="0" stop-color="#ffffff"/><stop offset=".2" stop-color="#f1f5f8"/><stop offset=".43" stop-color="#b7c1c9"/><stop offset=".49" stop-color="#6e7a85"/><stop offset=".53" stop-color="#dbe3ea"/><stop offset=".74" stop-color="#ffffff"/><stop offset="1" stop-color="#a3afb9"/>',
  );
  // Cyan tint over the face almost removed: silver first, blue only as an accent.
  source = replaceGradientStops(
    source,
    'cl-ti',
    '<stop offset="0" stop-color="#2a8cff" stop-opacity="0"/><stop offset=".5" stop-color="#4aa3ff" stop-opacity=".05"/><stop offset="1" stop-color="#2a8cff" stop-opacity="0"/>',
  );
  // Crisp silver rim around each letter.
  source = replaceGradientStops(
    source,
    'cl-ed',
    '<stop offset="0" stop-color="#dfe8f0"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe8f0"/>',
  );
  // Extruded depth in deep electric blue: the accent colour, kept dark.
  source = replaceGradientStops(
    source,
    'cl-ex',
    '<stop offset="0" stop-color="#1557c8"/><stop offset=".5" stop-color="#1e74e8"/><stop offset="1" stop-color="#061a3d"/>',
  );

  // The steady copy of the word under the animation: strong enough that the word
  // reads at every moment of the loop, while the shatter still plays over it.
  source = source.replace(
    /(<use fill="url\(#cl-ch\)") fill-opacity="\.2"(.*?)stroke-opacity="\.24"(.*?href="#cl-wf"\/>)/,
    '$1 fill-opacity=".85"$2stroke-opacity=".8"$3',
  );

  return source.replace('<svg ', '<svg data-hero-refined="1" ');
}
