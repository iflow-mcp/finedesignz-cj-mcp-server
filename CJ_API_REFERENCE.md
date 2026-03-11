# CJ.com (Commission Junction) Complete API Reference

Scraped from https://developers.cj.com on 2026-03-10.

---

## Table of Contents

1. [Authentication](#authentication)
2. [GraphQL APIs](#graphql-apis)
   - [Commission Detail API](#commission-detail-graphql-api)
   - [Product Feed API](#product-feed-graphql-api)
   - [Program Terms API](#program-terms-graphql-api)
   - [Promotional Properties API](#promotional-properties-graphql-api)
   - [Tech Partner API](#tech-partner-graphql-api)
   - [Advertiser Tracking API (GraphQL)](#advertiser-tracking-graphql-api)
3. [REST APIs](#rest-apis)
   - [Advertiser Lookup](#advertiser-lookup-rest-api)
   - [Publisher Lookup](#publisher-lookup-rest-api)
   - [Link Search](#link-search-rest-api)
   - [Automated Offer Feed](#automated-offer-feed-rest-api)
   - [Commission Detail (Legacy REST)](#commission-detail-legacy-rest-api)
4. [Enumerations](#enumerations)
5. [Error Codes](#error-codes)

---

## Authentication

**Reference:** https://developers.cj.com/authentication/overview

All API requests must be authenticated via the `Authorization` HTTP header using Bearer tokens.

```http
Authorization: Bearer <your-personal-access-token>
```

### Personal Access Tokens (Current — Recommended)

- Managed at: https://developers.cj.com/account/personal-access-tokens
- Used for all current and future APIs
- Never expose in client-side code or public repositories

### Developer Keys (Deprecated)

- Legacy auth method — still works with existing REST APIs
- Will NOT work with new APIs
- Replacement: Personal Access Tokens

---

## GraphQL APIs

All GraphQL APIs accept POST requests with `Content-Type: application/json` and a JSON body containing `{ "query": "..." }`.

---

### Commission Detail GraphQL API

**Endpoint:** `https://commissions.api.cj.com/query`
**Reference:** https://developers.cj.com/graphql/reference/Commission%20Detail
**Interactive (GraphiQL):** https://developers.cj.com/graphql/graphiql/Commission%20Detail

#### Rate Limits
- Max date range: **31 days**
- Max payload: **10,000 commissions** per response (use cursor pagination for more)
- Concurrent connections: **120**
- Call limit: **200 calls per 5 minutes**

#### Queries

##### `publisherCommissions`
Returns commission records for specified publishers.

| Argument | Type | Required | Description |
|---|---|---|---|
| `forPublishers` | `[String!]!` | Yes | List of publisher company IDs (CIDs) |
| `sincePostingDate` | `String` | No | UTC ISO 8601 datetime (e.g. "1999-12-31T11:59:59Z") |
| `beforePostingDate` | `String` | No | UTC ISO 8601 datetime |
| `sinceEventDate` | `String` | No | UTC ISO 8601 datetime |
| `beforeEventDate` | `String` | No | UTC ISO 8601 datetime |
| `sinceLockingDate` | `String` | No | UTC ISO 8601 datetime |
| `beforeLockingDate` | `String` | No | UTC ISO 8601 datetime |
| `sinceCommissionId` | `String` | No | Cursor for pagination |
| `commissionIds` | `[String!]` | No | Filter by specific commission IDs |
| `adIds` | `[String!]` | No | Filter by ad IDs |
| `websiteIds` | `[String!]` | No | Filter by website IDs |
| `advertiserIds` | `[String!]` | No | Filter by advertiser company IDs |
| `actionStatuses` | `[String!]` | No | Filter by action status |
| `actionTypes` | `[String!]` | No | Filter by action type |
| `lockingMethods` | `[LockingMethod!]` | No | Filter by locking method |
| `validationStatuses` | `[ValidationStatus!]` | No | Filter by validation status |

##### `advertiserCommissions`
Returns commission records for specified advertisers.

| Argument | Type | Required | Description |
|---|---|---|---|
| `forAdvertisers` | `[String!]!` | Yes | List of advertiser company IDs (CIDs) |
| `sincePostingDate` | `String` | No | UTC ISO 8601 datetime |
| `beforePostingDate` | `String` | No | UTC ISO 8601 datetime |
| `sinceEventDate` | `String` | No | UTC ISO 8601 datetime |
| `beforeEventDate` | `String` | No | UTC ISO 8601 datetime |
| `sinceLockingDate` | `String` | No | UTC ISO 8601 datetime |
| `beforeLockingDate` | `String` | No | UTC ISO 8601 datetime |
| `sinceCommissionId` | `String` | No | Cursor for pagination |
| `commissionIds` | `[String!]` | No | Filter by specific commission IDs |
| `adIds` | `[String!]` | No | Filter by ad IDs |
| `websiteIds` | `[String!]` | No | Filter by website IDs |
| `publisherIds` | `[String!]` | No | Filter by publisher company IDs |
| `actionStatuses` | `[String!]` | No | Filter by action status |
| `actionTypes` | `[String!]` | No | Filter by action type |
| `lockingMethods` | `[LockingMethod!]` | No | Filter by locking method |
| `validationStatuses` | `[ValidationStatus!]` | No | Filter by validation status |

#### Pagination
- Uses cursor-based pagination via `maxCommissionId` / `sinceCommissionId`
- If `payloadComplete` is `false`, read `maxCommissionId` and pass as `sinceCommissionId` in the next query
- Repeat until `payloadComplete` is `true`
- Default date range is past 24 hours by posting date if no date args specified

#### Sample Publisher Request
```bash
curl -H "Authorization: Bearer <token>" \
  -XPOST https://commissions.api.cj.com/query \
  -d '{ publisherCommissions(forPublishers: ["999"], sincePostingDate:"2018-08-08T00:00:00Z", beforePostingDate:"2018-08-09T00:00:00Z") { count payloadComplete maxCommissionId records { actionTrackerName websiteName advertiserName postingDate pubCommissionAmountUsd items { quantity perItemSaleAmountPubCurrency totalCommissionPubCurrency } } } }'
```

#### Sample Publisher Response
```json
{
  "data": {
    "publisherCommissions": {
      "count": 2,
      "payloadComplete": true,
      "records": [
        {
          "actionTrackerName": "Advanced Sale Test",
          "websiteName": "Donuts and Denim",
          "advertiserName": "Visit Canada",
          "commissionId": "2292067663",
          "postingDate": "2018-05-03T22:31:48Z",
          "pubCommissionAmountUsd": "7.781",
          "items": [
            { "quantity": 1, "perItemSaleAmountPubCurrency": "75.474", "totalCommissionPubCurrency": "7.548" }
          ]
        }
      ]
    }
  }
}
```

#### Key Response Fields

**AdvertiserCommissions / PublisherCommissions object:**
- `count` — Number of records returned
- `payloadComplete` — Whether all data has been returned (false = more pages)
- `maxCommissionId` — Cursor for next page
- `records` — Array of commission records

**Per commission record fields (selection):**
- `actionTrackerName`, `actionTrackerId`, `actionTrackerType`
- `actionStatus` — new, locked, extended, closed
- `advertiserName`, `advertiserId`
- `websiteName`, `websiteId`
- `commissionId`, `orderId`, `original`
- `eventDate`, `postingDate`, `lockingDate`
- `pubCommissionAmountUsd`, `pubCommissionAmountPubCurrency`
- `saleAmountUsd`, `saleAmountPubCurrency`
- `currency`
- `country`
- `coupon`
- `cjEvent`
- `shopperId` (publisher only)
- `isCrossDevice`
- `original` — true = original, false = correction
- `items` — Array of item-level details (for advanced sale/lead)
  - `quantity`, `sku`, `unitPrice`, `discount`, `perItemSaleAmountPubCurrency`, `totalCommissionPubCurrency`
- `situations` — Applied situational commission data
- `verticalParameters` — Travel/vertical-specific fields

---

### Product Feed GraphQL API

**Endpoint:** `https://product-search.api.cj.com/v2/product-search` (REST-like query params)
or GraphQL at CJ's product GraphQL endpoint
**Reference:** https://developers.cj.com/graphql/reference/Product%20Feed
**Interactive:** https://developers.cj.com/graphql/graphiql/Product%20Feed

The Product Feed API is a GraphQL API for publishers to search for products to promote. Products can be filtered by price, currency, country, serviceable area, and UPC.

#### Key Query Arguments
- `publisherId` — Publisher CID (required)
- `partnerStatus` — Filter by relationship status (joined, notjoined)
- `keywords` — Keyword search
- `advertiserIds` — Filter by specific advertiser CIDs
- `categoryIds` — Filter by product category
- `currency` — Currency code (USD, EUR, GBP, etc.)
- `country` — ISO country code
- `upc` — Universal Product Code
- `minPrice` / `maxPrice` — Price range filter
- `serviceableArea` — Geographic service area
- `limit` / `offset` — Pagination

---

### Program Terms GraphQL API

**Endpoint:** `https://programs.api.cj.com/query`
**Reference:** https://developers.cj.com/graphql/reference/Program%20Terms
**Interactive:** https://developers.cj.com/graphql/graphiql/Program%20Terms
**Access:** Publishers only

Provides access to all Program Term commission rates for Pending, Active, and Expired Program Terms including Situations, Item Lists, and Promotional Properties commission rates.

#### Query

##### `publisher.contracts`
Returns contracts (publisher-advertiser relationships with program terms).

| Argument | Type | Required | Description |
|---|---|---|---|
| `publisherId` | `ID!` | Yes | Publisher CID to query for |
| `limit` | `Int` | No | Max records to return (default: 10, max: 100) |
| `offset` | `Int` | No | Offset for pagination |
| `filters` | `ContractFilters` | No | Optional filters |

**ContractFilters input:**
| Field | Type | Description |
|---|---|---|
| `advertiserId` | `ID` | Filter to specific advertiser |
| `activeAfter` | `ISODateTime` | Contracts active after this time |
| `activeBefore` | `ISODateTime` | Contracts active before this time |

#### Sample Request
```bash
curl 'https://programs.api.cj.com/query' \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ publisher { contracts(publisherId: \"1234\", limit: 1, filters: {advertiserId: \"5678\"}) { totalCount count resultList { startTime endTime status advertiserId programTerms { id name isDefault actionTerms { id actionTracker { id name type } referralPeriod commissions { rank rate { type value currency } } } } } } } }"}'
```

#### Key Objects

**Contract:**
- `advertiserId` — Advertiser CID
- `startTime` / `endTime` — Contract dates (ISO 8601)
- `status` — ACTIVE, PENDING_OFFER, PENDING_REVERSION, EXPIRED, CANCELLED
- `programTerms` — The commission structure

**ProgramTerms:**
- `id`, `name`, `isDefault`
- `specialTerms` — Custom terms text
- `actionTerms` — Array of ActionTerm objects

**ActionTerm:**
- `id`
- `actionTracker` — `{id, name, description, type}`
  - Types: `item_sale`, `item_lead`, `sim_lead`, `sim_sale`, `click`, `imp`
- `referralPeriod` — Days
- `referralOccurrences`
- `lockingMethod` — `{type, durationInDays}`
  - Types: `FIXED_DURATION`, `OPEN_ENDED`, `FIXED_DATE`, `IMMEDIATE`
- `performanceIncentives` — Array of thresholds and rewards
- `commissions` — Array of Commission objects

**Commission:**
- `rank` — Priority (higher = higher priority)
- `rate` — `{type: PERCENT|FIXED|FIXED_PER_ORDER, value, currency}`
- `situation` — `{id, name}` (optional)
- `itemList` — `{id, name}` (optional)
- `promotionalProperties` — `[{id, name}]` (optional)
- `isViewThrough` — boolean

---

### Promotional Properties GraphQL API

**Endpoint:** `https://accounts.api.cj.com/graphql`
**Reference:** https://developers.cj.com/graphql/reference/Promotional%20Properties
**Interactive:** https://developers.cj.com/graphql/graphiql/Promotional%20Properties

Publishers can view, manage, create, and edit promotional properties (PIDs). Advertisers can view publishers' promotional properties.

#### Queries

##### `promotionalProperties`

| Argument | Type | Description |
|---|---|---|
| `publisherId` | `Int!` | Publisher CID (required) |
| `status` | `PromotionalPropertyStatus` | ACTIVE, INACTIVE |
| `limit` | `Int` | Number of results |
| `offset` | `Int` | Pagination offset |

**Response fields:**
- `totalCount`
- `resultList` — Array of promotional property objects:
  - `id`, `publisherId`, `name`, `description`
  - `status` — ACTIVE or INACTIVE
  - `isPrimary`
  - `createdAt`, `updatedAt`
  - `tags` — `[{name}]`
  - `promotionalModels` — `[{type, description, isPrimary}]`
    - Types: `CONTENT_BLOG_MEDIA`, `COUPON_DEAL`, `INFLUENCER`, `LOYALTY_CASHBACK`, `PAID_SEARCH`, `PAID_DISPLAY`, `EMAIL`, `SERVICES_TOOLS`, `OTHER`
  - `propertyTypeDetails` — Union type based on `type`:
    - `WEBSITE` → `websiteUrl`
    - `SOCIAL_MEDIA` → `socialMediaHandle`, `socialMediaPlatform` (INSTAGRAM, TIKTOK, FACEBOOK, YOUTUBE, X, PINTEREST, TWITCH, WHATSAPP, SNAPCHAT)
    - `EMAIL` → `emailAddress`, `emailOpenRate`, `emailMailingListSize`
    - `MOBILE_APP` → `mobileAppName`, `mobileAppDownloadInformation`
    - `BROWSER_EXTENSION` → `browserExtensionName`, `browserExtensionDescription`, `browserExtensionDownloadInformation`
    - `PAID_SEARCH` → `paidSearchEngineDescription`
    - `PAID_DISPLAY_ADS` → `paidDisplayAdsDescription`
    - `SERVICES_AND_TOOLS` → `servicesAndToolsMarketingSiteUrl`
    - `OTHER` → `otherDescription`

#### Mutations

##### `createPromotionalProperty`
Creates a new promotional property.

**Input fields:**
- `name` — String (required)
- `description` — String (required)
- `publisherId` — Int (required)
- `propertyTypeDetails` — Object with `type` and type-specific fields
- `isPrimary` — Boolean
- `status` — ACTIVE or INACTIVE
- `promotionalModels` — Array of `{type, isPrimary}`
- `tags` — Array of `{name}`

##### `updatePromotionalProperty`
Updates an existing promotional property.

**Input fields:** Same as `createPromotionalProperty` plus `id` (required)

#### Sample curl Request
```bash
curl -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"query": "{promotionalProperties(publisherId: 99999, status: ACTIVE, limit: 2, offset: 0) {totalCount resultList {id publisherId name description status isPrimary createdAt updatedAt}}}"}' \
  -XPOST https://accounts.api.cj.com/graphql
```

---

### Tech Partner GraphQL API

**Endpoint:** `https://graph.cj.com/techpartners`
**Reference:** https://developers.cj.com/graphql/reference/Tech%20Partner
**Interactive:** https://developers.cj.com/graphql/graphiql/Tech%20Partner
**Access:** CJ integration partners only

Enables tech partners to programmatically enroll publishers (creators/influencers) into CJ programs.

#### Mutations

##### `upsertAndEnrollPublisher` (current)
Creates or updates a user and enrolls their publisher company in a partnership.

| Argument | Type | Description |
|---|---|---|
| `input` | `UpsertAndEnrollPublisherInput` | Full enrollment data |

**UpsertAndEnrollPublisherInput:**
```
input {
  user: {
    firstName: String!
    lastName: String!
    phoneNumber: PhoneNumber!  # E.164 format e.g. +15555555555
    emailAddress: EmailAddress!
  }
  company: {
    name: String!
    address: {
      addressLineOne: String!
      addressLineTwo: String
      city: String!
      countryCode: CountryCode!  # ISO 3166-1 alpha-2
      countrySubdivisionCode: String
      postalCode: String
    }
    functionalCurrency: FunctionalCurrency!  # USD, EUR, GBP, CAD, etc.
    description: String!  # Must be at least 250 characters
    promotionalProperties: [PromotionalPropertyInput!]!  # Exactly one required
  }
  enrollment: {
    partnershipId: ID!
    brandedSignupId: ID
    externalUserId: String!
  }
}
```

**PromotionalPropertyInput:**
```
{
  socialMedia: {
    handle: String!
    platform: SocialMediaPlatform!  # INSTAGRAM, TIKTOK, FACEBOOK, YOUTUBE, X, PINTEREST, TWITCH, WHATSAPP, SNAPCHAT
  }
}
```

**Response:**
```json
{
  "data": {
    "upsertAndEnrollPublisher": {
      "emailAddress": "user@example.com",
      "company": {
        "id": "1234321",
        "promotionalProperties": [{ "id": "321123" }]
      }
    }
  }
}
```

##### `createAndEnrollPublisher` (deprecated)
Use `upsertAndEnrollPublisher` instead.

#### Error Codes
- `Unauthorized` — Invalid/missing auth token
- `NotFound` — Resource not found
- `InternalError` — Server error, may be retryable
- `InvalidArguments` — Invalid input (e.g. description under 250 chars)
- `InvalidSystemState` — Cannot process in current state

#### Supported Currencies (FunctionalCurrency enum)
CAD, CZK, DKK, EUR, GBP, PLN, SEK, USD, ZAR

---

### Advertiser Tracking GraphQL API

**Production Endpoint:** `https://tracking.api.cj.com/graphql`
**Test Endpoint:** `https://tracking.api.cj.com/graphqltest`
**Reference:** https://developers.cj.com/docs/advertiser-api-tracking/api-overview
**Access:** Advertisers only

Enables advertisers to submit new orders, restate existing orders, and cancel orders via the full transaction lifecycle.

#### Important Limits
- Maximum **10,000 orders** per submission
- Processing takes **up to 1 hour**

#### Mutations

##### `createOrders`
Submit new orders that haven't been sent to CJ yet.

A unique order = `Order ID + Action ID + Enterprise ID`

**OrderCreateRequest fields:**

| Field | Required | Description |
|---|---|---|
| `enterpriseId` | Yes | Advertiser's enterprise ID |
| `actionTrackerId` | Yes | The action tracker ID |
| `orderId` | Yes | Advertiser's unique order ID |
| `eventTime` | Yes | ISO 8601 timestamp (cannot be in the future) |
| `amount` | Yes | Total sale amount |
| `cjEvent` | Recommended | CJ event tracking token (preferred for attribution) |
| `aid` | Optional | Ad ID (used if cjEvent not present) |
| `pid` | Optional | Publisher/website ID (used if cjEvent not present) |
| `discount` | No | Order discount amount |
| `currency` | No | Currency code (e.g. "USD") |
| `coupon` | No | Coupon code used |
| `items` | No | Array of order items (max 100 items) |
| `verticalParameters` | No | Vertical-specific data (Travel, etc.) |
| `customParameters` | No | Custom name-value pairs |

**OrderItemInput fields:**
- `sku` — Product SKU
- `quantity` — Item quantity
- `unitPrice` — Per-item price
- `discount` — Per-item discount

**VerticalParametersInput fields:**
- `advertiserVertical` — e.g. `Travel`
- `confirmationNumber`
- `originCity`, `originState`
- `destinationCity`, `destinationState`
- `noCancellation`

**Sample mutation:**
```graphql
mutation {
  createOrders(newOrders:[{
    enterpriseId: <your-enterprise-id>,
    actionTrackerId: 18,
    eventTime: "2020-05-09T18:08:36.089Z",
    orderId: "2011",
    cjEvent: "7166ddf3b35b11eb834200a10a1eb972",
    amount: 200.75,
    discount: 50.50,
    items: [
       { unitPrice: 100.75, quantity: 1, sku: "sku1", discount: 50.50 },
       { unitPrice: 100, quantity: 1, sku: "sku2", discount: 0.00 }
    ],
    coupon: "SALE20",
    currency: "USD"
  }]) {
    orders {
      submissionId
      orderReceivedTime
      advertiser { enterpriseId }
      actionTracker { id }
      eventTime
      orderId
      cjEvent
      amount
    }
    errors { message, fields }
  }
}
```

##### `restateOrders`
Completely overwrite an existing unlocked/unclosed order's attributes.

**Rules:**
- Overwrites (not delta) — send the full new state
- Only for commissionable orders that are not locked or closed
- Cannot change: Enterprise ID, Order ID, Action ID
- Cannot make a commissionable order non-commissionable
- Cannot change which publisher earns commission
- For open-ended locking orders: must include `status: Accepted` or `status: Pending`

**OrderRestateRequest fields:** Same as OrderCreateRequest plus:
- `updateTime` — ISO 8601 timestamp of the restatement (cannot be in the future)
- `status` — `Accepted` or `Pending` (required for open-ended locking orders)

**Sample mutation:**
```graphql
mutation {
  restateOrders(restatedOrders:{
    enterpriseId: <your-enterprise-id>,
    actionTrackerId: 22,
    orderId: "33",
    updateTime: "2020-10-10T01:01:01.0-07:00",
    amount: 200.75,
    discount: 50.50,
    items: [
       { unitPrice: 100.75, quantity: 1, sku: "sku1", discount: 50.50 },
       { unitPrice: 100, quantity: 1, sku: "sku2", discount: 0.00 }
    ]
  }) {
    orders { submissionId, orderReceivedTime, orderId }
    errors { message, fields }
  }
}
```

##### `cancelOrders`
Cancel an existing order (stops commission and fee payment).

**Rules:**
- Does not change attributes — identifies and cancels the order
- CJ sets sale amount, items, publisher commission, and fee to 0
- For open-ended locking orders: must include `status: Declined`
- Optional: `correctionReason`
- Cannot cancel locked or closed orders

**OrderCancelRequest fields:**

| Field | Required | Description |
|---|---|---|
| `enterpriseId` | Yes | Advertiser enterprise ID |
| `actionTrackerId` | Yes | Action tracker ID |
| `orderId` | Yes | The order to cancel |
| `updateTime` | Yes | ISO 8601 timestamp |
| `status` | Conditional | `Declined` (required for open-ended locking orders) |
| `correctionReason` | No | e.g. `InvalidCreditCard` |

**Sample mutation:**
```graphql
mutation cancelOrder {
  cancelOrders(cancelledOrders:{
    enterpriseId: 1113122
    actionTrackerId: 1
    orderId: "myorderId"
    updateTime: "2020-10-10T01:01:01.0-07:00"
    correctionReason: InvalidCreditCard
    status: Declined
  }) {
    orders { submissionId, status }
    errors { message, fields }
  }
}
```

#### Real-Time Validation Errors

| Error | Message |
|---|---|
| Missing auth token | "Missing Token" |
| Invalid auth token | "Invalid Token" |
| Enterprise ID not authorized | "Unauthorized" |
| Bad request format | "Invalid Syntax" |
| Missing required fields | "Validation error of type WrongType: argument ... is missing required fields" |
| Wrong data type | "Validation error of type WrongType: argument ... is not a valid $FIELD_TYPE" |
| Invalid enum value | "Validation error of type WrongType: argument ... is not a valid $FIELD_Value" |
| Too many items | "Order may not have more than 100 items" |
| Future event/update time | "Order may not have a eventTime/updateTime in the future" |
| Excessive load | 504 error |

---

## REST APIs

All REST APIs use:
- `Authorization: Bearer <token>` header
- URL-encoded query parameters
- XML response format
- Rate limit: **25 calls per minute** (unless noted otherwise)

---

### Advertiser Lookup REST API

**Endpoint:** `GET https://advertiser-lookup.api.cj.com/v2/advertiser-lookup`
**Reference:** https://developers.cj.com/docs/rest-apis/advertiser-lookup
**Access:** Publishers only
**Rate limit:** 25 calls/minute

#### Request Parameters

| Parameter | Required | Description |
|---|---|---|
| `requestor-cid` | **Yes** | Your company CID |
| `advertiser-ids` | No | Comma-separated advertiser CIDs, `joined`, `notjoined`, or empty string |
| `advertiser-name` | No | Filter by advertiser program name or URL |
| `keywords` | No | Keyword search (supports +/- boolean operators) |
| `page-number` | No | Page of results (default: 1) |
| `records-per-page` | No | Results per page (default: 25, max: 100) |
| `mobile-tracking-certified` | No | `true` or `false` |

#### Keyword Boolean Syntax
| Query | Behavior |
|---|---|
| `"kitchen sink"` | OR: any with "kitchen" or "sink" |
| `"+kitchen +sink"` | AND: must have both |
| `"+kitchen -sink"` | Has "kitchen", not "sink" |
| `"kitchen +sink"` | "sink" required; "kitchen" boosts relevancy |

#### Sample Request
```bash
curl -s -XGET \
  "https://advertiser-lookup.api.cj.com/v2/advertiser-lookup?requestor-cid=4567&advertiser-ids=joined" \
  -H "Authorization: Bearer <token>"
```

#### Response Format (XML)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<cj-api>
  <advertisers total-matched="1" records-returned="1" page-number="1">
    <advertiser>
      <advertiser-id>1234567</advertiser-id>
      <account-status>Active</account-status>
      <seven-day-epc>20.00</seven-day-epc>
      <three-month-epc>25.00</three-month-epc>
      <language>en</language>
      <advertiser-name>Sample Advertiser</advertiser-name>
      <program-url>http://www.Advertiser.com</program-url>
      <relationship-status>joined</relationship-status>
      <mobile-supported>true</mobile-supported>
      <mobile-tracking-certified>true</mobile-tracking-certified>
      <cookieless-tracking-enabled>false</cookieless-tracking-enabled>
      <network-rank>5</network-rank>
      <primary-category>
        <parent>Home &amp; Garden</parent>
        <child>Utilities</child>
      </primary-category>
      <performance-incentives>false</performance-incentives>
      <actions>
        <action>
          <name>Online Sale</name>
          <type>advanced sale</type>
          <id>1234</id>
          <commission>
            <default>USD 0.50</default>
          </commission>
        </action>
      </actions>
      <link-types>
        <link-type>Content Link</link-type>
        <link-type>Banner</link-type>
      </link-types>
    </advertiser>
  </advertisers>
</cj-api>
```

#### Response Fields

| Field | Description |
|---|---|
| `advertiser-id` | Advertiser CID |
| `account-status` | `Active` or `Deactive` (joined advertisers only) |
| `seven-day-epc` | 7-day earnings per 100 clicks |
| `three-month-epc` | 3-month earnings per 100 clicks |
| `language` | Primary website language |
| `advertiser-name` | Program name |
| `program-url` | Website URL |
| `relationship-status` | `joined` or `notjoined` |
| `mobile-supported` | true/false |
| `mobile-tracking-certified` | true/false |
| `cookieless-tracking-enabled` | true/false |
| `network-rank` | Network ranking |
| `primary-category` | Parent and child category |
| `performance-incentives` | true/false |
| `actions` | Array of actions with commission data |
| `link-types` | Available link types |

---

### Publisher Lookup REST API

**Endpoint:** `GET https://publisher-lookup.api.cj.com/v2/joined-publisher-lookup`
**Reference:** https://developers.cj.com/docs/rest-apis/publisher-lookup
**Access:** Advertisers only
**Rate limit:** 25 calls/minute

#### Request Parameters

| Parameter | Required | Description |
|---|---|---|
| `requestor-cid` | **Yes** | Your company CID |
| `date-accepted` | No | Filter by join date (YYYY-MM-DD) |
| `publisher-name` | No | Search by publisher name (min 3 characters) |
| `country` | No | ISO 2-letter country code |
| `pid` | No | Publisher website ID |
| `cid` | No | Publisher company ID |
| `special-incentive` | No | `yes` if publisher runs incentive programs |

**Note:** Exactly ONE of the optional search parameters is required per request.

#### Sample Request
```bash
curl -s -XGET \
  "https://publisher-lookup.api.cj.com/v2/joined-publisher-lookup?requestor-cid=4567&country=US" \
  -H "Authorization: Bearer <token>"
```

#### Response Format (XML)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<cj-api>
  <publishers page-number="1" records-returned="2" total-matched="2">
    <publisher>
      <cid>1070179</cid>
      <country>US</country>
      <currency>USD</currency>
      <network-rating>0</network-rating>
      <publisher-name>MH Retailers</publisher-name>
      <program-terms>
        <name>CJ Demo</name>
        <date-accepted>03/28/2011 10:03:59 PDT</date-accepted>
        <date-expired/>
        <join-status>active</join-status>
      </program-terms>
      <promotional-methods>
        <promotional-method>Web site / Content</promotional-method>
      </promotional-methods>
      <seven-day-epc>N/A</seven-day-epc>
      <three-month-epc>N/A</three-month-epc>
      <websites>
        <website>
          <name>Web Site</name>
          <pid>2115358</pid>
          <url>http://www.cj.com</url>
          <category>Virtual Malls</category>
        </website>
      </websites>
    </publisher>
  </publishers>
</cj-api>
```

#### Response Fields

| Field | Description |
|---|---|
| `cid` | Publisher company ID |
| `country` | Publisher country (ISO code) |
| `currency` | Functional currency |
| `network-rating` | Rating 0–5 |
| `publisher-name` | Company name |
| `program-terms` | Contracted program terms with status: active, expired, cancelled |
| `promotional-methods` | search, email, software, content |
| `websites` | Publisher websites with name, PID, URL, category |
| `seven-day-epc` | 7-day EPC |
| `three-month-epc` | 3-month EPC |

#### Publisher Lookup Error Codes (HTTP 400)

| Message | Cause |
|---|---|
| "Not Authorized" | Publisher key used (must use advertiser key) |
| "Invalid page-number provided." | Non-numeric page number |
| "At least one of the required query parameters (url, cid, pid, country, publisher-name, special-incentive) is needed." | No search param |
| "Only one of the required query parameters ... is allowed." | Multiple search params |
| "Publisher Name has to be greater than 3 characters." | Name too short |
| "Only ISO Code is allowed for country." | Non-ISO country format |
| "Only 'yes' is allowed." | Invalid special-incentive value |

---

### Link Search REST API

**Endpoint:** `GET https://link-search.api.cj.com/v2/link-search`
**Reference:** https://developers.cj.com/docs/rest-apis/link-search
**Access:** Publishers only
**Rate limit:** 25 calls/minute

At least one optional parameter must be provided. Empty requests return zero results.

#### Request Parameters

| Parameter | Description |
|---|---|
| `website-id` | Your Website ID / PID (enables link code generation in response) |
| `advertiser-ids` | Comma-separated CIDs, `joined`, `notjoined`, or empty |
| `keywords` | Search in advertiser name, link name, description, and tagged keywords |
| `category` | Comma-separated sub-categories (parent categories not supported) |
| `link-type` | Specific link type (see enumerations) |
| `promotion-type` | coupon, sweepstakes, product, sale/discount, free shipping, seasonal link, site to store |
| `promotion-start-date` | MM/DD/YYYY format |
| `promotion-end-date` | MM/DD/YYYY format or `ongoing` |
| `page-number` | Results page (default: 1) |
| `records-per-page` | Results per page (default: 100) |
| `language` | Language code (see enumerations) |
| `allow-deep-linking` | `true` or `false` — filter for links that allow destination URL modification |
| `event-name` | Filter by event/holiday |
| `link-Id` | Specific Ad/Link ID (only returns active links) |
| `last-updated` | MM/DD/YYYY — returns links updated since this date (inclusive) |
| `cross-device-only` | `true` or `false` |
| `mobile-app-download` | `true` or `false` |
| `mobile-optimized` | `true` or `false` |
| `targeted-country` | Two-letter country code |

#### Sample Request
```bash
curl -s -XGET \
  "https://link-search.api.cj.com/v2/link-search?website-id=12345&link-type=banner&advertiser-ids=joined" \
  -H "Authorization: Bearer <token>"
```

#### Response Format (XML)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<cj-api>
  <links total-matched="2" records-returned="2" page-number="1">
    <link>
      <advertiser-id>15058</advertiser-id>
      <advertiser-name>CJ Affiliate Demo</advertiser-name>
      <link-id>11470088</link-id>
      <link-name>best diet supplement</link-name>
      <link-type>Text Link</link-type>
      <description>best diet supplement</description>
      <destination>http://www.example.com/</destination>
      <clickUrl>https://www.tkqlhce.com/click-3074780-11470088-...</clickUrl>
      <link-code-html>...</link-code-html>
      <link-code-javascript>...</link-code-javascript>
      <allow-deep-linking>false</allow-deep-linking>
      <sale-commission>5%</sale-commission>
      <lead-commission>3.00%</lead-commission>
      <click-commission>0.0</click-commission>
      <category>Home Appliances</category>
      <language>English</language>
      <creative-height>0</creative-height>
      <creative-width>0</creative-width>
      <relationship-status>joined</relationship-status>
      <performance-incentive>false</performance-incentive>
      <promotion-type>N/A</promotion-type>
      <promotion-start-date></promotion-start-date>
      <promotion-end-date></promotion-end-date>
      <coupon-code></coupon-code>
      <mobile-optimized>false</mobile-optimized>
      <mobile-app-download>false</mobile-app-download>
      <cross-device-only>false</cross-device-only>
      <targeted-countries>null</targeted-countries>
      <event-name>null</event-name>
      <last-updated>Mon Nov 20 02:11:23 PST 2023</last-updated>
      <seven-day-epc>N/A</seven-day-epc>
      <three-month-epc>N/A</three-month-epc>
    </link>
  </links>
</cj-api>
```

#### Response Fields

| Field | Description |
|---|---|
| `link-id` | The link/ad ID |
| `link-name` | Link name |
| `link-type` | Type of link |
| `description` | Link description |
| `destination` | Target URL |
| `clickUrl` | CJ tracking URL |
| `link-code-html` | HTML link code (blank for non-joined advertisers) |
| `link-code-javascript` | JavaScript link code (blank for non-joined or advanced links) |
| `advertiser-id` | Advertiser CID |
| `advertiser-name` | Advertiser name |
| `category` | Advertiser sub-category |
| `sale-commission` | Percent or fixed sale commission |
| `lead-commission` | Lead commission |
| `click-commission` | Per-click commission |
| `creative-height` / `creative-width` | Banner dimensions in pixels |
| `allow-deep-linking` | Whether destination URL can be modified |
| `relationship-status` | `joined` or `notjoined` |
| `mobile-optimized` | true/false |
| `mobile-app-download` | true/false |
| `cross-device-only` | true/false |
| `performance-incentive` | true/false |
| `promotion-type` | Type of promotion |
| `promotion-start-date` / `promotion-end-date` | Promotion dates (UTC) |
| `coupon-code` | Coupon code if applicable |
| `targeted-countries` | Target countries |
| `event-name` | Associated event |
| `last-updated` | When link was last updated |
| `seven-day-epc` / `three-month-epc` | EPC metrics |
| `ad-content` | Ad copy (max 200 chars for text links) |
| `language` | Link language |

---

### Automated Offer Feed REST API

**Endpoint:** `GET https://link-search.api.cj.com/v2/link-search`
**Reference:** https://developers.cj.com/docs/rest-apis/automated-offer-feed
**Access:** Publishers only
**Rate limit:** 25 calls/minute

This is a specialized use of the Link Search API for financial advertisers (credit cards). Use the same Link Search endpoint with `link-type=Content%20Link` and a specific advertiser ID.

#### Sample Request
```bash
curl -s -XGET \
  "https://link-search.api.cj.com/v2/link-search?website-id=<YOUR_PID>&advertiser-ids=<ADVERTISER_ID>&link-type=Content%20Link&records-per-page=100" \
  -H "Authorization: Bearer <token>"
```

#### Credit Card Specific Response Fields (within `ad-content`)

| Field | Description |
|---|---|
| `cardName` | Card name (verbatim, HTML-encoded) |
| `processingNetwork` | MasterCard, Visa, American Express, Discover |
| `productType` | Consumer, Business, etc. |
| `cardType` | CoBrand, Lending, Mileage, Rewards, etc. |
| `creditRating` | Excellent, Good, etc. |
| `introPurchAPR` / `introPurchAPRValue` / `introPurchAPRType` / `introPurchAPRPeriod` | Intro purchase APR details |
| `nonIntroPurchAPR` / `nonIntroPurchAPRValue` / `nonIntroPurchAPRType` | Non-intro purchase APR |
| `introTransferAPR` / `introTransferAPRValue` / `introTransAPRPeriod` | Balance transfer intro APR |
| `nonIntroTransAPR` / `nonIntroTransAPRValue` | Non-intro transfer APR |
| `cashAdvanceAPR` / `cashAdvanceFee` | Cash advance details |
| `penaltyAPR` / `penaltyAPRValue` | Penalty APR |
| `annualMemFee` / `annualMemFeeValue` | Annual membership fee |
| `introAnnualMemFee` / `introAnnualMemFeeValue` / `introAnnualMemFeePeriod` | Intro annual fee |
| `balanceTransFee` / `balanceTransFeeValue` | Balance transfer fee |
| `latePaymentFee` / `returnPaymentFee` / `overLimitFee` / `foreignTransFee` | Other fees |
| `rewardsRate1..4` / `rewardsType1..4` / `rewardsRate1..4Terms` | Rewards structure |
| `rewardsBonus` / `rewardsBonusTerms` | Sign-up bonus |
| `marketingCopy` / `mobileCopy` / `additionalCopy` | Marketing text |
| `detailsRatesFeesUrl` | URL to full terms |
| `regularAPR` / `regularAPRValue` / `regularAPRType` | Regular APR |
| `minimumDeposit` | Minimum deposit required |
| `purchGracePeriod` / `cashGracePeriod` / `transferGracePeriod` | Grace periods |
| `prohibitedCategories` | Non-approved categories |
| `recommendedSiteType` | Approved site types |

---

### Commission Detail Legacy REST API

**Endpoint:** `GET https://commission-detail.api.cj.com/v3/commissions`
**Item Detail:** `GET https://commission-detail.api.cj.com/v3/item-detail/{original-action-id}`
**Reference:** https://developers.cj.com/docs/rest-apis/commission-detail-(legacy)
**Status:** DEPRECATED — Use GraphQL Commission Detail API instead
**Rate limit:** 25 calls/minute

#### Commissions Resource Parameters

| Parameter | CSV? | Required | Description |
|---|---|---|---|
| `requestor-cid` | No | **Yes** | Your company CID |
| `date-type` | No | **Yes** | `event` or `posting` |
| `start-date` | No | If using end-date | ISO date or relative |
| `end-date` | No | If using start-date | ISO date or relative |
| `cids` | Yes | No | CIDs of joined advertiser or publisher |
| `action-types` | Yes | No | bonus, click, impression, sale, lead, advanced sale, advanced lead, performance incentive |
| `aids` | Yes | No | Specific Ad IDs |
| `action-status` | No | No | new, locked, extended, closed |
| `commission-id` | No | No | Used for cursor-based pagination |
| `website-ids` | Yes | No | Filter by website IDs |

#### Sample Request
```bash
curl -s -XGET \
  "https://commission-detail.api.cj.com/v3/commissions?requestor-cid=4567&date-type=posting" \
  -H "Authorization: Bearer <token>"
```

#### Commissions Response Fields

| Field | Description |
|---|---|
| `action-status` | new, locked, extended, closed |
| `action-type` | Action type |
| `action-tracker-id` | Action tracker ID |
| `action-tracker-name` | Action tracker name |
| `aid` | Ad ID |
| `commission-id` | Commission ID |
| `country` | Transaction country |
| `event-date` | Event date (UTC) |
| `locking-date` | Date commission locks |
| `order-id` | Advertiser's order ID |
| `original` | 1 = original, 0 = correction |
| `original-action-id` | Used to correlate original + corrections |
| `posting-date` | Posting date |
| `website-id` | Publisher website ID |
| `cid` | Advertiser or publisher CID |
| `advertiser-name` | Advertiser program name |
| `commission-amount` | Publisher commission (publishers) or commission + CJ fee (advertisers) |
| `order-discount` | Order discount |
| `sale-amount` | Sale amount |
| `sid` | Shopper ID (publishers only) |
| `is-cross-device` | true/false |

#### Item Detail Resource

**Endpoint:** `GET https://commission-detail.api.cj.com/v3/item-detail/{original-action-id}`

| Parameter | Location | Required | Description |
|---|---|---|---|
| `original-action-id` | Path | **Yes** | From commissions response; up to 50 comma-separated |
| `requestor-cid` | Query | **Yes** | Your company CID |

**Item Detail Response Fields:**
- `sku` — SKU identifier
- `quantity` — Item quantity
- `posting-date` — Posting date
- `commission-id` — Commission IDs
- `sale-amount` — Item sale amount
- `discount` — Item discount
- `publisher-commission` — Per-item publisher commission

---

## Enumerations

Reference: https://developers.cj.com/docs/rest-apis/enumerations

### Link Types
- Banner
- Advanced Link
- Text Link
- Content Link
- SmartLink
- Product Catalog
- Advertiser SmartZone
- Flash Link
- Lead Form
- Placement Text Link
- Placement Banner
- Branded Placement Text Link
- Branded Placement Banner
- EvergreenLink

### Language Codes

| Language | Code |
|---|---|
| English | 9 |
| Spanish | 29 |
| French | 11 |
| German | 12 |
| Swedish | 30 |
| Arabic | 1 |
| Bengali | 2 |
| Bulgarian | 3 |
| Chinese (Simplified) | 4 |
| Chinese (Traditional) | 5 |
| Czech | 6 |
| Danish | 7 |
| Dutch | 8 |
| Finnish | 10 |
| Greek | 13 |
| Hebrew | 14 |
| Hindi | 15 |
| Hungarian | 16 |
| Indonesian | 17 |
| Italian | 18 |
| Japanese | 19 |
| Korean | 20 |
| Malay | 21 |
| Norwegian | 22 |
| Persian | 23 |
| Polish | 24 |
| Portuguese | 25 |
| Romanian | 26 |
| Russian | 27 |
| Slovenian | 28 |
| Tamil | 31 |
| Thai | 32 |
| Turkish | 33 |
| Ukrainian | 34 |
| Vietnamese | 35 |

### Categories (partial — full list at /docs/rest-apis/enumerations)
Accessories, Air, Apparel, Art, Automotive, Banking/Trading, Beauty, Books, Business, Children's, Clothing/Apparel, Computer & Electronics, Credit Cards, Education, Entertainment, Financial Services, Flowers, Food & Drinks, Gifts, Health and Wellness, Home & Garden, Hotel, Insurance, Jewelry, Mortgage Loans, Office, Personal Loans, Pets, Real Estate, Shoes, Sports, Travel, Utilities, Weight Loss, and many more.

---

## Error Codes

### Universal REST API Errors (HTTP 401)

| Message | Description |
|---|---|
| (none) | Incorrect resource URL |
| "You must specify a developer key." | No authentication provided |
| "Not Authenticated: xxxxxx" | Invalid developer key (xxxxxx = the key used) |

### GraphQL Commission Detail Errors

| Error | Cause |
|---|---|
| Parse error | Invalid/misspelled field name |
| "Invalid auth token." | Invalid personal access token |
| `count: 0` with no error | Arguments match no data; check CIDs and date ranges |

### Advertiser Tracking API Errors (HTTP 504)
Excessive load — reduce batch size to 10,000 or fewer orders

---

## API Endpoint Summary

| API | Type | Endpoint | Access |
|---|---|---|---|
| Commission Detail | GraphQL | `https://commissions.api.cj.com/query` | Both |
| Product Feed | GraphQL | `https://product-search.api.cj.com/v2/product-search` | Publishers |
| Program Terms | GraphQL | `https://programs.api.cj.com/query` | Publishers |
| Promotional Properties | GraphQL | `https://accounts.api.cj.com/graphql` | Both |
| Tech Partner | GraphQL | `https://graph.cj.com/techpartners` | Tech Partners |
| Advertiser Tracking (prod) | GraphQL | `https://tracking.api.cj.com/graphql` | Advertisers |
| Advertiser Tracking (test) | GraphQL | `https://tracking.api.cj.com/graphqltest` | Advertisers |
| Advertiser Lookup | REST | `https://advertiser-lookup.api.cj.com/v2/advertiser-lookup` | Publishers |
| Publisher Lookup | REST | `https://publisher-lookup.api.cj.com/v2/joined-publisher-lookup` | Advertisers |
| Link Search | REST | `https://link-search.api.cj.com/v2/link-search` | Publishers |
| Automated Offer Feed | REST | `https://link-search.api.cj.com/v2/link-search` | Publishers |
| Commission Detail (Legacy) | REST | `https://commission-detail.api.cj.com/v3/commissions` | Both (deprecated) |
| Item Detail (Legacy) | REST | `https://commission-detail.api.cj.com/v3/item-detail/{id}` | Both (deprecated) |
