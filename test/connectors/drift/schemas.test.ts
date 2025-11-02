import { Type } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

import * as Drift from '../../../src/connectors/drift/schemas';

describe('Drift Schema Tests', () => {
  it('DriftPerpPlaceLimitOrderRequest should contain expected fields', () => {
    const props = Object.keys(Drift.DriftPerpPlaceLimitOrderRequest.properties);
    expect(props).toEqual(expect.arrayContaining(['walletAddress', 'network', 'market', 'side', 'price', 'size']));
  });

  it('DriftPerpPlaceLimitOrderResponse should contain expected fields', () => {
    const props = Object.keys(Drift.DriftPerpPlaceLimitOrderResponse.properties);
    expect(props).toEqual(expect.arrayContaining(['signature', 'status', 'market', 'side', 'price', 'size']));
  });

  it('DriftPerpCancelOrderRequest should contain expected fields', () => {
    const props = Object.keys(Drift.DriftPerpCancelOrderRequest.properties);
    expect(props).toEqual(expect.arrayContaining(['walletAddress', 'network', 'orderId']));
  });

  it('DriftSpotPlaceLimitOrderRequest should contain expected fields', () => {
    const props = Object.keys(Drift.DriftSpotPlaceLimitOrderRequest.properties);
    expect(props).toEqual(expect.arrayContaining(['walletAddress', 'network', 'market', 'side', 'price', 'size']));
  });

  it('DriftSpotCancelOrderRequest should contain expected fields', () => {
    const props = Object.keys(Drift.DriftSpotCancelOrderRequest.properties);
    expect(props).toEqual(expect.arrayContaining(['walletAddress', 'network', 'orderId']));
  });

  it('Sample requests validate against schemas', () => {
    const placeReq = {
      walletAddress: '7aaee2311351ac9e4de53bf981fd3c882969e4edcd8e858b4eac50f6b8a41112',
      network: 'mainnet-beta',
      market: 'SOL-PERP',
      side: 'BUY',
      price: 150.25,
      size: 0.1,
    } as any;

    expect(Value.Check(Drift.DriftPerpPlaceLimitOrderRequest as any, placeReq)).toBe(true);

    const cancelReq = {
      walletAddress: '7aaee2311351ac9e4de53bf981fd3c882969e4edcd8e858b4eac50f6b8a41112',
      network: 'mainnet-beta',
      orderId: 123,
    } as any;

    expect(Value.Check(Drift.DriftPerpCancelOrderRequest as any, cancelReq)).toBe(true);

    const spotPlaceReq = {
      walletAddress: '7aaee2311351ac9e4de53bf981fd3c882969e4edcd8e858b4eac50f6b8a41112',
      network: 'mainnet-beta',
      market: 'SOL',
      side: 'SELL',
      price: 150.25,
      size: 0.1,
    } as any;
    expect(Value.Check(Drift.DriftSpotPlaceLimitOrderRequest as any, spotPlaceReq)).toBe(true);

    const spotCancelReq = {
      walletAddress: '7aaee2311351ac9e4de53bf981fd3c882969e4edcd8e858b4eac50f6b8a41112',
      network: 'mainnet-beta',
      orderId: 456,
    } as any;
    expect(Value.Check(Drift.DriftSpotCancelOrderRequest as any, spotCancelReq)).toBe(true);
  });
});
