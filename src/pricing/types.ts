import { ProductCode } from '../catalog';

export interface PriceProvider {
    getPrice(productCode: ProductCode): number;
}

export interface PricingRule {
    apply(productCode: ProductCode, quantity: number, unitPrice: number): number;
    appliesTo(productCode: ProductCode): boolean;
}
