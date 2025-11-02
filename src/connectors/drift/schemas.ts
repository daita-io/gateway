import { Type } from '@sinclair/typebox';

import { getSolanaChainConfig } from '../../chains/solana/solana.config';

import { DriftConfig } from './drift.config';

const solanaChainConfig = getSolanaChainConfig();

// PERP
export const DriftPerpPlaceLimitOrderRequest = Type.Object({
  walletAddress: Type.String({
    description: 'Solana wallet address placing the order',
    default: solanaChainConfig.defaultWallet,
  }),
  network: Type.Optional(
    Type.String({
      description: 'Solana network',
      default: solanaChainConfig.defaultNetwork,
      enum: [...DriftConfig.networks],
    }),
  ),
  market: Type.String({ description: 'Perp market symbol, e.g. SOL-PERP' }),
  side: Type.Union([Type.Literal('BUY'), Type.Literal('SELL')], { description: 'Order side' }),
  price: Type.Number({ description: 'Limit price in quote terms' }),
  size: Type.Number({ description: 'Base asset amount (e.g. in SOL for SOL-PERP)' }),
  postOnly: Type.Optional(Type.Boolean({ description: 'Post-only flag' })),
  reduceOnly: Type.Optional(Type.Boolean({ description: 'Reduce-only flag' })),
  tif: Type.Optional(
    Type.Union([Type.Literal('GTC'), Type.Literal('IOC'), Type.Literal('FOK')], { description: 'Time in force' }),
  ),
});

export const DriftPerpPlaceLimitOrderResponse = Type.Object({
  signature: Type.String({ description: 'Transaction signature' }),
  status: Type.Number({ description: '1=confirmed, 0=pending, -1=failed' }),
  orderId: Type.Optional(Type.Number({ description: 'Placed order ID if available' })),
  market: Type.String({ description: 'Market symbol' }),
  side: Type.String({ description: 'BUY or SELL' }),
  price: Type.Number({ description: 'Limit price' }),
  size: Type.Number({ description: 'Order size' }),
});

export const DriftPerpCancelOrderRequest = Type.Object({
  walletAddress: Type.String({ description: 'Solana wallet address', default: solanaChainConfig.defaultWallet }),
  network: Type.Optional(
    Type.String({
      description: 'Solana network',
      default: solanaChainConfig.defaultNetwork,
      enum: [...DriftConfig.networks],
    }),
  ),
  market: Type.Optional(Type.String({ description: 'Perp market symbol, e.g. SOL-PERP' })),
  orderId: Type.Number({ description: 'Order ID to cancel' }),
});

export const DriftPerpCancelOrderResponse = Type.Object({
  signature: Type.String({ description: 'Transaction signature' }),
  status: Type.Number({ description: '1=confirmed, 0=pending, -1=failed' }),
  orderId: Type.Number({ description: 'Canceled order ID' }),
  market: Type.Optional(Type.String({ description: 'Market symbol' })),
});

// SPOT
export const DriftSpotPlaceLimitOrderRequest = Type.Object({
  walletAddress: Type.String({
    description: 'Solana wallet address placing the order',
    default: solanaChainConfig.defaultWallet,
  }),
  network: Type.Optional(
    Type.String({
      description: 'Solana network',
      default: solanaChainConfig.defaultNetwork,
      enum: [...DriftConfig.networks],
    }),
  ),
  market: Type.String({ description: 'Spot market base symbol, e.g. SOL' }),
  side: Type.Union([Type.Literal('BUY'), Type.Literal('SELL')], { description: 'Order side' }),
  price: Type.Number({ description: 'Limit price in quote terms' }),
  size: Type.Number({ description: 'Base asset amount (e.g. SOL amount for SOL/USDC)' }),
  postOnly: Type.Optional(Type.Boolean({ description: 'Post-only flag' })),
  tif: Type.Optional(
    Type.Union([Type.Literal('GTC'), Type.Literal('IOC'), Type.Literal('FOK')], { description: 'Time in force' }),
  ),
});

export const DriftSpotPlaceLimitOrderResponse = Type.Object({
  signature: Type.String({ description: 'Transaction signature' }),
  status: Type.Number({ description: '1=confirmed, 0=pending, -1=failed' }),
  orderId: Type.Optional(Type.Number({ description: 'Placed order ID if available' })),
  market: Type.String({ description: 'Market symbol' }),
  side: Type.String({ description: 'BUY or SELL' }),
  price: Type.Number({ description: 'Limit price' }),
  size: Type.Number({ description: 'Order size' }),
});

export const DriftSpotCancelOrderRequest = Type.Object({
  walletAddress: Type.String({ description: 'Solana wallet address', default: solanaChainConfig.defaultWallet }),
  network: Type.Optional(
    Type.String({
      description: 'Solana network',
      default: solanaChainConfig.defaultNetwork,
      enum: [...DriftConfig.networks],
    }),
  ),
  market: Type.Optional(Type.String({ description: 'Spot market base symbol, e.g. SOL' })),
  orderId: Type.Number({ description: 'Order ID to cancel' }),
});

export const DriftSpotCancelOrderResponse = Type.Object({
  signature: Type.String({ description: 'Transaction signature' }),
  status: Type.Number({ description: '1=confirmed, 0=pending, -1=failed' }),
  orderId: Type.Number({ description: 'Canceled order ID' }),
  market: Type.Optional(Type.String({ description: 'Market symbol' })),
});
