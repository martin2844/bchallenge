import type { PriceProvider, PricingRule } from '../pricing/types';
import type { ProductCode } from '../catalog';
import { MockPriceProvider } from '../pricing/provider';
import { DefaultPricingRule } from '../pricing/rules';
import { isValidProductCode } from '../catalog';

export class Checkout {
    // In prod all instances of number here should be BigInt - we'd use wei instead of ETH as unit of value
    private readonly cart: Map<ProductCode, number> = new Map();
    private readonly pricingRules: PricingRule[];
    private readonly priceProvider: PriceProvider;
    private readonly defaultRule: DefaultPricingRule = new DefaultPricingRule();

    constructor(
        pricingRules: PricingRule[] = [],
        priceProvider?: PriceProvider
    ) {
        this.pricingRules = pricingRules;
        this.priceProvider = priceProvider ?? new MockPriceProvider();
    }

    scan(productCode: string): this {
        // Validation delegated to ProductCatalog
        if (!isValidProductCode(productCode)) {
            throw new Error(`Invalid product code: ${productCode}`);
        }

        const currentQuantity = this.cart.get(productCode) ?? 0;
        this.cart.set(productCode, currentQuantity + 1);

        // Allows chaining
        return this;
    }

    total(): number {
        let total = 0;

        for (const [productCode, quantity] of this.cart) {
            const unitPrice = this.priceProvider.getPrice(productCode);
            const rule = this.findApplicableRule(productCode);
            total += rule.apply(productCode, quantity, unitPrice);
        }

        return total;
    }

    clear(): this {
        this.cart.clear();
        return this;
    }

    getItems(): Map<ProductCode, number> {
        return new Map(this.cart);
    }

    private findApplicableRule(productCode: ProductCode): PricingRule {
        for (const rule of this.pricingRules) {
            if (rule.appliesTo(productCode)) {
                return rule;
            }
        }
        return this.defaultRule;
    }
}
