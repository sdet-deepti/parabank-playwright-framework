
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({

    // Test folder
    testDir: './tests',

    // Sequential execution
    fullyParallel: false,
    workers: 1,

    // Retry failed tests
    retries: 0,

    // Report configuration
    reporter: [
        ['list'],
        ['html', { open: 'never' }],
        ['json', { outputFile: 'test-results/results.json' }]
    ],

    // Browser configuration
    use: {

        // Application URL
        baseURL: 'https://parabank.parasoft.com/parabank/',

        // Browser settings
        // Headed locally so you can watch; headless on CI (no display on the runner).
        headless: !!process.env.CI,

        viewport: {
            width: 1920,
            height: 1080
        },

        // Screenshot configuration
        screenshot: 'only-on-failure',

        // Video configuration
        video: 'retain-on-failure',

        // Trace configuration
        trace: 'retain-on-failure',

        // Timeouts
        actionTimeout: 15000,
        navigationTimeout: 30000

    },

    // Test timeout
    timeout: 60000,

    // Assertion timeout
    expect: {
        timeout: 10000
    },

    // Browser project
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        }
    ]

});
