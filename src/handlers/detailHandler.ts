import { Actor } from 'apify';
import { ScraperInput, OutputData, SELECTORS } from '../config.js';

export async function handleReviews(
    context: any,
    input: ScraperInput,
    state: { extractedCount: number }
): Promise<void> {
    const { page, request, log } = context;

    log.info(`Extracting reviews from: ${request.url}`);

    if (input.maxItems && state.extractedCount >= input.maxItems) {
        log.info('Max items reached. Skipping extraction.');
        return;
    }

    try {
        await page.waitForSelector(SELECTORS.HOTEL_NAME, { timeout: 15000 });
    } catch (e) {
        log.warning(`Timeout waiting for hotel name on ${request.url}`);
    }

    const hotelName = await page.locator(SELECTORS.HOTEL_NAME).first().textContent().catch(() => '') || '';
    
    // Attempt to open the reviews modal or wait for reviews to load
    try {
        const reviewTab = await page.$(SELECTORS.REVIEWS_BUTTON);
        if (reviewTab) {
            await reviewTab.click();
            await page.waitForTimeout(3000);
        }
    } catch (e) {}

    // Wait for reviews to appear
    try {
        await page.waitForSelector(SELECTORS.REVIEW_BLOCK, { timeout: 15000 });
    } catch (e) {
        log.warning(`No reviews found or timeout on ${request.url}`);
    }

    let hasNextPage = true;

    while (hasNextPage && (!input.maxItems || state.extractedCount < input.maxItems)) {
        const reviewBlocks = page.locator(SELECTORS.REVIEW_BLOCK);
        const count = await reviewBlocks.count();
        
        for (let i = 0; i < count; i++) {
            if (input.maxItems && state.extractedCount >= input.maxItems) break;

            const block = reviewBlocks.nth(i);
            
            const reviewerName = await block.locator(SELECTORS.REVIEWER_NAME).first().textContent().catch(() => '') || '';
            const reviewerCountry = await block.locator(SELECTORS.REVIEWER_COUNTRY).first().textContent().catch(() => '') || '';
            const rating = await block.locator(SELECTORS.RATING).first().textContent().catch(() => '') || '';
            const reviewTitle = await block.locator(SELECTORS.REVIEW_TITLE).first().textContent().catch(() => '') || '';
            const positiveComment = await block.locator(SELECTORS.POSITIVE_COMMENT).first().textContent().catch(() => '') || '';
            const negativeComment = await block.locator(SELECTORS.NEGATIVE_COMMENT).first().textContent().catch(() => '') || '';
            const date = await block.locator(SELECTORS.DATE).first().textContent().catch(() => '') || '';

            const data: OutputData = {
                hotelUrl: request.url,
                hotelName: hotelName.trim(),
                reviewerName: reviewerName.trim(),
                reviewerCountry: reviewerCountry.trim(),
                rating: rating.replace(/\s+/g, '').trim(),
                reviewTitle: reviewTitle.trim(),
                positiveComment: positiveComment.trim(),
                negativeComment: negativeComment.trim(),
                date: date.trim(),
                scrapedAt: new Date().toISOString(),
            };

            if (data.reviewerName || data.reviewTitle || data.rating) {
                await Actor.pushData(data);
                await Actor.charge({ eventName: 'lead-extracted', count: 1 });
                state.extractedCount++;
                log.info(`✅ SAVED Review (${state.extractedCount}/${input.maxItems || 'unlimited'})`);
            }
        }

        if (input.maxItems && state.extractedCount >= input.maxItems) {
            hasNextPage = false;
            break;
        }

        // Try to go to next page of reviews
        try {
            const nextButton = await page.$(SELECTORS.PAGINATION_NEXT);
            if (nextButton) {
                const isDisabled = await nextButton.evaluate((el: any) => el.disabled || el.classList.contains('disabled'));
                if (!isDisabled) {
                    await nextButton.click();
                    await page.waitForTimeout(3000);
                    await page.waitForSelector(SELECTORS.REVIEW_BLOCK, { timeout: 10000 });
                } else {
                    hasNextPage = false;
                }
            } else {
                hasNextPage = false;
            }
        } catch (e) {
            hasNextPage = false;
        }
    }
}
