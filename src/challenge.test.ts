import { describe, it, expect, beforeEach } from 'vitest';
import { Checkout } from './checkout';
import { BuyXGetYFreeRule, BulkDiscountRule } from './pricing/rules';

describe('Checkout', () => {
    const standardRules = [
        new BuyXGetYFreeRule('APE', 2, 1),
        new BulkDiscountRule('PUNK', 3, 20),
    ];

    let checkout: Checkout;

    beforeEach(() => {
        checkout = new Checkout(standardRules);
    });

    describe('Challenge Test Cases', () => {
        it('should calculate: APE, PUNK, MEEBIT = 139 ETH', () => {
            checkout.scan('APE').scan('PUNK').scan('MEEBIT');
            expect(checkout.total()).toBe(139);
        });

        it('should calculate: APE, PUNK, APE = 210 ETH', () => {
            checkout.scan('APE').scan('PUNK').scan('APE');
            expect(checkout.total()).toBe(210);
        });

        it('should calculate: PUNK, PUNK, PUNK, APE, PUNK = 267 ETH', () => {
            checkout.scan('PUNK').scan('PUNK').scan('PUNK').scan('APE').scan('PUNK');
            expect(checkout.total()).toBe(267);
        });

        it('should calculate: APE, PUNK, APE, APE, MEEBIT, PUNK, PUNK = 298 ETH', () => {
            checkout
                .scan('APE')
                .scan('PUNK')
                .scan('APE')
                .scan('APE')
                .scan('MEEBIT')
                .scan('PUNK')
                .scan('PUNK');
            expect(checkout.total()).toBe(298);
        });
    });

    describe('scan', () => {
        it('should add items to cart', () => {
            checkout.scan('APE');
            const items = checkout.getItems();
            expect(items.get('APE')).toBe(1);
        });

        it('should increment quantity when scanning same item', () => {
            checkout.scan('APE').scan('APE').scan('APE');
            const items = checkout.getItems();
            expect(items.get('APE')).toBe(3);
        });

        it('should support method chaining', () => {
            const result = checkout.scan('APE').scan('PUNK');
            expect(result).toBe(checkout);
        });

        it('should throw error for invalid product code', () => {
            expect(() => checkout.scan('INVALID')).toThrow('Invalid product code: INVALID');
        });

        it('should handle items scanned in any order', () => {
            checkout.scan('MEEBIT').scan('APE').scan('PUNK').scan('APE').scan('PUNK');
            const items = checkout.getItems();
            expect(items.get('APE')).toBe(2);
            expect(items.get('PUNK')).toBe(2);
            expect(items.get('MEEBIT')).toBe(1);
        });
    });

    describe('total', () => {
        it('should return 0 for empty cart', () => {
            expect(checkout.total()).toBe(0);
        });

        it('should be idempotent (same result on multiple calls)', () => {
            checkout.scan('APE').scan('PUNK');
            const total1 = checkout.total();
            const total2 = checkout.total();
            const total3 = checkout.total();
            expect(total1).toBe(total2);
            expect(total2).toBe(total3);
            expect(total1).toBe(135); // 75 + 60
        });

        it('should use default rule when no specific rule applies', () => {
            // MEEBIT has no special rules
            checkout.scan('MEEBIT').scan('MEEBIT').scan('MEEBIT');
            expect(checkout.total()).toBe(12); // 3 × 4 = 12
        });
    });

    describe('clear', () => {
        it('should reset the cart', () => {
            checkout.scan('APE').scan('PUNK');
            checkout.clear();
            expect(checkout.total()).toBe(0);
            expect(checkout.getItems().size).toBe(0);
        });

        it('should support method chaining', () => {
            const result = checkout.scan('APE').clear();
            expect(result).toBe(checkout);
        });

        it('should allow reuse after clearing', () => {
            checkout.scan('APE').scan('APE').scan('APE');
            expect(checkout.total()).toBe(150); // Buy 2 get 1 free

            checkout.clear();
            checkout.scan('PUNK').scan('PUNK').scan('PUNK');
            expect(checkout.total()).toBe(144); // Bulk discount
        });
    });

    describe('getItems', () => {
        it('should return a copy of the cart', () => {
            checkout.scan('APE');
            const items = checkout.getItems();
            items.set('APE', 999); // Mutate the copy
            expect(checkout.getItems().get('APE')).toBe(1); // Original unchanged
        });
    });

    describe('constructor options', () => {
        it('should work with no rules (uses default)', () => {
            const noRulesCheckout = new Checkout();
            noRulesCheckout.scan('APE').scan('APE').scan('APE');
            // No buy 2 get 1 free rule, so full price
            expect(noRulesCheckout.total()).toBe(225);
        });

        it('should allow custom price provider', () => {
            const customProvider = {
                getPrice: (code: string) => code === 'APE' ? 100 : 0
            };
            const customCheckout = new Checkout([], customProvider);
            customCheckout.scan('APE');
            expect(customCheckout.total()).toBe(100);
        });
    });
});
