// CJ.com (Commission Junction) API Client
// Supports both GraphQL and REST APIs
let credentials = null;
export function setCredentials(creds) {
    credentials = creds;
}
export function getCredentials() {
    return credentials;
}
export function isAuthenticated() {
    return credentials !== null;
}
function requireCredentials() {
    if (!credentials) {
        throw new Error("Not authenticated. Use 'cj_set_credentials' first with your Personal Access Token and Company CID.");
    }
    return credentials;
}
// ============================================
// GraphQL Helper
// ============================================
async function graphql(endpoint, query) {
    const creds = requireCredentials();
    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${creds.personalAccessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`CJ GraphQL error ${response.status}: ${text}`);
    }
    const json = (await response.json());
    if (json.errors) {
        throw new Error(`CJ GraphQL errors: ${JSON.stringify(json.errors)}`);
    }
    return json.data;
}
// ============================================
// REST Helper (returns XML as string)
// ============================================
async function restGet(endpoint, params) {
    const creds = requireCredentials();
    const url = new URL(endpoint);
    url.searchParams.set("requestor-cid", creds.companyCid);
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "") {
            url.searchParams.set(key, value);
        }
    }
    const response = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${creds.personalAccessToken}` },
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`CJ REST error ${response.status}: ${text}`);
    }
    return response.text();
}
// ============================================
// Commission Detail GraphQL API
// https://commissions.api.cj.com/query
// ============================================
const COMMISSIONS_ENDPOINT = "https://commissions.api.cj.com/query";
const COMMISSION_FIELDS = `
  count
  payloadComplete
  maxCommissionId
  records {
    actionTrackerName
    actionTrackerId
    actionTrackerType
    actionStatus
    advertiserId
    advertiserName
    commissionId
    orderId
    original
    postingDate
    eventDate
    lockingDate
    pubCommissionAmountUsd
    pubCommissionAmountPubCurrency
    saleAmountUsd
    saleAmountPubCurrency
    currency
    country
    coupon
    cjEvent
    isCrossDevice
    websiteId
    websiteName
    items {
      quantity
      sku
      unitPrice
      discount
      perItemSaleAmountPubCurrency
      totalCommissionPubCurrency
    }
  }
