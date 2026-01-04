import { describe, it, expect } from 'vitest';
import { BuyXGetYFreeRule, BulkDiscountRule, DefaultPricingRule } from './index';

describe('BuyXGetYFreeRule', () => {
    // Default: Buy 2 Get 1 Free (X=2, Y=1)
    const rule = new BuyXGetYFreeRule('APE', 2, 1);
    const unitPrice = 75;

    describe('appliesTo', () => {
        it('should apply to APE products', () => {
            expect(rule.appliesTo('APE')).toBe(true);
        });

        it('should not apply to other products', () => {
            expect(rule.appliesTo('PUNK')).toBe(false);
            expect(rule.appliesTo('MEEBIT')).toBe(false);
        });
    });

    describe('apply (Standard Buy 2 Get 1)', () => {
        it('should charge full price for 1 item', () => {
            expect(rule.apply('APE', 1, unitPrice)).toBe(75);
        });

        it('should charge full price for 2 items', () => {
            expect(rule.apply('APE', 2, unitPrice)).toBe(150);
        });

        it('should give 1 free for every 3 items (3 items = pay for 2)', () => {
            expect(rule.apply('APE', 3, unitPrice)).toBe(150);
        });

        it('should handle 4 items (pay for 3)', () => {
            expect(rule.apply('APE', 4, unitPrice)).toBe(225);
        });

        it('should handle 5 items (pay for 4)', () => {
            expect(rule.apply('APE', 5, unitPrice)).toBe(300);
        });

        it('should handle 6 items (pay for 4)', () => {
            expect(rule.apply('APE', 6, unitPrice)).toBe(300);
        });

        it('should handle 0 items', () => {
            expect(rule.apply('APE', 0, unitPrice)).toBe(0);
        });

        it('should not apply discount to non-matching products', () => {
            expect(rule.apply('PUNK', 3, 60)).toBe(180); // Full price
        });
    });

    describe('Custom Configuration', () => {
        it('should allow configuring target product', () => {
            const punkRule = new BuyXGetYFreeRule('PUNK', 2, 1);
            expect(punkRule.appliesTo('PUNK')).toBe(true);
        });

        it('should support Buy 1 Get 1 Free', () => {
            const bogoRule = new BuyXGetYFreeRule('APE', 1, 1);
            // 2 items -> 1 free
            expect(bogoRule.apply('APE', 2, unitPrice)).toBe(75);
            // 3 items -> 1 free (1 pair + 1 extra)
            expect(bogoRule.apply('APE', 3, unitPrice)).toBe(150);
        });

        it('should support Buy 4 Get 1 Free', () => {
            const rule4_1 = new BuyXGetYFreeRule('APE', 4, 1);
            // 5 items -> 1 free
            expect(rule4_1.apply('APE', 5, unitPrice)).toBe(300); // 4 * 75
        });
    });
});

describe('BulkDiscountRule', () => {
    const rule = new BulkDiscountRule('PUNK', 3, 20);
    const unitPrice = 60;

    describe('appliesTo', () => {
        it('should apply to PUNK products', () => {
            expect(rule.appliesTo('PUNK')).toBe(true);
        });

        it('should not apply to other products', () => {
            expect(rule.appliesTo('APE')).toBe(false);
            expect(rule.appliesTo('MEEBIT')).toBe(false);
        });
    });

    describe('apply', () => {
        it('should charge full price for 1 item', () => {
            expect(rule.apply('PUNK', 1, unitPrice)).toBe(60);
        });

        it('should charge full price for 2 items (below threshold)', () => {
            expect(rule.apply('PUNK', 2, unitPrice)).toBe(120);
        });

        it('should apply 20% discount for 3 items (48 ETH each)', () => {
            // 60 * 0.8 = 48 per item, 3 * 48 = 144
            expect(rule.apply('PUNK', 3, unitPrice)).toBe(144);
        });

        it('should apply 20% discount for 4 items', () => {
            // 4 * 48 = 192
            expect(rule.apply('PUNK', 4, unitPrice)).toBe(192);
        });

        it('should handle 0 items', () => {
            expect(rule.apply('PUNK', 0, unitPrice)).toBe(0);
        });

        it('should not apply discount to non-matching products', () => {
            expect(rule.apply('APE', 3, 75)).toBe(225); // Full price
        });
    });

    describe('custom configuration', () => {
        it('should allow configuring different product', () => {
            const meebitRule = new BulkDiscountRule('MEEBIT', 5, 10);
            expect(meebitRule.appliesTo('MEEBIT')).toBe(true);
        });

        it('should allow different min quantity', () => {
            const rule5 = new BulkDiscountRule('PUNK', 5, 20);
            expect(rule5.apply('PUNK', 4, unitPrice)).toBe(240);
            expect(rule5.apply('PUNK', 5, unitPrice)).toBe(240);
        });

        it('should allow different discount percentage', () => {
            const rule50 = new BulkDiscountRule('PUNK', 3, 50);
            expect(rule50.apply('PUNK', 3, unitPrice)).toBe(90);
        });
    });
});

describe('DefaultPricingRule', () => {
    const rule = new DefaultPricingRule();

    describe('appliesTo', () => {
        it('should apply to all products', () => {
            expect(rule.appliesTo('APE')).toBe(true);
            expect(rule.appliesTo('PUNK')).toBe(true);
            expect(rule.appliesTo('MEEBIT')).toBe(true);
        });
    });

    describe('apply', () => {
        it('should calculate simple quantity * price', () => {
            expect(rule.apply('APE', 3, 75)).toBe(225);
            expect(rule.apply('PUNK', 4, 60)).toBe(240);
            expect(rule.apply('MEEBIT', 10, 4)).toBe(40);
        });

        it('should handle 0 items', () => {
            expect(rule.apply('APE', 0, 75)).toBe(0);
        });
    });
});
