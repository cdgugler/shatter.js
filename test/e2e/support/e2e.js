import { addMatchImageSnapshotCommand } from '@simonsmith/cypress-image-snapshot/command';

// Keep snapshots in test/e2e/snapshots/<spec file>/ rather than repeating the spec path.
addMatchImageSnapshotCommand({
    e2eSpecDir: 'test/e2e/integration/',
});

import './commands';
