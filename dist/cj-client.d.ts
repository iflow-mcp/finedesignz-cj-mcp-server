interface CjCredentials {
    personalAccessToken: string;
    companyCid: string;
}
export declare function setCredentials(creds: CjCredentials): void;
export declare function getCredentials(): CjCredentials | null;
export declare function isAuthenticated(): boolean;
export declare function getPublisherCommissions(params: {
    forPublishers: string[];
    sincePostingDate?: string;
    beforePostingDate?: string;
    sinceEventDate?: string;
    beforeEventDate?: string;
    sinceLockingDate?: string;
    beforeLockingDate?: string;
    sinceCommissionId?: string;
    commissionIds?: string[];
    adIds?: string[];
    websiteIds?: string[];
    advertiserIds?: string[];
    actionStatuses?: string[];
    actionTypes?: string[];
}): Promise<unknown>;
export declare function getAdvertiserCommissions(params: {
    forAdvertisers: string[];
    sincePostingDate?: string;
    beforePostingDate?: string;
    sinceEventDate?: string;
    beforeEventDate?: string;
    sinceLockingDate?: string;
    beforeLockingDate?: string;
    sinceCommissionId?: string;
    commissionIds?: string[];
    adIds?: string[];
    websiteIds?: string[];
    publisherIds?: string[];
    actionStatuses?: string[];
    actionTypes?: string[];
}): Promise<unknown>;
export declare function getProgramTerms(params: {
    publisherId: string;
    advertiserIds?: string[];
}): Promise<unknown>;
export declare function getPromotionalProperties(params: {
    companyId: string;
}): Promise<unknown>;
export declare function createPromotionalProperty(params: {
    companyId: string;
    name: string;
    type: string;
    primaryUrl: string;
    categories?: string[];
    promotionTypes?: string[];
}): Promise<unknown>;
export declare function updatePromotionalProperty(params: {
    id: string;
    companyId: string;
    name?: string;
    primaryUrl?: string;
    categories?: string[];
    promotionTypes?: string[];
}): Promise<unknown>;
export declare function upsertAndEnrollPublisher(params: {
    techPartnerId: string;
    email: string;
    name: string;
    websiteUrl: string;
    advertiserIds: string[];
    additionalFields?: Record<string, string>;
}): Promise<unknown>;
export declare function createOrders(params: {
    advertiserId: string;
    orders: Array<{
        orderId: string;
        eventDate: string;
        actionTrackerId: string;
        cjEvent?: string;
        currency: string;
        amount: number;
        discount?: number;
        couponCode?: string;
        items?: Array<{
            sku: string;
            quantity: number;
            unitPrice: number;
            discount?: number;
        }>;
    }>;
    testMode?: boolean;
}): Promise<unknown>;
export declare function restateOrders(params: {
    advertiserId: string;
    orders: Array<{
        orderId: string;
        eventDate: string;
        currency: string;
        amount: number;
        discount?: number;
        couponCode?: string;
        items?: Array<{
            sku: string;
            quantity: number;
            unitPrice: number;
            discount?: number;
        }>;
    }>;
    testMode?: boolean;
}): Promise<unknown>;
export declare function cancelOrders(params: {
    advertiserId: string;
    orderIds: string[];
    testMode?: boolean;
}): Promise<unknown>;
export declare function searchProducts(params: {
    publisherId: string;
    keywords?: string;
    advertiserIds?: string[];
    categoryIds?: string[];
    currency?: string;
    partnerStatus?: string;
    lowPrice?: number;
    highPrice?: number;
    country?: string;
    serviceableArea?: string;
    upcs?: string[];
    pageNumber?: number;
    recordsPerPage?: number;
}): Promise<unknown>;
export declare function lookupAdvertisers(params: {
    advertiserIds?: string;
    keywords?: string;
    advertiserName?: string;
    category?: string;
    pageNumber?: string;
    recordsPerPage?: string;
}): Promise<string>;
export declare function lookupPublishers(params: {
    cid?: string;
    pid?: string;
    url?: string;
    publisherName?: string;
    country?: string;
    specialIncentive?: string;
    pageNumber?: string;
    recordsPerPage?: string;
}): Promise<string>;
export declare function searchLinks(params: {
    websiteId?: string;
    advertiserIds?: string;
    keywords?: string;
    category?: string;
    linkType?: string;
    promotionType?: string;
    promotionStartDate?: string;
    promotionEndDate?: string;
    pageNumber?: string;
    recordsPerPage?: string;
    language?: string;
    allowDeepLinking?: string;
    eventName?: string;
    linkId?: string;
    lastUpdated?: string;
    crossDeviceOnly?: string;
    mobileAppDownload?: string;
    mobileOptimized?: string;
    targetedCountry?: string;
}): Promise<string>;
export declare function getLegacyCommissions(params: {
    dateType: string;
    startDate?: string;
    endDate?: string;
    cids?: string;
    actionTypes?: string;
    aids?: string;
    actionStatus?: string;
    commissionId?: string;
    websiteIds?: string;
}): Promise<string>;
export declare function getLegacyItemDetail(params: {
    originalActionIds: string;
}): Promise<string>;
export {};
//# sourceMappingURL=cj-client.d.ts.map