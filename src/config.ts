export interface ScraperInput {
    startUrls: Array<{ url: string }>;
    maxItems?: number;
    proxyConfiguration?: {
        useApifyProxy?: boolean;
        apifyProxyGroups?: string[];
        apifyProxyCountry?: string;
    };
}

export interface OutputData {
    hotelUrl: string;
    hotelName: string;
    reviewerName: string;
    reviewerCountry: string;
    rating: string;
    reviewTitle: string;
    positiveComment: string;
    negativeComment: string;
    date: string;
    scrapedAt: string;
}

export const SELECTORS = {
    REVIEWS_BUTTON: 'button#show_reviews_tab, a.show_all_reviews_btn, #guest-reviews button',
    REVIEW_BLOCK: '.review_list_new_item_block, [data-testid="review-card"]',
    HOTEL_NAME: 'h2.pp-header__title, h2[data-testid="property-name"]',
    REVIEWER_NAME: '.bui-avatar-block__title, [data-testid="review-guest-name"]',
    REVIEWER_COUNTRY: '.bui-avatar-block__subtitle, [data-testid="review-guest-country"]',
    RATING: '.bui-review-score__badge, [data-testid="review-score"]',
    REVIEW_TITLE: '.c-review-block__title, [data-testid="review-title"]',
    POSITIVE_COMMENT: '.c-review__body--positive, [data-testid="review-positive-text"]',
    NEGATIVE_COMMENT: '.c-review__body--negative, [data-testid="review-negative-text"]',
    DATE: '.c-review-block__date, [data-testid="review-date"]',
    PAGINATION_NEXT: '.bui-pagination__next-arrow, a.pagenext, button[aria-label="Next page"]'
};

export const CONFIG = {
    MAX_RETRIES: 3,
    REQUEST_TIMEOUT: 60000,
    MAX_CONCURRENCY: 3,
};
