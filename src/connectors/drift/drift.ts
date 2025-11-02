import { Wallet as AnchorWallet } from '@coral-xyz/anchor';
import axios from 'axios';

import { Solana } from '../../chains/solana/solana';
import { logger } from '../../services/logger';

// Use require to avoid strict type coupling with SDK
// eslint-disable-next-line @typescript-eslint/no-var-requires
const driftSdk: any = require('@drift-labs/sdk');

export class DriftConnector {
  private static _instances: { [network: string]: DriftConnector } = {};
  private solana: Solana;

  private constructor() {
    this.solana = null as any;
  }

  public static async getInstance(network: string): Promise<DriftConnector> {
    if (!this._instances[network]) {
      const inst = new DriftConnector();
      await inst.init(network);
      this._instances[network] = inst;
    }
    return this._instances[network];
  }

  private async init(network: string) {
    this.solana = await Solana.getInstance(network);
  }

  private async getPerpMarketIndex(symbol: string): Promise<number> {
    try {
      const url = 'https://data.api.drift.trade/contracts';
      const { data } = await axios.get(url);
      const perp = (data?.contracts || []).find(
        (c: any) => c.marketType === 'perp' && (c.marketName === symbol || c.name === symbol),
      );
      if (!perp) throw new Error(`Unknown perp market: ${symbol}`);
      return perp.marketIndex;
    } catch (e: any) {
      logger.error('Failed to resolve market index:', e?.message || e);
      throw new Error(`Failed to resolve perp market index for ${symbol}`);
    }
  }

  private async getSpotMarketIndex(symbol: string): Promise<number> {
    try {
      const url = 'https://data.api.drift.trade/contracts';
      const { data } = await axios.get(url);
      const spot = (data?.contracts || []).find(
        (c: any) =>
          c.marketType === 'spot' &&
          [c.marketName, c.name, c.symbol, c.baseSymbol].filter(Boolean).some((v: string) => v === symbol),
      );
      if (!spot) throw new Error(`Unknown spot market: ${symbol}`);
      return spot.marketIndex;
    } catch (e: any) {
      logger.error('Failed to resolve spot market index:', e?.message || e);
      throw new Error(`Failed to resolve spot market index for ${symbol}`);
    }
  }

  private async buildClient(wallet: AnchorWallet, env: string): Promise<any> {
    // Create DriftClient using connection and wallet
    const client = new driftSdk.DriftClient({ connection: this.solana.connection, wallet, env });
    await client.subscribe();
    try {
      // Initialize user if needed
      if (!client.getUser() || !client.getUser().userAccountPublicKey) {
        await client.initializeUser();
      }
    } catch (e) {
      logger.warn('initializeUser skipped/failed (might already exist):', (e as any)?.message || e);
    }
    return client;
  }

  public async placePerpLimitOrder(
    walletAddress: string,
    market: string,
    side: 'BUY' | 'SELL',
    price: number,
    size: number,
    opts?: { postOnly?: boolean; reduceOnly?: boolean; tif?: 'GTC' | 'IOC' | 'FOK' },
  ): Promise<{ signature: string; orderId?: number }> {
    // Only software wallets supported initially
    const keypair = await this.solana.getWallet(walletAddress);
    const wallet = new AnchorWallet(keypair as any);
    const env = this.solana.network.includes('devnet') ? 'devnet' : 'mainnet-beta';

    const client = await this.buildClient(wallet, env);
    const marketIndex = await this.getPerpMarketIndex(market);

    // Map flags
    const direction = side === 'BUY' ? 'long' : 'short';
    const orderType = 'limit';

    // Place order via SDK (parameters intentionally kept generic)
    const params = {
      marketType: 'perp',
      marketIndex,
      orderType,
      direction,
      price,
      baseAssetAmount: size,
      postOnly: !!opts?.postOnly,
      reduceOnly: !!opts?.reduceOnly,
      tif: opts?.tif || 'GTC',
    };

    const sig = await client.placePerpOrder(params);
    let orderId: number | undefined;
    try {
      const user = client.getUser();
      const last = user?.getOpenOrdersAccounts()?.[0]?.orders?.slice(-1)?.[0];
      if (last?.orderId != null) orderId = Number(last.orderId);
    } catch (e) {
      // ignore inability to derive order id
    }

    return { signature: sig, orderId };
  }

  public async cancelOrder(walletAddress: string, orderId: number, market?: string): Promise<{ signature: string }> {
    const keypair = await this.solana.getWallet(walletAddress);
    const wallet = new AnchorWallet(keypair as any);
    const env = this.solana.network.includes('devnet') ? 'devnet' : 'mainnet-beta';

    const client = await this.buildClient(wallet, env);

    if (market) {
      const marketIndex = await this.getPerpMarketIndex(market);
      await client.fetchAccounts();
      const sig = await client.cancelOrder({ orderId, marketType: 'perp', marketIndex });
      return { signature: sig };
    }

    const sig = await client.cancelOrder({ orderId });
    return { signature: sig };
  }

  public async placeSpotLimitOrder(
    walletAddress: string,
    market: string,
    side: 'BUY' | 'SELL',
    price: number,
    size: number,
    opts?: { postOnly?: boolean; tif?: 'GTC' | 'IOC' | 'FOK' },
  ): Promise<{ signature: string; orderId?: number }> {
    const keypair = await this.solana.getWallet(walletAddress);
    const wallet = new AnchorWallet(keypair as any);
    const env = this.solana.network.includes('devnet') ? 'devnet' : 'mainnet-beta';

    const client = await this.buildClient(wallet, env);
    const marketIndex = await this.getSpotMarketIndex(market);

    const direction = side === 'BUY' ? 'long' : 'short';
    const orderType = 'limit';

    const params = {
      marketType: 'spot',
      marketIndex,
      orderType,
      direction,
      price,
      baseAssetAmount: size,
      postOnly: !!opts?.postOnly,
      tif: opts?.tif || 'GTC',
    };

    const placeFn = (client as any).placeSpotOrder || (client as any).placeOrder || (client as any).placePerpOrder; // fallback
    const sig = await placeFn.call(client, params);

    let orderId: number | undefined;
    try {
      const user = client.getUser();
      const last = user?.getOpenOrdersAccounts()?.[0]?.orders?.slice(-1)?.[0];
      if (last?.orderId != null) orderId = Number(last.orderId);
    } catch (e) {
      // ignore inability to derive order id
    }

    return { signature: sig, orderId };
  }

  public async cancelSpotOrder(
    walletAddress: string,
    orderId: number,
    market?: string,
  ): Promise<{ signature: string }> {
    const keypair = await this.solana.getWallet(walletAddress);
    const wallet = new AnchorWallet(keypair as any);
    const env = this.solana.network.includes('devnet') ? 'devnet' : 'mainnet-beta';

    const client = await this.buildClient(wallet, env);

    if (market) {
      const marketIndex = await this.getSpotMarketIndex(market);
      await client.fetchAccounts();
      const sig = await client.cancelOrder({ orderId, marketType: 'spot', marketIndex });
      return { signature: sig };
    }

    const sig = await client.cancelOrder({ orderId });
    return { signature: sig };
  }
}
