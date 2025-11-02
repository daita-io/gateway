import { getAvailableSolanaNetworks } from '../../chains/solana/solana.utils';
import { AvailableNetworks } from '../../services/base';

export namespace DriftConfig {
  export const chain = 'solana';
  export const networks = getAvailableSolanaNetworks();
  export type Network = string;

  // Reuse existing trading types bucket to satisfy tests
  export const tradingTypes = ['router'] as const;

  export interface RootConfig {
    availableNetworks: Array<AvailableNetworks>;
  }

  export const config: RootConfig = {
    availableNetworks: [
      {
        chain,
        networks: networks,
      },
    ],
  };
}
