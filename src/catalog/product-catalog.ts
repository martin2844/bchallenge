
import { z } from 'zod';

export const ProductCodeSchema = z.string().min(1).regex(/^[A-Z0-9_]+$/);

export type ProductCode = z.infer<typeof ProductCodeSchema>;

// In-memory "Database" of valid products
export const VALID_PRODUCT_CODES = new Set<string>(['APE', 'PUNK', 'MEEBIT']);

export function isValidProductCode(code: string): code is ProductCode {
    const parseResult = ProductCodeSchema.safeParse(code);
    if (!parseResult.success) {
        return false;
    }
    return VALID_PRODUCT_CODES.has(code);
}
