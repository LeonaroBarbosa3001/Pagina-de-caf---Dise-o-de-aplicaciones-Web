const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',
    use: { locale: 'es-CO', timezoneId: 'America/Bogota' },
});
