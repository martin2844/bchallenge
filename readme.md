# Fuul Backend Code Challenge

## Quick Start
```bash
npm install
npm run test ./src/challenge.test.ts
```

## Overview
- **`src/challenge.test.ts`**: Contains the integration tests that verify the specific scenarios requested in the challenge instructions. It acts as the proof of correctness.
- **`src/index.ts`**: The main entry point, exporting the public API (`Checkout`, rules, types) for consumers of this library.

## Design Decisions

**Number vs BigInt**:
For this challenge, we use standard JavaScript `number` (integers) for simplicity.
In a real production environment handling crypto assets, we would strictly use `BigInt` (representing values in **wei** or smallest units) to avoid any potential floating-point precision issues or overflow with large values.

**Modular Architecture**:
Logic is separated into distinct domains (`catalog`, `checkout`, `pricing`) to mimic a scalable production codebase, prioritizing separation of concerns over simplicity for this specific challenge.

**Class-Based Design**:
We utilized ES6 classes (`Checkout`) to maintain stateful cart data and encapsulate logic, aligning with the provided challenge snippets and object-oriented practices.

**Strategy Pattern**:
Pricing rules implement a common `PricingRule` interface. This allows the system to be "open for extension, closed for modification"—new rules can be added without changing the core `Checkout` logic.

**Dependency Injection**:
The `Checkout` class accepts `PricingRule[]` and `PriceProvider` as dependencies. This makes the system highly testable and decoupled from specific implementations (e.g., swapping `MockPriceProvider` for a real API client).

## Extensibility
The system is designed to be easily extended:

- **Adding Products**: Simply add to the `VALID_PRODUCT_CODES` set in `src/catalog/product-catalog.ts` (and update the schema/types if needed).
- **Adding Rules**: Create a new class implementing the `PricingRule` interface in `src/pricing/rules/`, and inject it into the `Checkout` constructor.
- **Adding Providers**: Implement the `PriceProvider` interface (e.g., `OpenSeaProvider`) and pass it to the `Checkout` constructor. No changes to core checkout logic required.