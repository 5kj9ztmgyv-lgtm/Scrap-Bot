// Forward distance and lateral offsets are in road units. The road spans -210..210.
// Distances on the child-facing gauge are meters. Timing is in seconds.
export const route = {
  length: 8040, edge: 179, pickup: 2.65, tow: 2.05,
  near: 12, cruiseGap: 15, caution: 22, range: 28,
  impact: 5.1, stun: .94, shield: 1.6, brake: .35, boost: .19,
  warningInterval: 2.5, cartLead: 405,
  gravel: [[1780, 2970], [4850, 5670], [6680, 7350]]
}
export const speeds = {
  // pace = ship and neutral scroll speed. assist = automatic catch-up in m/s.
  Slow:   {pace:142, steer:202, assist:1.85, delay:1.15, grace:8.0},
  Normal: {pace:172, steer:231, assist:1.75, delay:1.35, grace:6.5},
  Fast:   {pace:206, steer:264, assist:1.65, delay:1.45, grace:5.5}
}
// Half sizes of the solid center of each sprite. Keep corners forgiving.
export const bounds = {car:[49,26], scrap:[42,24], barrel:[21,21], box:[27,23], cart:[31,19]}
// Each row: distance, then [kind, x]. Carts have a third value, their end x.
// Carts move across part of a row during the approach, leaving one side open.
export const rows = [
  [910,  ['scrap',-137], ['barrel',151]],
  [1340, ['car',-48], ['box',-160]],
  [1760, ['scrap',130], ['barrel',44]],
  [2150, ['cart',-174,30]],
  [2540, ['box',151], ['car',36]],
  [2940, ['scrap',-126], ['box',-28], ['barrel',155]],
  [3350, ['cart',178,-46]],
  [3740, ['barrel',-154], ['car',90]],
  [4110, ['car',-84], ['box',12]],
  [4490, ['scrap',138], ['scrap',20]],
  [4870, ['cart',-171,52]],
  [5250, ['barrel',-160], ['car',15], ['box',137]],
  [5640, ['box',-143], ['scrap',-43]],
  [6000, ['car',116], ['barrel',19]],
  [6360, ['cart',178,-26]],
  [6720, ['scrap',-130], ['barrel',-38], ['box',155]],
  [7090, ['car',88], ['box',-158]],
  [7460, ['box',-123], ['scrap',-6]]
]
