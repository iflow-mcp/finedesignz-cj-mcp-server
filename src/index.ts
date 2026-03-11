import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import * as cj from "./cj-client.js";

const app = createMcpExpressApp({ host: "0.0.0.0" });

function createServer() {
  const server = new McpServer({
    name: "cj-mcp-server",
    version: "1.0.0",
  });

  function result(data: unknown) {
    return {
      content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    };
  }

  function errorResult(e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { content: [{ type: "text" as const, text: msg }], isError: true };
  }

  // ============================================
  // Auth Tool — credentials passed at connection time
  // ============================================

  server.tool(
    "cj_set_credentials",
    "Set CJ.com API credentials. Must be called before any other tool. Get your Personal Access Token from https://developers.cj.com/account/personal-access-tokens. Your Company CID is your CJ company ID.",
    {
      personalAccessToken: z.string().describe("Your CJ Personal Access Token (Bearer token)"),
      companyCid: z.string().describe("Your CJ Company CID (e.g. '1234567')"),
    },
    async ({ personalAccessToken, companyCid }) => {
      cj.setCredentials({ personalAccessToken, companyCid });
      return {
        content: [
          {
            type: "text" as const,
            text: `CJ credentials set successfully. Company CID: ${companyCid}. You can now use all CJ API tools.`,
          },
        ],
      };
    }
  );

  // ============================================
  // Commission Detail GraphQL API (Publisher)
  // ============================================

  server.tool(
    "cj_publisher_commissions",
    "Get commission records for specified publishers via CJ GraphQL API. Rate limit: 200 calls/5min. Max date range: 31 days. Max 10,000 records per page (use sinceCommissionId for pagination).",
    {
      forPublishers: z.array(z.string()).describe("List of publisher company CIDs"),
      sincePostingDate: z.string().optional().describe("UTC ISO 8601 datetime, e.g. '2024-01-01T00:00:00Z'"),
      beforePostingDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      sinceEventDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      beforeEventDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      sinceLockingDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      beforeLockingDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      sinceCommissionId: z.string().optional().describe("Cursor for pagination — use maxCommissionId from previous response"),
      commissionIds: z.array(z.string()).optional().describe("Filter by specific commission IDs"),
      adIds: z.array(z.string()).optional().describe("Filter by ad IDs"),
      websiteIds: z.array(z.string()).optional().describe("Filter by website IDs"),
      advertiserIds: z.array(z.string()).optional().describe("Filter by advertiser CIDs"),
      actionStatuses: z.array(z.string()).optional().describe("Filter by status: new, locked, extended, closed"),
      actionTypes: z.array(z.string()).optional().describe("Filter by action type: sale, lead, bonus, click, impression, advanced sale, advanced lead, performance incentive"),
    },
    async (params) => {
      try {
        return result(await cj.getPublisherCommissions(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Commission Detail GraphQL API (Advertiser)
  // ============================================

  server.tool(
    "cj_advertiser_commissions",
    "Get commission records for specified advertisers via CJ GraphQL API. Rate limit: 200 calls/5min. Max date range: 31 days. Max 10,000 records per page.",
    {
      forAdvertisers: z.array(z.string()).describe("List of advertiser company CIDs"),
      sincePostingDate: z.string().optional().describe("UTC ISO 8601 datetime, e.g. '2024-01-01T00:00:00Z'"),
      beforePostingDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      sinceEventDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      beforeEventDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      sinceLockingDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      beforeLockingDate: z.string().optional().describe("UTC ISO 8601 datetime"),
      sinceCommissionId: z.string().optional().describe("Cursor for pagination"),
      commissionIds: z.array(z.string()).optional().describe("Filter by specific commission IDs"),
      adIds: z.array(z.string()).optional().describe("Filter by ad IDs"),
      websiteIds: z.array(z.string()).optional().describe("Filter by website IDs"),
      publisherIds: z.array(z.string()).optional().describe("Filter by publisher CIDs"),
      actionStatuses: z.array(z.string()).optional().describe("Filter by status: new, locked, extended, closed"),
      actionTypes: z.array(z.string()).optional().describe("Filter by action type"),
    },
    async (params) => {
      try {
        return result(await cj.getAdvertiserCommissions(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Program Terms GraphQL API
  // ============================================

  server.tool(
    "cj_get_program_terms",
    "Get program terms/commission structures for a publisher. Shows commission rates, situations, and item lists for all joined advertisers.",
    {
      publisherId: z.string().describe("Publisher company CID"),
      advertiserIds: z.array(z.string()).optional().describe("Filter by specific advertiser CIDs"),
    },
    async (params) => {
      try {
        return result(await cj.getProgramTerms(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Promotional Properties GraphQL API
  // ============================================

  server.tool(
    "cj_get_promotional_properties",
    "Get all promotional properties (publisher websites/PIDs) for a publisher.",
    {
      publisherId: z.string().describe("Publisher company CID"),
    },
    async (params) => {
      try {
        return result(await cj.getPromotionalProperties(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  server.tool(
    "cj_create_promotional_property",
    "Create a new promotional property for a publisher. propertyType must be one of: WEBSITE, SOCIAL_MEDIA, EMAIL, MOBILE_APP, BROWSER_EXTENSION, SERVICES_AND_TOOLS, PAID_SEARCH_ENGINE, PAID_DISPLAY_ADS, OTHER.",
    {
      publisherId: z.string().describe("Publisher company CID"),
      name: z.string().describe("Property name"),
      description: z.string().optional().describe("Property description"),
      propertyType: z.string().describe("WEBSITE | SOCIAL_MEDIA | EMAIL | MOBILE_APP | BROWSER_EXTENSION | SERVICES_AND_TOOLS | PAID_SEARCH_ENGINE | PAID_DISPLAY_ADS | OTHER"),
      websiteUrl: z.string().optional().describe("Website URL (for WEBSITE type)"),
      socialMediaPlatform: z.string().optional().describe("Social platform enum (for SOCIAL_MEDIA type)"),
      socialMediaHandle: z.string().optional().describe("Social handle (for SOCIAL_MEDIA type)"),
      emailAddress: z.string().optional().describe("Email address (for EMAIL type)"),
      emailMailingListSize: z.number().optional().describe("Mailing list size (for EMAIL type)"),
      emailOpenRate: z.number().optional().describe("Open rate 0-1 (for EMAIL type)"),
      mobileAppName: z.string().optional().describe("App name (for MOBILE_APP type)"),
      browserExtensionName: z.string().optional().describe("Extension name (for BROWSER_EXTENSION type)"),
      servicesAndToolsMarketingSiteUrl: z.string().optional().describe("Marketing site URL (for SERVICES_AND_TOOLS type)"),
      paidDisplayAdsDescription: z.string().optional().describe("Description (for PAID_DISPLAY_ADS type)"),
      paidSearchEngineDescription: z.string().optional().describe("Description (for PAID_SEARCH_ENGINE type)"),
      otherDescription: z.string().optional().describe("Description (for OTHER type)"),
      promotionalModels: z.array(z.object({
        type: z.string().describe("CONTENT_BLOG_MEDIA | COUPON_DEAL | LOYALTY_CASH_BACK | LOYALTY_NON_CASH_REWARDS | LOYALTY_CLOSED_USER_GROUP | TRADEMARK_BIDDING | INFLUENCER | PAY_PER_CALL | PRODUCT_COMPARISON_REVIEWS_DISCOVERY | OTHER"),
        isPrimary: z.boolean().describe("Whether this is the primary promotional model"),
        description: z.string().optional(),
      })).optional().describe("Promotional models for this property"),
      tags: z.array(z.string()).optional().describe("Tag names"),
      status: z.string().optional().describe("ACTIVE | ARCHIVED | TERMINATED (default: ACTIVE)"),
      isPrimary: z.boolean().optional().describe("Whether this is the primary property (default: false)"),
    },
    async (params) => {
      try {
        return result(await cj.createPromotionalProperty(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  server.tool(
    "cj_update_promotional_property",
    "Update an existing promotional property.",
    {
      id: z.string().describe("Promotional property ID"),
      publisherId: z.string().describe("Publisher company CID"),
      name: z.string().optional().describe("New property name"),
      description: z.string().optional().describe("New description"),
      websiteUrl: z.string().optional().describe("New website URL"),
      status: z.string().optional().describe("ACTIVE | ARCHIVED | TERMINATED"),
      isPrimary: z.boolean().optional().describe("Set as primary property"),
      promotionalModels: z.array(z.object({
        type: z.string(),
        isPrimary: z.boolean(),
        description: z.string().optional(),
      })).optional().describe("New promotional models"),
      tags: z.array(z.string()).optional().describe("New tag names"),
    },
    async (params) => {
      try {
        return result(await cj.updatePromotionalProperty(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Tech Partner API
  // ============================================

  server.tool(
    "cj_upsert_enroll_publisher",
    "Enroll a publisher/influencer into CJ programs via Tech Partner API. Creates or updates publisher account and enrolls them in specified advertiser programs.",
    {
      techPartnerId: z.string().describe("Tech Partner company CID"),
      email: z.string().describe("Publisher email address"),
      name: z.string().describe("Publisher name"),
      websiteUrl: z.string().describe("Publisher website URL"),
      advertiserIds: z.array(z.string()).describe("Advertiser CIDs to enroll the publisher into"),
      additionalFields: z.record(z.string(), z.string()).optional().describe("Additional optional fields as key-value pairs"),
    },
    async (params) => {
      try {
        return result(await cj.upsertAndEnrollPublisher({
          ...params,
          additionalFields: params.additionalFields as Record<string, string> | undefined,
        }));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Advertiser Tracking API — Orders
  // ============================================

  server.tool(
    "cj_create_orders",
    "Submit new orders/conversions for an advertiser via CJ Tracking API. Max 10,000 orders per batch.",
    {
      advertiserId: z.string().describe("Advertiser company CID"),
      orders: z.array(z.object({
        orderId: z.string().describe("Advertiser's order ID"),
        eventDate: z.string().describe("UTC ISO 8601 event date"),
        actionTrackerId: z.string().describe("CJ action tracker ID"),
        cjEvent: z.string().optional().describe("CJ event click ID (cjevent parameter from tracking URL)"),
        currency: z.string().describe("Currency code, e.g. 'USD'"),
        amount: z.number().describe("Order amount"),
        discount: z.number().optional().describe("Order discount"),
        couponCode: z.string().optional().describe("Coupon code used"),
        items: z.array(z.object({
          sku: z.string().describe("Item SKU"),
          quantity: z.number().describe("Item quantity"),
          unitPrice: z.number().describe("Per-unit price"),
          discount: z.number().optional().describe("Per-unit discount"),
        })).optional().describe("Line items for advanced sale tracking"),
      })).describe("Array of orders to submit"),
      testMode: z.boolean().optional().describe("Set true to use test endpoint (no real commissions generated)"),
    },
    async (params) => {
      try {
        return result(await cj.createOrders(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  server.tool(
    "cj_restate_orders",
    "Restate (correct/update) existing orders for an advertiser. Use to correct amounts on previously submitted orders.",
    {
      advertiserId: z.string().describe("Advertiser company CID"),
      orders: z.array(z.object({
        orderId: z.string().describe("The original order ID to restate"),
        eventDate: z.string().describe("UTC ISO 8601 event date"),
        currency: z.string().describe("Currency code"),
        amount: z.number().describe("Corrected order amount"),
        discount: z.number().optional().describe("Corrected discount"),
        couponCode: z.string().optional().describe("Coupon code"),
        items: z.array(z.object({
          sku: z.string(),
          quantity: z.number(),
          unitPrice: z.number(),
          discount: z.number().optional(),
        })).optional(),
      })).describe("Array of orders to restate"),
      testMode: z.boolean().optional().describe("Set true to use test endpoint"),
    },
    async (params) => {
      try {
        return result(await cj.restateOrders(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  server.tool(
    "cj_cancel_orders",
    "Cancel previously submitted orders for an advertiser.",
    {
      advertiserId: z.string().describe("Advertiser company CID"),
      orderIds: z.array(z.string()).describe("Array of order IDs to cancel"),
      testMode: z.boolean().optional().describe("Set true to use test endpoint"),
    },
    async (params) => {
      try {
        return result(await cj.cancelOrders(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Product Feed GraphQL API
  // ============================================

  server.tool(
    "cj_search_products",
    "Search products available for promotion via CJ Product Feed API (publisher access).",
    {
      publisherId: z.string().describe("Publisher company CID"),
      keywords: z.string().optional().describe("Keyword search"),
      advertiserIds: z.array(z.string()).optional().describe("Filter by advertiser CIDs"),
      categoryIds: z.array(z.string()).optional().describe("Filter by product category IDs"),
      currency: z.string().optional().describe("Currency code, e.g. 'USD'"),
      partnerStatus: z.string().optional().describe("'joined' or 'notjoined'"),
      lowPrice: z.number().optional().describe("Minimum price filter"),
      highPrice: z.number().optional().describe("Maximum price filter"),
      country: z.string().optional().describe("Country code, e.g. 'US'"),
      serviceableArea: z.string().optional().describe("Serviceable area filter"),
      upcs: z.array(z.string()).optional().describe("Filter by UPC codes"),
      pageNumber: z.number().optional().describe("Page number (default 1)"),
      recordsPerPage: z.number().optional().describe("Records per page (default 100)"),
    },
    async (params) => {
      try {
        return result(await cj.searchProducts(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Advertiser Lookup REST API
  // ============================================

  server.tool(
    "cj_lookup_advertisers",
    "Look up CJ advertisers available to join or already joined (publisher access). Returns XML. Rate limit: 25 calls/min.",
    {
      advertiserIds: z.string().optional().describe("Comma-separated advertiser CIDs, 'joined', or 'notjoined'"),
      keywords: z.string().optional().describe("Keyword search in advertiser name/description"),
      advertiserName: z.string().optional().describe("Search by advertiser name"),
      category: z.string().optional().describe("Filter by category"),
      pageNumber: z.string().optional().describe("Page number (default 1)"),
      recordsPerPage: z.string().optional().describe("Records per page (default 100)"),
    },
    async (params) => {
      try {
        return result(await cj.lookupAdvertisers({
          advertiserIds: params.advertiserIds,
          keywords: params.keywords,
          advertiserName: params.advertiserName,
          category: params.category,
          pageNumber: params.pageNumber,
          recordsPerPage: params.recordsPerPage,
        }));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Publisher Lookup REST API
  // ============================================

  server.tool(
    "cj_lookup_publishers",
    "Look up publishers that have joined an advertiser's program (advertiser access). Returns XML. Rate limit: 25 calls/min.",
    {
      cid: z.string().optional().describe("Publisher CID to look up"),
      pid: z.string().optional().describe("Publisher website PID to look up"),
      url: z.string().optional().describe("Publisher URL to look up"),
      publisherName: z.string().optional().describe("Publisher name to search (min 4 chars)"),
      country: z.string().optional().describe("Country ISO code filter"),
      specialIncentive: z.string().optional().describe("Set 'yes' to filter for publishers with special incentives"),
      pageNumber: z.string().optional().describe("Page number"),
      recordsPerPage: z.string().optional().describe("Records per page"),
    },
    async (params) => {
      try {
        return result(await cj.lookupPublishers({
          cid: params.cid,
          pid: params.pid,
          url: params.url,
          publisherName: params.publisherName,
          country: params.country,
          specialIncentive: params.specialIncentive,
          pageNumber: params.pageNumber,
          recordsPerPage: params.recordsPerPage,
        }));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Link Search REST API
  // ============================================

  server.tool(
    "cj_search_links",
    "Search for CJ affiliate links/ads/banners (publisher access). Returns XML. Rate limit: 25 calls/min. At least one filter must be provided.",
    {
      websiteId: z.string().optional().describe("Your Website PID (enables link code generation in response)"),
      advertiserIds: z.string().optional().describe("Comma-separated advertiser CIDs, 'joined', 'notjoined', or empty"),
      keywords: z.string().optional().describe("Search in link names, descriptions, and keywords"),
      category: z.string().optional().describe("Comma-separated sub-category names"),
      linkType: z.string().optional().describe("Link type: Banner, Text Link, Content Link, SmartLink, Product Catalog, EvergreenLink, etc."),
      promotionType: z.string().optional().describe("Promotion type: coupon, sweepstakes, product, sale/discount, free shipping, seasonal link, site to store"),
      promotionStartDate: z.string().optional().describe("MM/DD/YYYY format"),
      promotionEndDate: z.string().optional().describe("MM/DD/YYYY format or 'ongoing'"),
      pageNumber: z.string().optional().describe("Page number (default 1)"),
      recordsPerPage: z.string().optional().describe("Records per page (default 100)"),
      language: z.string().optional().describe("Language code (e.g. 9=English, 29=Spanish)"),
      allowDeepLinking: z.string().optional().describe("'true' or 'false'"),
      eventName: z.string().optional().describe("Filter by event/holiday name"),
      linkId: z.string().optional().describe("Specific link/ad ID"),
      lastUpdated: z.string().optional().describe("MM/DD/YYYY — return links updated since this date"),
      crossDeviceOnly: z.string().optional().describe("'true' or 'false'"),
      mobileAppDownload: z.string().optional().describe("'true' or 'false'"),
      mobileOptimized: z.string().optional().describe("'true' or 'false'"),
      targetedCountry: z.string().optional().describe("Two-letter country code"),
    },
    async (params) => {
      try {
        return result(await cj.searchLinks(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Automated Offer Feed (credit card links)
  // ============================================

  server.tool(
    "cj_get_automated_offer_feed",
    "Get automated offer feed for financial/credit card advertisers (publisher access). Returns XML with detailed credit card terms. Rate limit: 25 calls/min.",
    {
      websiteId: z.string().describe("Your Website PID"),
      advertiserId: z.string().describe("Credit card advertiser CID"),
      recordsPerPage: z.string().optional().describe("Records per page (default 100)"),
      pageNumber: z.string().optional().describe("Page number"),
    },
    async ({ websiteId, advertiserId, recordsPerPage, pageNumber }) => {
      try {
        return result(await cj.searchLinks({
          websiteId,
          advertiserIds: advertiserId,
          linkType: "Content Link",
          recordsPerPage,
          pageNumber,
        }));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  // ============================================
  // Legacy Commission Detail REST API (deprecated)
  // ============================================

  server.tool(
    "cj_legacy_get_commissions",
    "DEPRECATED — Use cj_publisher_commissions or cj_advertiser_commissions instead. Get commissions via legacy REST API. Returns XML. Rate limit: 25 calls/min.",
    {
      dateType: z.string().describe("'event' or 'posting'"),
      startDate: z.string().optional().describe("Start date (ISO or relative like '-7d')"),
      endDate: z.string().optional().describe("End date (ISO or relative)"),
      cids: z.string().optional().describe("Comma-separated advertiser or publisher CIDs to filter"),
      actionTypes: z.string().optional().describe("Comma-separated: bonus, click, impression, sale, lead, advanced sale, advanced lead, performance incentive"),
      aids: z.string().optional().describe("Comma-separated ad IDs"),
      actionStatus: z.string().optional().describe("new, locked, extended, or closed"),
      commissionId: z.string().optional().describe("Commission ID for cursor-based pagination"),
      websiteIds: z.string().optional().describe("Comma-separated website IDs"),
    },
    async (params) => {
      try {
        return result(await cj.getLegacyCommissions(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  server.tool(
    "cj_legacy_get_item_detail",
    "DEPRECATED — Get item-level detail for advanced sale/lead commissions via legacy REST API. Returns XML.",
    {
      originalActionIds: z.string().describe("Comma-separated original action IDs (max 50)"),
    },
    async (params) => {
      try {
        return result(await cj.getLegacyItemDetail(params));
      } catch (e) {
        return errorResult(e);
      }
    }
  );

  return server;
}

// ============================================
// HTTP Transport Setup
// ============================================

type SessionConnection = {
  server: McpServer;
  transport: StreamableHTTPServerTransport;
};

const sessions = new Map<string, SessionConnection>();

app.post("/mcp", async (req, res) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;

  if (sessionId && sessions.has(sessionId)) {
    const { transport } = sessions.get(sessionId)!;
    await transport.handleRequest(req, res, req.body);
    return;
  }

  if (sessionId || !isInitializeRequest(req.body)) {
    res.status(400).json({ error: "No valid session. Send an initialize POST to /mcp first." });
    return;
  }

  const server = createServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => crypto.randomUUID(),
    onsessioninitialized: (initializedSessionId) => {
      sessions.set(initializedSessionId, { server, transport });
    },
  });

  transport.onclose = async () => {
    const sid = (transport as unknown as { sessionId?: string }).sessionId;
    if (sid) sessions.delete(sid);
    await server.close();
  };

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

app.get("/mcp", async (req, res) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;
  if (sessionId && sessions.has(sessionId)) {
    const { transport } = sessions.get(sessionId)!;
    await transport.handleRequest(req, res);
    return;
  }
  res.status(400).json({ error: "No valid session. Send a POST to /mcp first." });
});

app.delete("/mcp", async (req, res) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;
  if (sessionId && sessions.has(sessionId)) {
    const { transport } = sessions.get(sessionId)!;
    await transport.handleRequest(req, res);
    sessions.delete(sessionId);
    return;
  }
  res.status(400).json({ error: "No valid session." });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", server: "cj-mcp-server", version: "1.0.0", tools: 16 });
});

const PORT = parseInt(process.env.PORT || "9101", 10);
app.listen(PORT, "0.0.0.0", () => {
  console.log(`CJ MCP Server running on http://0.0.0.0:${PORT}/mcp`);
  console.log(`Health check: http://0.0.0.0:${PORT}/health`);
});
