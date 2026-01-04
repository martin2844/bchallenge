// Domain Types
export type { ProductCode } from './catalog';
export type { PriceProvider, PricingRule } from './pricing/types';
export type { CartItem } from './checkout/types';

// Catalog
export { isValidProductCode, VALID_PRODUCT_CODES } from './catalog';

// Checkout Orchestrator
export { Checkout } from './checkout';

// Pricing
export { MockPriceProvider } from './pricing/provider';
export {
    BuyXGetYFreeRule,
    BulkDiscountRule,
    DefaultPricingRule,
} from './pricing/rules';
