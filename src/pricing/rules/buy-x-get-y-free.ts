import type { PricingRule } from '../types';
import type { ProductCode } from '../../catalog';

/**
 * Buy X Get Y Free pricing rule.
 *
 * Generic rule where for every purchase of X items, the customer gets Y items for free.
 * The "bundle size" is considered X + Y.
 *
 * Example: Buy 2 Get 1 Free (X=2, Y=1)
 * - Bundle size = 3
 * - Format: 3 items for price of 2
 *
 * Logic:
 * - totalBundles = floor(quantity / (X + Y))
 * - freeItems = totalBundles * Y
 * - paidItems = quantity - freeItems
 */
export class BuyXGetYFreeRule implements PricingRule {
    private readonly targetProduct: ProductCode;
    private readonly buyQuantity: number;
    private readonly freeQuantity: number;

    /**
     * @param targetProduct - The product code this rule applies to
     * @param buyQuantity - Number of items customer pays for (X)
     * @param freeQuantity - Number of items customer gets for free (Y)
     */
    constructor(
        targetProduct: ProductCode = 'APE',
        buyQuantity: number = 2,
        freeQuantity: number = 1
    ) {
        this.targetProduct = targetProduct;
        this.buyQuantity = buyQuantity;
        this.freeQuantity = freeQuantity;
    }

    appliesTo(productCode: ProductCode): boolean {
        return productCode === this.targetProduct;
    }

    apply(productCode: ProductCode, quantity: number, unitPrice: number): number {
        if (!this.appliesTo(productCode)) {
            return quantity * unitPrice;
        }

        const bundleSize = this.buyQuantity + this.freeQuantity;

        // Calculate number of full bundles containing free items
        const totalBundles = Math.floor(quantity / bundleSize);

        // Total free items customer is entitled to
        const totalFreeItems = totalBundles * this.freeQuantity;

        // Total items customer actually pays for
        const paidItems = quantity - totalFreeItems;

        return paidItems * unitPrice;
    }
}
