import { FastifyPluginAsync } from 'fastify';

import { Solana } from '../../../chains/solana/solana';
import { logger } from '../../../services/logger';
import { DriftConnector } from '../drift';
import { DriftPerpPlaceLimitOrderRequest, DriftPerpPlaceLimitOrderResponse } from '../schemas';

export const placePerpLimitOrderRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post<{
    Body: typeof DriftPerpPlaceLimitOrderRequest._type;
    Reply: typeof DriftPerpPlaceLimitOrderResponse._type;
  }>(
    '/place-order',
    {
      schema: {
        description: 'Place a perp limit order on Drift',
        tags: ['/connector/drift'],
        body: DriftPerpPlaceLimitOrderRequest,
        response: { 200: DriftPerpPlaceLimitOrderResponse },
      },
    },
    async (request) => {
      const body = request.body as typeof DriftPerpPlaceLimitOrderRequest._type;
      const { walletAddress, network, market, side, price, size, postOnly, reduceOnly, tif } = body;

      try {
        const solana = await Solana.getInstance(network);
        const drift = await DriftConnector.getInstance(network);

        const isHardware = await solana.isHardwareWallet(walletAddress);
        if (isHardware) {
          throw fastify.httpErrors.badRequest('Hardware wallets are not supported for Drift trading yet');
        }

        const { signature, orderId } = await drift.placePerpLimitOrder(
          walletAddress,
          market,
          side as any,
          price,
          size,
          {
            postOnly,
            reduceOnly,
            tif,
          },
        );

        // We can’t easily derive confirmation here as SDK handles sending; poll via Solana service
        const { confirmed, txData } = await solana.confirmTransaction(signature, 15000);
        const status = confirmed ? 1 : 0;

        return {
          signature,
          status,
          orderId,
          market,
          side,
          price,
          size,
        };
      } catch (e: any) {
        if (e.statusCode) throw e;
        logger.error('Error placing Drift perp order:', e?.message || e);
        throw fastify.httpErrors.internalServerError('Internal server error');
      }
    },
  );
};

export default placePerpLimitOrderRoute;
