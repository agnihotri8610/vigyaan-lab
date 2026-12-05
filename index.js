import * as mirror from './spherical-mirrors.js';
import * as slab from './glass-slab-refraction.js';
import * as lens from './lens-lab.js';
import * as eye from './human-eye-defects.js';
import * as prism from './prism-dispersion.js';
import * as ohm from './ohms-law.js';
import * as wire from './wire-resistance.js';
import * as circuit from './series-parallel-circuits.js';
import * as heating from './heating-effect-power.js';
import * as magnet from './magnetic-field-current.js';

export const SIM_MODULES = {
  'spherical-mirrors': mirror,
  'glass-slab-refraction': slab,
  'lens-lab': lens,
  'human-eye-defects': eye,
  'prism-dispersion': prism,
  'ohms-law': ohm,
  'wire-resistance': wire,
  'series-parallel-circuits': circuit,
  'heating-effect-power': heating,
  'magnetic-field-current': magnet
};
