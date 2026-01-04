import type { PricingRule } from '../types';
import type { ProductCode } from '../../catalog';

export class BulkDiscountRule implements PricingRule {
    private readonly targetProduct: ProductCode;
    private readonly minQuantity: number;
    private readonly discountPercent: number;

    constructor(
        targetProduct: ProductCode = 'PUNK',
        minQuantity: number = 3,
        discountPercent: number = 20
    ) {
        this.targetProduct = targetProduct;
        this.minQuantity = minQuantity;
        this.discountPercent = discountPercent;
    }

    appliesTo(productCode: ProductCode): boolean {
        return productCode === this.targetProduct;
    }

    apply(productCode: ProductCode, quantity: number, unitPrice: number): number {
        if (!this.appliesTo(productCode) || quantity < this.minQuantity) {
            return quantity * unitPrice;
        }

        // Calculate discounted price using integer math
        // discount = unitPrice * discountPercent / 100
        const discount = Math.floor((unitPrice * this.discountPercent) / 100);
        const discountedPrice = unitPrice - discount;

        return quantity * discountedPrice;
    }
}
