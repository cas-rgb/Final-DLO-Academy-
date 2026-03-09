const { chromium } = require('playwright');
const path = require('path');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    try {
        console.log("Navigating to http://localhost:3000/facilitator/portal");
        await page.goto('http://localhost:3000/facilitator/portal', { waitUntil: 'networkidle' });

        console.log("Taking screenshot of Facilitator Login...");
        await page.screenshot({ path: path.join(__dirname, 'debug_login.png'), fullPage: true });

        console.log("Clicking 'Quick Demo Access'...");
        await page.click('button:has-text("Quick Demo Access")');

        console.log("Waiting for network idle after login...");
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);

        console.log("Current URL:", page.url());

        console.log("Taking screenshot of Facilitator Dashboard...");
        await page.screenshot({ path: path.join(__dirname, 'facilitator_dashboard.png'), fullPage: true });

        console.log("Navigating to /facilitator/analytics...");
        await page.goto('http://localhost:3000/facilitator/analytics', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);

        console.log("Taking screenshot of Student Analytics...");
        await page.screenshot({ path: path.join(__dirname, 'student_analytics.png'), fullPage: true });

        console.log("Navigating to /facilitator/course-editor...");
        await page.goto('http://localhost:3000/facilitator/course-editor', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);

        console.log("Taking screenshot of Course Editor...");
        await page.screenshot({ path: path.join(__dirname, 'course_editor.png'), fullPage: true });

        console.log("Success! Screenshots saved in verification directory.");

    } catch (e) {
        console.error("Test failed:", e);
    } finally {
        await browser.close();
    }
})();
