import { ProductCode } from '../catalog';

export interface CartItem {
    productCode: ProductCode;
    quantity: number;
}
