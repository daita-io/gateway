import { FastifyPluginAsync } from 'fastify';

import { Solana } from '../../../chains/solana/solana';
import { logger } from '../../../services/logger';
import { DriftConnector } from '../drift';
import { DriftSpotPlaceLimitOrderRequest, DriftSpotPlaceLimitOrderResponse } from '../schemas';

export const placeSpotLimitOrderRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post<{
    Body: typeof DriftSpotPlaceLimitOrderRequest._type;
    Reply: typeof DriftSpotPlaceLimitOrderResponse._type;
  }>(
    '/place-order',
    {
      schema: {
        description: 'Place a spot limit order on Drift',
        tags: ['/connector/drift'],
        body: DriftSpotPlaceLimitOrderRequest,
        response: { 200: DriftSpotPlaceLimitOrderResponse },
      },
    },
    async (request) => {
      const body = request.body as typeof DriftSpotPlaceLimitOrderRequest._type;
      const { walletAddress, network, market, side, price, size, postOnly, tif } = body;

      try {
        const solana = await Solana.getInstance(network);
        const drift = await DriftConnector.getInstance(network);

        const isHardware = await solana.isHardwareWallet(walletAddress);
        if (isHardware) {
          throw fastify.httpErrors.badRequest('Hardware wallets are not supported for Drift trading yet');
        }

        const { signature, orderId } = await drift.placeSpotLimitOrder(
          walletAddress,
          market,
          side as any,
          price,
          size,
          {
            postOnly,
            tif,
          },
        );

        const { confirmed } = await solana.confirmTransaction(signature, 15000);
        const status = confirmed ? 1 : 0;

        return { signature, status, orderId, market, side, price, size };
      } catch (e: any) {
        if (e.statusCode) throw e;
        logger.error('Error placing Drift spot order:', e?.message || e);
        throw fastify.httpErrors.internalServerError('Internal server error');
      }
    },
  );
};

export default placeSpotLimitOrderRoute;
