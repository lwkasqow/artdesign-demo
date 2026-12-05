import * as migration_20261128_164504_initial from './20261128_164504_initial';
import * as migration_20261128_180400_impressum from './20261128_180400_impressum';
import * as migration_20261205_140659_post_modified_at from './20261205_140659_post_modified_at';

export const migrations = [
  {
    up: migration_20261128_164504_initial.up,
    down: migration_20261128_164504_initial.down,
    name: '20261128_164504_initial',
  },
  {
    up: migration_20261128_180400_impressum.up,
    down: migration_20261128_180400_impressum.down,
    name: '20261128_180400_impressum',
  },
  {
    up: migration_20261205_140659_post_modified_at.up,
    down: migration_20261205_140659_post_modified_at.down,
    name: '20261205_140659_post_modified_at'
  },
];
