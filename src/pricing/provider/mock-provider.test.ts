import { describe, it, expect } from 'vitest';
import { MockPriceProvider } from './mock-provider';

describe('MockPriceProvider', () => {
    describe('getPrice', () => {
        it('should return default price for APE', () => {
            const provider = new MockPriceProvider();
            expect(provider.getPrice('APE')).toBe(75);
        });

        it('should return default price for PUNK', () => {
            const provider = new MockPriceProvider();
            expect(provider.getPrice('PUNK')).toBe(60);
        });

        it('should return default price for MEEBIT', () => {
            const provider = new MockPriceProvider();
            expect(provider.getPrice('MEEBIT')).toBe(4);
        });



        it('should throw error for invalid product code', () => {
            const provider = new MockPriceProvider();
            expect(() => provider.getPrice('INVALID')).toThrow('Unknown product code: INVALID');
        });
    });
});
