/**
 * FILE: products.ts
 * PURPOSE: Static definitions of liquor item products permitted under tracking.
 * USED IN: Product selector interface, receipts, transaction logging, and analytics.
 * KEY CONSTANTS: PRODUCTS
 */

import { Product } from "../types";

export const PRODUCTS: Product[] = [
  { id: "W750", label: "Whisky 750ml", emoji: "🥃", category: "spirits" },
  { id: "B750", label: "Brandy 750ml", emoji: "🥃", category: "spirits" },
  { id: "R750", label: "Rum 750ml", emoji: "🥃", category: "spirits" },
  { id: "BE650", label: "Beer 650ml", emoji: "🍺", category: "beer" },
  { id: "WI750", label: "Wine 750ml", emoji: "🍷", category: "wine" },
  { id: "B375", label: "Brandy 375ml", emoji: "🥃", category: "spirits" }
];
