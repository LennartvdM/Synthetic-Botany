// A tree or two to hang leaves on. Not a page of the sketchbook: a bench for the foliage work.
(function () {
  const { tree } = Trees7, mesh = Fantastic.mesh;
  const level = Object.assign((x, y, z) => y, { level: true });
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
  const seed = q && q.get('seed') ? +q.get('seed') : 1;
  // sprout dials off the query, so the wood can be swept from the harness the way the foliage already is
  const w = {};
  for (const k of ['share', 'fall', 'reach', 'twig', 'tall', 'strands', 'every', 'spread', 'kink', 'up', 'first', 'wander'])
    if (q && q.get(k) !== null) w[k] = +q.get(k);
  // `company`: how close the tree's neighbours stand, 0 alone to 1 in a close stand. The foliage reads the
  // same number off the query. Here it is the wood's share of it: in a stand the trunk forks higher, its
  // limbs go up more than out, and they spread less. (The wood is grown inside a box of fixed height, so a
  // crowded tree is not taller here; it is the same height with more of it trunk. Height is the scene's.)
  const company = q && q.get('company') !== null ? +q.get('company') : 0.35;
  if (w.first === undefined) w.first = 0.25 + 0.35 * company;
  if (w.up === undefined) w.up = 0.4 + 0.4 * company;
  if (w.spread === undefined) w.spread = 1.3 - 0.45 * company;
  const S = [['foliage s' + seed, tree(Object.assign({ seed }, Trees.sprout(Object.assign({ share: 0.35, seed, ground: level }, w))))]];
  window.Fantastic = { fields: S.map((s) => s[1]), names: S.map((s) => s[0]), orbs: S.map((s) => s[1].orb), counts: S.map((s) => s[1].count),
    build: (i) => { const g = mesh(S[i][1], S[i][0], 0.011, 2.05), n = g.pos.length / 3; g.layer = new Uint8Array(n);
      for (let k = 0; k < n; k++) g.layer[k] = S[i][1].layerAt(g.pos[k * 3] - g.nrm[k * 3] * 0.004, g.pos[k * 3 + 1] - g.nrm[k * 3 + 1] * 0.004, g.pos[k * 3 + 2] - g.nrm[k * 3 + 2] * 0.004); return g; },
    mesh, kit: Fantastic.kit };
  window.__grown = S.map((s) => s[1].tree);
  window.__R0 = S.map((s) => s[1].recipe ? s[1].recipe.trunk[0][3] : 0.2);
})();
