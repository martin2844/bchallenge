import type { PriceProvider } from '../types';
import type { ProductCode } from '../../catalog';

export class MockPriceProvider implements PriceProvider {
    private readonly prices: Record<ProductCode, number>;

    constructor() {
        // From the challenge itself
        this.prices = {
            APE: 75,
            PUNK: 60,
            MEEBIT: 4,
        }
    }

    getPrice(productCode: ProductCode): number {
        const price = this.prices[productCode];
        if (price === undefined) {
            throw new Error(`Unknown product code: ${productCode}`);
        }
        return price;
    }
}
