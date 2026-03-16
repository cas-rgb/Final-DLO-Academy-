const { chromium } = require('playwright');
const path = require('path');

const baseUrl = 'http://localhost:4173';
const qaCourseTitle = `Codex QA Publish Flow ${Date.now()}`;
const qaThumbnailUrl = 'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?auto=format&fit=crop&w=600&q=80';

async function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

async function expectVisible(locator, message) {
    await assert(await locator.isVisible(), message);
}

(async () => {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => {
            window.localStorage.removeItem('dlo-dev-facilitator-session');
            window.localStorage.removeItem('dlo-dev-facilitator-courses');
        });

        console.log(`Navigating to ${baseUrl}/facilitator/portal`);
        await page.goto(`${baseUrl}/facilitator/portal`, { waitUntil: 'networkidle' });
        await expectVisible(page.getByText('Facilitator Portal'), 'Facilitator login heading not visible.');
        await expectVisible(page.getByRole('button', { name: 'Access Backend' }), 'Login submit button not visible.');
        await expectVisible(page.getByRole('button', { name: 'Enter Local Facilitator Session' }), 'Local facilitator QA button not visible.');
        await assert(await page.getByText('Quick Demo Access').count() === 0, 'Quick Demo Access should not be present.');
        await page.screenshot({ path: path.join(__dirname, 'debug_login.png'), fullPage: true });

        console.log('Checking route guard for facilitator dashboard...');
        await page.goto(`${baseUrl}/facilitator/dashboard`, { waitUntil: 'networkidle' });
        await assert(page.url().includes('/facilitator/portal'), 'Unauthenticated dashboard access did not redirect to facilitator portal.');

        console.log('Checking route guard for facilitator analytics...');
        await page.goto(`${baseUrl}/facilitator/analytics`, { waitUntil: 'networkidle' });
        await assert(page.url().includes('/facilitator/portal'), 'Unauthenticated analytics access did not redirect to facilitator portal.');

        console.log('Checking route guard for course editor...');
        await page.goto(`${baseUrl}/facilitator/course-editor`, { waitUntil: 'networkidle' });
        await assert(page.url().includes('/facilitator/portal'), 'Unauthenticated course editor access did not redirect to facilitator portal.');

        console.log('Starting local facilitator QA session...');
        await page.goto(`${baseUrl}/facilitator/portal`, { waitUntil: 'networkidle' });
        await page.getByRole('button', { name: 'Enter Local Facilitator Session' }).click();
        await page.waitForURL('**/facilitator/dashboard', { timeout: 20000 });
        await page.waitForTimeout(3000);
        console.log(`Post-login URL: ${page.url()}`);
        await page.screenshot({ path: path.join(__dirname, 'debug_dashboard.png'), fullPage: true });
        await expectVisible(page.getByText('Facilitator Studio'), 'Facilitator dashboard did not load after local login.');

        console.log('Creating a new course draft...');
        await page.getByRole('button', { name: 'New Course' }).click();
        await page.waitForURL('**/facilitator/course-editor', { timeout: 20000 });
        await page.waitForLoadState('networkidle');
        await page.locator('input[placeholder="Enter Catchy Title..."]').first().waitFor({ state: 'visible', timeout: 20000 });
        await expectVisible(page.getByText('AI Status'), 'AI status card not visible in the editor.');
        await expectVisible(page.getByText('Gemini features are currently unavailable. Add a valid GEMINI_API_KEY or VITE_GEMINI_API_KEY to enable AI authoring tools.'), 'AI unavailable status message not visible in the editor.');
        await assert(await page.locator('button:has-text("AI Course Outline")').first().isDisabled(), 'AI outline button should be disabled without a Gemini API key.');
        await assert(await page.locator('button:has-text("AI Magic")').first().isDisabled(), 'AI summary button should be disabled without a Gemini API key.');
        await assert(await page.locator('button:has-text("AI Generate")').first().isDisabled(), 'AI thumbnail button should be disabled without a Gemini API key.');
        await page.getByRole('button', { name: 'Bulk Import Preview' }).click();
        const bulkImportModal = page.locator('div.fixed.inset-0').last();
        await expectVisible(bulkImportModal.getByText('Bulk Import Preview').last(), 'Bulk import preview modal did not open.');
        const fileInput = bulkImportModal.locator('input[type="file"]');
        await fileInput.setInputFiles({
            name: 'qa-outline.txt',
            mimeType: 'text/plain',
            buffer: Buffer.from('QA bulk import content for starter module generation.')
        });
        await bulkImportModal.getByRole('button', { name: 'Create Starter Modules' }).click();
        await bulkImportModal.getByText('Review Starter Modules').waitFor({ state: 'visible', timeout: 15000 });
        await bulkImportModal.getByRole('button', { name: 'Add to Course' }).click();
        await expectVisible(page.getByText('Successfully imported 3 modules!'), 'Bulk import did not add starter modules to the course.');
        await expectVisible(page.getByText('Introduction to qa-outline').first(), 'Imported starter module title was not visible in the curriculum.');
        await expectVisible(page.getByText('Strategy & Implementation').first(), 'Second imported starter module was not visible in the curriculum.');
        await expectVisible(page.getByText('Quick Knowledge Check').first(), 'Interactive starter module was not visible in the curriculum.');
        await page.getByRole('button', { name: 'Course Info' }).click();

        await page.getByPlaceholder('Enter Catchy Title...').fill(qaCourseTitle);
        await page.getByPlaceholder('Briefly explain what students will learn...').fill('A local QA publishing flow course used to verify facilitator authoring, readiness checks, and LMS visibility.');
        await page.locator('input[value="BookOpenIcon"]').fill(qaThumbnailUrl);

        await page.getByRole('button', { name: 'MARKETING' }).click();
        await assert(await page.locator('button:has-text("AUTO-OPTIMIZE")').first().isDisabled(), 'SEO auto-optimize should be disabled without a Gemini API key.');
        await page.getByRole('button', { name: 'GENERAL' }).click();

        await page.getByRole('button', { name: 'Text Lesson' }).click();
        await page.getByPlaceholder('Module Title...').fill('QA Lesson 1');
        await assert(await page.locator('button:has-text("AI Tools")').first().isDisabled(), 'Module AI tools button should be disabled without a Gemini API key.');
        await page.getByPlaceholder('Write your lesson content here...').fill('This module exists to verify that a facilitator can create learner-ready content, publish it, and open the learner view successfully.');

        await page.getByRole('button', { name: 'Video Lesson' }).click();
        await page.getByPlaceholder('Module Title...').fill('QA Video Lesson');
        await assert(await page.locator('button:has-text("AI Video")').first().isDisabled(), 'AI Video should be disabled without a Gemini API key.');
        await assert(await page.locator('button:has-text("AI Interaction Suggestions")').first().isDisabled(), 'AI interaction suggestions should be disabled without a Gemini API key.');

        await page.getByRole('button', { name: 'Podcast' }).click();
        await page.getByPlaceholder('Module Title...').fill('QA Podcast Lesson');
        await assert(await page.locator('button:has-text("Write Script")').first().isDisabled(), 'Podcast script generation should be disabled without a Gemini API key.');
        await page.getByPlaceholder('The conversational podcast script will appear here...').fill('Host A: Welcome to the QA demo podcast. Host B: This script enables the sample audio action.');
        const sampleAudioButton = page.locator('button:has-text("Generate Sample Audio")').first();
        await assert(!(await sampleAudioButton.isDisabled()), 'Generate Sample Audio should remain available as a demo action.');
        await sampleAudioButton.click();
        await page.getByText('Sample Podcast Audio').waitFor({ state: 'visible', timeout: 10000 });
        await assert(await page.locator('audio').first().count() > 0, 'Sample podcast audio player did not appear.');

        await page.getByRole('button', { name: 'Avatar Presenter (Demo)' }).click();
        await page.getByPlaceholder('Module Title...').fill('QA Avatar Lesson');
        await assert(await page.locator('button:has-text("AI Script")').first().isDisabled(), 'Avatar AI script generation should be disabled without a Gemini API key.');
        await page.getByPlaceholder('Write what you want Jada to say...').fill('Hello learner. This manual script enables the demo avatar render action.');
        const renderAvatarButton = page.locator('button:has-text("Render Demo Avatar")').first();
        await assert(!(await renderAvatarButton.isDisabled()), 'Render Demo Avatar should remain available as a demo action.');
        await renderAvatarButton.click();
        await page.getByText('Initializing Avatar rendering engine...').waitFor({ state: 'visible', timeout: 5000 });

        await page.getByRole('button', { name: 'Interactive Quiz' }).click();
        await page.getByPlaceholder('Module Title...').fill('QA Interactive Lesson');
        await assert(await page.locator('button:has-text("Generate")').first().isDisabled(), 'Interactive quiz generation should be disabled without a Gemini API key.');

        await page.getByRole('button', { name: 'Flashcards' }).click();
        await page.getByPlaceholder('Module Title...').fill('QA Flashcard Lesson');
        await assert(await page.locator('button:has-text("Generate Flashcards")').first().isDisabled(), 'Flashcard generation should be disabled without a Gemini API key.');

        await page.getByRole('button', { name: 'Text Lesson' }).first().click();
        await page.getByPlaceholder('Module Title...').fill('QA Lesson 1');

        console.log('Publishing the course to the LMS...');
        await page.getByRole('button', { name: 'Publish to LMS' }).click();
        await page.waitForURL('**/facilitator/dashboard', { timeout: 20000 });
        await expectVisible(page.getByText(qaCourseTitle), 'Published course was not visible on the facilitator dashboard.');

        const courseCard = page.locator('div.bg-white').filter({ hasText: qaCourseTitle }).first();
        await expectVisible(courseCard.getByText('Live').first(), 'Published course is not marked live on the dashboard.');
        await expectVisible(courseCard.getByText('Ready 5/5'), 'Published course did not meet all readiness checks on the dashboard.');

        console.log('Verifying course persistence after reload...');
        await page.reload({ waitUntil: 'networkidle' });
        await expectVisible(page.getByText(qaCourseTitle), 'Published course did not persist after dashboard reload.');

        console.log('Opening learner view for the published course...');
        await courseCard.getByRole('button', { name: /View as Student/i }).click();
        await page.waitForURL(/\/course\//, { timeout: 20000 });
        await expectVisible(page.getByText(qaCourseTitle), 'Learner course view did not open for the published course.');

        console.log('Verifying LMS dashboard visibility as learner...');
        await page.evaluate(() => {
            window.localStorage.removeItem('dlo-dev-facilitator-session');
        });
        await page.goto(`${baseUrl}/login`, { waitUntil: 'networkidle' });
        await expectVisible(page.getByText('Student Portal'), 'Student login page did not load.');
        await expectVisible(page.getByRole('button', { name: 'Enter Local Learner Session' }), 'Local learner QA button not visible.');
        await page.getByRole('button', { name: 'Enter Local Learner Session' }).click();
        await page.waitForURL('**/dashboard', { timeout: 20000 });
        await page.waitForLoadState('networkidle');
        await page.locator('h3', { hasText: qaCourseTitle }).first().waitFor({ state: 'visible', timeout: 20000 });

        console.log('Facilitator publish flow and LMS visibility passed.');
    } catch (error) {
        console.error('Verification failed:', error);
        console.error(`Last URL: ${page.url()}`);
        try {
            await page.screenshot({ path: path.join(__dirname, 'debug_failure.png'), fullPage: true });
        } catch {}
        process.exitCode = 1;
    } finally {
        await browser.close();
    }
})();
