import type { PricingRule } from '../types';
import type { ProductCode } from '../../catalog';

export class DefaultPricingRule implements PricingRule {
    appliesTo(_productCode: ProductCode): boolean {
        // This is a catch-all rule
        return true;
    }

    apply(_productCode: ProductCode, quantity: number, unitPrice: number): number {
        return quantity * unitPrice;
    }
}