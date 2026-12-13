const { defineConfig } = require('cypress');
const { addMatchImageSnapshotPlugin } = require('@simonsmith/cypress-image-snapshot/plugin');

module.exports = defineConfig({
    fixturesFolder: 'test/e2e/fixtures',
    screenshotsFolder: 'test/e2e/screenshots',
    videosFolder: 'test/e2e/videos',
    video: false,
    e2e: {
        baseUrl: 'http://localhost:8080',
        specPattern: 'test/e2e/integration/**/*.spec.js',
        supportFile: 'test/e2e/support/e2e.js',
        setupNodeEvents(on) {
            addMatchImageSnapshotPlugin(on);
        },
    },
});