`;
export async function getPublisherCommissions(params) {
    const args = [`forPublishers: ${JSON.stringify(params.forPublishers)}`];
    if (params.sincePostingDate)
        args.push(`sincePostingDate: "${params.sincePostingDate}"`);
    if (params.beforePostingDate)
        args.push(`beforePostingDate: "${params.beforePostingDate}"`);
    if (params.sinceEventDate)
        args.push(`sinceEventDate: "${params.sinceEventDate}"`);
    if (params.beforeEventDate)
        args.push(`beforeEventDate: "${params.beforeEventDate}"`);
    if (params.sinceLockingDate)
        args.push(`sinceLockingDate: "${params.sinceLockingDate}"`);
    if (params.beforeLockingDate)
        args.push(`beforeLockingDate: "${params.beforeLockingDate}"`);
    if (params.sinceCommissionId)
        args.push(`sinceCommissionId: "${params.sinceCommissionId}"`);
    if (params.commissionIds?.length)
        args.push(`commissionIds: ${JSON.stringify(params.commissionIds)}`);
    if (params.adIds?.length)
        args.push(`adIds: ${JSON.stringify(params.adIds)}`);
    if (params.websiteIds?.length)
        args.push(`websiteIds: ${JSON.stringify(params.websiteIds)}`);
    if (params.advertiserIds?.length)
        args.push(`advertiserIds: ${JSON.stringify(params.advertiserIds)}`);
    if (params.actionStatuses?.length)
        args.push(`actionStatuses: ${JSON.stringify(params.actionStatuses)}`);
    if (params.actionTypes?.length)
        args.push(`actionTypes: ${JSON.stringify(params.actionTypes)}`);
    const query = `{ publisherCommissions(${args.join(", ")}) { ${COMMISSION_FIELDS} } }`;
    return graphql(COMMISSIONS_ENDPOINT, query);
}
export async function getAdvertiserCommissions(params) {
    const args = [`forAdvertisers: ${JSON.stringify(params.forAdvertisers)}`];
    if (params.sincePostingDate)
        args.push(`sincePostingDate: "${params.sincePostingDate}"`);
    if (params.beforePostingDate)
        args.push(`beforePostingDate: "${params.beforePostingDate}"`);
    if (params.sinceEventDate)
        args.push(`sinceEventDate: "${params.sinceEventDate}"`);
    if (params.beforeEventDate)
        args.push(`beforeEventDate: "${params.beforeEventDate}"`);
    if (params.sinceLockingDate)
        args.push(`sinceLockingDate: "${params.sinceLockingDate}"`);
    if (params.beforeLockingDate)
        args.push(`beforeLockingDate: "${params.beforeLockingDate}"`);
    if (params.sinceCommissionId)
        args.push(`sinceCommissionId: "${params.sinceCommissionId}"`);
    if (params.commissionIds?.length)
        args.push(`commissionIds: ${JSON.stringify(params.commissionIds)}`);
    if (params.adIds?.length)
        args.push(`adIds: ${JSON.stringify(params.adIds)}`);
    if (params.websiteIds?.length)
        args.push(`websiteIds: ${JSON.stringify(params.websiteIds)}`);
    if (params.publisherIds?.length)
        args.push(`publisherIds: ${JSON.stringify(params.publisherIds)}`);
    if (params.actionStatuses?.length)
        args.push(`actionStatuses: ${JSON.stringify(params.actionStatuses)}`);
    if (params.actionTypes?.length)
        args.push(`actionTypes: ${JSON.stringify(params.actionTypes)}`);
    const query = `{ advertiserCommissions(${args.join(", ")}) { ${COMMISSION_FIELDS} } }`;
    return graphql(COMMISSIONS_ENDPOINT, query);
}
// ============================================
// Program Terms GraphQL API
// https://programs.api.cj.com/query
// ============================================
const PROGRAMS_ENDPOINT = "https://programs.api.cj.com/query";
export async function getProgramTerms(params) {
    const args = [`publisherId: "${params.publisherId}"`];
    if (params.advertiserIds?.length)
        args.push(`advertiserIds: ${JSON.stringify(params.advertiserIds)}`);
    const query = `{
    publisher(id: "${params.publisherId}") {
      contracts(${params.advertiserIds?.length ? `advertiserIds: ${JSON.stringify(params.advertiserIds)}` : ""}) {
        advertiserId
        advertiserName
        status
        commissionStructures {
          type
          rate
          currency
          situations {
            name
            rate
          }
          itemLists {
            name
            items {
              sku
              rate
            }
          }
        }
      }
    }
  }`;
    return graphql(PROGRAMS_ENDPOINT, query);
}
// ============================================
// Promotional Properties GraphQL API
// https://accounts.api.cj.com/graphql
// ============================================
const ACCOUNTS_ENDPOINT = "https://accounts.api.cj.com/graphql";
export async function getPromotionalProperties(params) {
    const query = `{
    promotionalProperties(companyId: "${params.companyId}") {
      id
      name
      type
      status
      primaryUrl
      categories
      promotionTypes
    }
  }`;
    return graphql(ACCOUNTS_ENDPOINT, query);
}
export async function createPromotionalProperty(params) {
    const args = [
        `companyId: "${params.companyId}"`,
        `name: "${params.name}"`,
        `type: "${params.type}"`,
        `primaryUrl: "${params.primaryUrl}"`,
    ];
    if (params.categories?.length)
        args.push(`categories: ${JSON.stringify(params.categories)}`);
    if (params.promotionTypes?.length)
        args.push(`promotionTypes: ${JSON.stringify(params.promotionTypes)}`);
    const query = `mutation {
    createPromotionalProperty(${args.join(", ")}) {
      id
      name
      type
      status
      primaryUrl
    }
  }`;
    return graphql(ACCOUNTS_ENDPOINT, query);
}
export async function updatePromotionalProperty(params) {
    const args = [
        `id: "${params.id}"`,
        `companyId: "${params.companyId}"`,
    ];
    if (params.name)
        args.push(`name: "${params.name}"`);
    if (params.primaryUrl)
        args.push(`primaryUrl: "${params.primaryUrl}"`);
    if (params.categories?.length)
        args.push(`categories: ${JSON.stringify(params.categories)}`);
    if (params.promotionTypes?.length)
        args.push(`promotionTypes: ${JSON.stringify(params.promotionTypes)}`);
    const query = `mutation {
    updatePromotionalProperty(${args.join(", ")}) {
      id
      name
      type
      status
      primaryUrl
    }
  }`;
    return graphql(ACCOUNTS_ENDPOINT, query);
}
// ============================================
// Tech Partner GraphQL API
// https://graph.cj.com/techpartners
// ============================================
const TECH_PARTNER_ENDPOINT = "https://graph.cj.com/techpartners";
export async function upsertAndEnrollPublisher(params) {
    const additionalFieldsStr = params.additionalFields
        ? Object.entries(params.additionalFields)
            .map(([k, v]) => `${k}: "${v}"`)
            .join(", ")
        : "";
    const query = `mutation {
    upsertAndEnrollPublisher(
      techPartnerId: "${params.techPartnerId}"
      email: "${params.email}"
      name: "${params.name}"
      websiteUrl: "${params.websiteUrl}"
      advertiserIds: ${JSON.stringify(params.advertiserIds)}
      ${additionalFieldsStr}
    ) {
      publisherId
      status
      enrollments {
        advertiserId
        status
      }
    }
  }`;
    return graphql(TECH_PARTNER_ENDPOINT, query);
}
// ============================================
// Advertiser Tracking GraphQL API
// https://tracking.api.cj.com/graphql
// ============================================
const TRACKING_ENDPOINT = "https://tracking.api.cj.com/graphql";
const TRACKING_TEST_ENDPOINT = "https://tracking.api.cj.com/graphqltest";
export async function createOrders(params) {
    const endpoint = params.testMode ? TRACKING_TEST_ENDPOINT : TRACKING_ENDPOINT;
    const ordersJson = JSON.stringify(params.orders).replace(/"([^"]+)":/g, "$1:");
    const query = `mutation {
    createOrders(
      advertiserId: "${params.advertiserId}"
      orders: ${ordersJson}
    ) {
      successCount
      failureCount
      failures {
        orderId
        reason
      }
    }
  }`;
    return graphql(endpoint, query);
}
export async function restateOrders(params) {
    const endpoint = params.testMode ? TRACKING_TEST_ENDPOINT : TRACKING_ENDPOINT;
    const ordersJson = JSON.stringify(params.orders).replace(/"([^"]+)":/g, "$1:");
    const query = `mutation {
    restateOrders(
      advertiserId: "${params.advertiserId}"
      orders: ${ordersJson}
    ) {
      successCount
      failureCount
      failures {
        orderId
        reason
      }
    }
  }`;
    return graphql(endpoint, query);
}
export async function cancelOrders(params) {
    const endpoint = params.testMode ? TRACKING_TEST_ENDPOINT : TRACKING_ENDPOINT;
    const query = `mutation {
    cancelOrders(
      advertiserId: "${params.advertiserId}"
      orderIds: ${JSON.stringify(params.orderIds)}
    ) {
      successCount
      failureCount
      failures {
        orderId
        reason
      }
    }
  }`;
    return graphql(endpoint, query);
}
// ============================================
// Product Feed GraphQL API
// https://product-search.api.cj.com/v2/product-search
// ============================================
const PRODUCT_SEARCH_ENDPOINT = "https://product-search.api.cj.com/v2/product-search";
export async function searchProducts(params) {
    const args = [`publisherId: "${params.publisherId}"`];
    if (params.keywords)
        args.push(`keywords: "${params.keywords}"`);
    if (params.advertiserIds?.length)
        args.push(`advertiserIds: ${JSON.stringify(params.advertiserIds)}`);
    if (params.categoryIds?.length)
        args.push(`categoryIds: ${JSON.stringify(params.categoryIds)}`);
    if (params.currency)
        args.push(`currency: "${params.currency}"`);
    if (params.partnerStatus)
        args.push(`partnerStatus: "${params.partnerStatus}"`);
    if (params.lowPrice !== undefined)
        args.push(`lowPrice: ${params.lowPrice}`);
    if (params.highPrice !== undefined)
        args.push(`highPrice: ${params.highPrice}`);
    if (params.country)
        args.push(`country: "${params.country}"`);
    if (params.serviceableArea)
        args.push(`serviceableArea: "${params.serviceableArea}"`);
    if (params.upcs?.length)
        args.push(`upcs: ${JSON.stringify(params.upcs)}`);
    if (params.pageNumber !== undefined)
        args.push(`pageNumber: ${params.pageNumber}`);
    if (params.recordsPerPage !== undefined)
        args.push(`recordsPerPage: ${params.recordsPerPage}`);
    const query = `{
    products(${args.join(", ")}) {
      totalCount
      count
      pageNumber
      records {
        advertiserId
        advertiserName
        adId
        productName
        description
        currency
        salePrice
        retailPrice
        buyUrl
        imageUrl
        inStock
        sku
        upc
        brand
        category
        subcategory
        serviceableArea
        startDate
        endDate
        lastUpdated
      }
    }
  }`;
    return graphql(PRODUCT_SEARCH_ENDPOINT, query);
}
// ============================================
// Advertiser Lookup REST API
// https://advertiser-lookup.api.cj.com/v2/advertiser-lookup
// ============================================
const ADVERTISER_LOOKUP_ENDPOINT = "https://advertiser-lookup.api.cj.com/v2/advertiser-lookup";
export async function lookupAdvertisers(params) {
    return restGet(ADVERTISER_LOOKUP_ENDPOINT, params);
}
// ============================================
// Publisher Lookup REST API
// https://publisher-lookup.api.cj.com/v2/joined-publisher-lookup
// ============================================
const PUBLISHER_LOOKUP_ENDPOINT = "https://publisher-lookup.api.cj.com/v2/joined-publisher-lookup";
export async function lookupPublishers(params) {
    return restGet(PUBLISHER_LOOKUP_ENDPOINT, params);
}
// ============================================
// Link Search REST API
// https://link-search.api.cj.com/v2/link-search
// ============================================
const LINK_SEARCH_ENDPOINT = "https://link-search.api.cj.com/v2/link-search";
export async function searchLinks(params) {
    return restGet(LINK_SEARCH_ENDPOINT, {
        "website-id": params.websiteId,
        "advertiser-ids": params.advertiserIds,
        keywords: params.keywords,
        category: params.category,
        "link-type": params.linkType,
        "promotion-type": params.promotionType,
        "promotion-start-date": params.promotionStartDate,
        "promotion-end-date": params.promotionEndDate,
        "page-number": params.pageNumber,
        "records-per-page": params.recordsPerPage,
        language: params.language,
        "allow-deep-linking": params.allowDeepLinking,
        "event-name": params.eventName,
        "link-Id": params.linkId,
        "last-updated": params.lastUpdated,
        "cross-device-only": params.crossDeviceOnly,
        "mobile-app-download": params.mobileAppDownload,
        "mobile-optimized": params.mobileOptimized,
        "targeted-country": params.targetedCountry,
    });
}
// ============================================
// Commission Detail Legacy REST API (deprecated)
// https://commission-detail.api.cj.com/v3/commissions
// ============================================
const LEGACY_COMMISSION_ENDPOINT = "https://commission-detail.api.cj.com/v3/commissions";
const LEGACY_ITEM_DETAIL_ENDPOINT = "https://commission-detail.api.cj.com/v3/item-detail";
export async function getLegacyCommissions(params) {
    return restGet(LEGACY_COMMISSION_ENDPOINT, {
        "date-type": params.dateType,
        "start-date": params.startDate,
        "end-date": params.endDate,
        cids: params.cids,
        "action-types": params.actionTypes,
        aids: params.aids,
        "action-status": params.actionStatus,
        "commission-id": params.commissionId,
        "website-ids": params.websiteIds,
    });
}
export async function getLegacyItemDetail(params) {
    const creds = requireCredentials();
    const url = `${LEGACY_ITEM_DETAIL_ENDPOINT}/${params.originalActionIds}?requestor-cid=${creds.companyCid}`;
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${creds.personalAccessToken}` },
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`CJ REST error ${response.status}: ${text}`);
    }
    return response.text();
}
//# sourceMappingURL=cj-client.js.map