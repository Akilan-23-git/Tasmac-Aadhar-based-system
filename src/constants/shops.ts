/**
 * FILE: shops.ts
 * PURPOSE: Static definitions of TASMAC shops and outlet locations mapped on geolocations.
 * USED IN: Maps, analytics dashboard KPIs, logs, and shop terminal configurations.
 * KEY CONSTANTS: SHOP_LOCATIONS
 */

import { ShopLocation } from "../types";

export const SHOP_LOCATIONS: ShopLocation[] = [
  { id: "TN-CB-1042", name: "Gandhipuram TASMAC", district: "Coimbatore", lat: 11.0168, lng: 76.9558 },
  { id: "TN-CB-1089", name: "RS Puram TASMAC", district: "Coimbatore", lat: 11.0018, lng: 76.9628 },
  { id: "TN-CB-1101", name: "Peelamedu TASMAC", district: "Coimbatore", lat: 11.0270, lng: 77.0270 }
];
