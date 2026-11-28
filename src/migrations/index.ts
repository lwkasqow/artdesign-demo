import * as migration_20261128_164504_initial from './20261128_164504_initial';
import * as migration_20261128_180400_impressum from './20261128_180400_impressum';

export const migrations = [
  {
    up: migration_20261128_164504_initial.up,
    down: migration_20261128_164504_initial.down,
    name: '20261128_164504_initial',
  },
  {
    up: migration_20261128_180400_impressum.up,
    down: migration_20261128_180400_impressum.down,
    name: '20261128_180400_impressum'
  },
];
