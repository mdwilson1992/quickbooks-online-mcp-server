import { quickbooksClient } from "../clients/quickbooks-client.js";
import { ToolResponse } from "../types/tool-response.js";
import { formatError } from "../helpers/format-error.js";
import { buildQuickbooksSearchCriteria } from "../helpers/build-quickbooks-search-criteria.js";

/**
 * Search purchases in QuickBooks Online that match given criteria
 */
export async function searchQuickbooksPurchases(params: any): Promise<ToolResponse<any>> {
  try {
    await quickbooksClient.authenticate();
    const quickbooks = quickbooksClient.getQuickbooks();

    let criteria = buildQuickbooksSearchCriteria(params);
    
    // Convert array format to simple object format for findPurchases
    // findPurchases doesn't support array format, only simple objects or query strings
    if (Array.isArray(criteria)) {
      const simpleObject: Record<string, any> = {};
      
      criteria.forEach((item: any) => {
        // Convert filter items with operator '=' to simple key-value pairs
        if (item.field && item.value !== undefined && item.operator === '=') {
          simpleObject[item.field] = item.value;
        } else if (item.field === 'limit' && typeof item.value === 'number') {
          simpleObject.limit = item.value;
        } else if (item.field === 'offset' && typeof item.value === 'number') {
          simpleObject.offset = item.value;
        } else if (item.field === 'asc' && item.value) {
          simpleObject.asc = item.value;
        } else if (item.field === 'desc' && item.value) {
          simpleObject.desc = item.value;
        } else if (item.field === 'fetchAll' && item.value) {
          simpleObject.fetchAll = item.value;
        } else if (item.field === 'count' && item.value) {
          simpleObject.count = item.value;
        }
      });
      
      criteria = simpleObject;
    }

    return new Promise((resolve) => {
      quickbooks.findPurchases(criteria, (err: any, purchases: any) => {
        if (err) {
          resolve({
            result: null,
            isError: true,
            error: formatError(err),
          });
        } else {
          resolve({
            result: purchases,
            isError: false,
            error: null,
          });
        }
      });
    });
  } catch (error) {
    return {
      result: null,
      isError: true,
      error: formatError(error),
    };
  }
} 