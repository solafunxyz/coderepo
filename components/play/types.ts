export type LoginState = "idle" | "connecting" | "signing" | "authenticating";
export type WalletChain = "solana";
export type PurchaseState = "idle" | "verifying";

export interface RegisterResponse {
  success?: boolean;
  message?: string;
  data?: Array<{
    access_token?: string;
    token_type?: string;
    access_token_expires_in?: number;
    role?: string;
    user_id?: string;
    wallet_id?: string;
    is_new_user?: boolean;
  }>;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  wallet_id: string;
  best_final_pnl: number;
  best_final_pnl_achieved_at: string;
}

export interface LeaderboardResponse {
  success?: boolean;
  message?: string;
  data?: LeaderboardEntry[] | null;
}

export interface GamePowerupApiRecord {
  game_powerup_id: number;
  powerup_uuid: string;
  powerup_name: string;
  powerup_code: string;
  price: number;
  metadata: Record<string, unknown>;
  is_active: boolean;
}

export interface GameApiRecord {
  game_id: number;
  game_uuid: string;
  name: string;
  code: string;
  entry_fee: number;
  coin_type: string;
  chain: string;
  is_active: boolean;
  powerups: GamePowerupApiRecord[];
}

export interface GamesResponse {
  success?: boolean;
  message?: string;
  data?: GameApiRecord[] | null;
}

export interface AuthSession {
  address: string;
  chain: WalletChain;
  token: string;
  tokenType?: string;
  expiresIn?: number;
  expiresAt?: number;
  role?: string;
  userId?: string;
}

export interface UnityInstance {
  SendMessage: (gameObjectName: string, methodName: string, parameter?: string | number) => void;
  Quit?: () => Promise<void>;
}

export interface PowerupStoreItem {
  id: string;
  code: string;
  gamePowerupId: number;
  icon: string;
  title: string;
  color: string;
  desc: string;
  amount: number;
}

export interface GamePurchaseConfig {
  gameId: number;
  gameUuid: string;
  name: string;
  code: string;
  entryFee: number;
  coinType: string;
  powerups: PowerupStoreItem[];
}

export interface ValidateTransactionPowerupPayload {
  game_powerup_id: number;
  quantity: number;
}

export interface ValidateTransactionRequest {
  wallet_id: string;
  game_uuid: string;
  transaction_signature: string;
  powerups: ValidateTransactionPowerupPayload[];
}

export interface ValidateTransactionResponse {
  success?: boolean;
  message?: string;
  data?: Array<{
    payment_transaction_id: number;
    game_uuid: string;
    wallet_id: string;
    transaction_signature: string;
    chain: string;
    coin_type: string;
    expected_amount: number;
    paid_amount: number;
    expected_lamports: number;
    paid_lamports: number;
    powerups: Array<{
      game_powerup_id: number;
      powerup_code: string;
      quantity: number;
      unit_price: number;
      total_price: number;
    }>;
  }> | null;
}

export interface ProfilePowerupInventoryDetail {
  game_powerup_id?: number;
  powerup_uuid?: string;
  powerup_name?: string;
  powerup_code?: string;
  game_uuid?: string;
  game_code?: string;
  game_name?: string;
  quantity?: number;
  unit_price?: number;
  total_value?: number;
  icon?: string;
  image_url?: string;
  metadata?: Record<string, unknown>;
}

export interface ProfileScores {
  peak_yield?: number | null;
  cumulative_yield?: number | null;
  sessions_executed?: number | null;
  network_ranking?: number | null;
  avg_yeild_per_session?: number | null;
  peak_volatility?: number | null;
}

export interface ProfileWalletData {
  wallet_id?: string;
  powerups_inventory_details?: ProfilePowerupInventoryDetail[] | "" | null;
  scores?: ProfileScores | null;
}

export interface ProfileResponse {
  success?: boolean;
  message?: string;
  data?: ProfileWalletData[] | null;
}

export interface GameSessionStartData {
  session_id?: string;
  access_token?: string;
  token_type?: string;
  access_token_expires_in?: number;
  role?: string;
  user_id?: string;
  wallet_id?: string;
  is_new_user?: boolean;
}

export interface GameSessionStartResponse {
  success?: boolean;
  message?: string;
  data?: GameSessionStartData[] | null;
  error?: {
    code?: string;
    details?: unknown;
  } | null;
}
