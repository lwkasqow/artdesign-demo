import * as migration_20261128_164504_initial from './20261128_164504_initial';

export const migrations = [
  {
    up: migration_20261128_164504_initial.up,
    down: migration_20261128_164504_initial.down,
    name: '20261128_164504_initial'
  },
];
