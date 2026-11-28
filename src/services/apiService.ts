import type {
  AnnouncementItem,
  AppControlSettings,
  AppLanguage,
  AppNotification,
  BannerItem,
  DepositRequest,
  FeedbackEntry,
  LeaderboardEntry,
  MatchStatEntry,
  TournamentCategory,
  TournamentMatch,
  UserProfile,
  WalletTransaction,
  WithdrawalRequest,
  WithdrawalTicker,
} from '../types';

export const DEFAULT_APP_SETTINGS: AppControlSettings = {
  maintenanceMode: false,
  maintenanceMessage:
    'SkillBattle servers are upgrading for smoother tournaments. Please check back shortly!',
  registrationsEnabled: true,
  minWithdrawal: 20,
  maxWithdrawal: 50000,
  minAddCoins: 10,
  maxAddCoins: 10000,
  coinsPerRupee: 1,
  coinPackages: [10, 20, 50, 100, 200, 500, 1000],
  merchantUpiId: 'chhatishx21@fam',
  upiLabel: 'SkillBattle UPI',
  customQrUrl: '',
  upiInstructions:
    'Scan or pay via any UPI app, then enter your 12-digit UTR / Transaction ID and optional screenshot for admin approval.',
  supportEmail: 'contactontelegramonly@xyz.com',
  supportTelegram: 'https://t.me/+917854967349',
};

// Session token is held strictly in JS memory (never localStorage/sessionStorage).
let authToken: string | null = null;

export function setSessionToken(token: string | null): void {
  authToken = token;
}

export function getSessionToken(): string | null {
  return authToken;
}

async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

export interface BootstrapResponse {
  categories: TournamentCategory[];
  matches: TournamentMatch[];
  leaderboard: LeaderboardEntry[];
  feedbacks: FeedbackEntry[];
  recentWithdrawals: WithdrawalTicker[];
  announcements: AnnouncementItem[];
  banners?: BannerItem[];
  notifications?: AppNotification[];
  appSettings?: AppControlSettings;
}

export interface MeResponse {
  user: UserProfile;
  transactions: WalletTransaction[];
  deposits?: DepositRequest[];
  withdrawals?: WithdrawalRequest[];
  matchStats: MatchStatEntry[];
  joinedMatches: TournamentMatch[];
}

export async function fetchBootstrap(): Promise<BootstrapResponse> {
  return apiRequest<BootstrapResponse>('/api/bootstrap');
}

export async function loginAccount(payload: {
  identifier: string;
  password: string;
}): Promise<{ token: string; user: UserProfile }> {
  const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setSessionToken(res.token);
  return res;
}

export async function registerAccount(payload: {
  firstName: string;
  lastName: string;
  username: string;
  countryCode: string;
  mobile: string;
  email: string;
  referralCode?: string;
  password: string;
  inGameName?: string;
  gameUid?: string;
}): Promise<{ token: string; user: UserProfile }> {
  const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setSessionToken(res.token);
  return res;
}

export async function createTemporaryAccount(): Promise<{
  token: string;
  user: UserProfile;
  tempCredentials: { username: string; password: string };
}> {
  const res = await apiRequest<{
    token: string;
    user: UserProfile;
    tempCredentials: { username: string; password: string };
  }>('/api/auth/guest', {
    method: 'POST',
  });
  setSessionToken(res.token);
  return res;
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
  } finally {
    setSessionToken(null);
  }
}

export async function fetchMe(): Promise<MeResponse> {
  return apiRequest<MeResponse>('/api/me');
}

export async function updateMe(patch: {
  firstName?: string;
  lastName?: string;
  countryCode?: string;
  mobile?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female';
  avatarPreset?: string;
  avatarUrl?: string;
  darkMode?: boolean;
  language?: AppLanguage;
  savedGameName?: string;
  savedGameUid?: string;
}): Promise<{ user: UserProfile }> {
  return apiRequest<{ user: UserProfile }>('/api/me', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  await apiRequest<{ message: string }>('/api/me/change-password', {
    method: 'POST',
    body: JSON.stringify({ oldPassword, newPassword }),
  });
}

export async function joinTournamentMatch(params: {
  matchId: string;
  inGameName: string;
  uid: string;
  position?: number;
}): Promise<{
  user: UserProfile;
  match: TournamentMatch;
  transactions: WalletTransaction[];
  matchStats: MatchStatEntry[];
  leaderboard?: LeaderboardEntry[];
}> {
  return apiRequest(`/api/tournaments/${encodeURIComponent(params.matchId)}/join`, {
    method: 'POST',
    body: JSON.stringify({
      inGameName: params.inGameName,
      uid: params.uid,
      position: params.position,
    }),
  });
}

export async function createPrivateContest(payload: {
  title: string;
  teamType: '1v1' | '2v2' | '4v4';
  entryFee: number;
  map: string;
}): Promise<{ match: TournamentMatch }> {
  return apiRequest('/api/contests/private', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function findPrivateContestByCode(
  inviteCode: string,
): Promise<{ match: TournamentMatch }> {
  return apiRequest('/api/contests/private', {
    method: 'POST',
    body: JSON.stringify({ action: 'join_by_code', inviteCode }),
  });
}

export async function submitDeposit(params: {
  amount: number;
  method: string;
  utr?: string;
  screenshotUrl?: string;
}): Promise<{
  user: UserProfile;
  deposit: DepositRequest;
  deposits: DepositRequest[];
  transactions: WalletTransaction[];
}> {
  return apiRequest('/api/wallet/deposit', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function submitWithdrawal(params: {
  amount: number;
  method?: 'UPI' | 'BANK';
  upiId?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
}): Promise<{
  user: UserProfile;
  withdrawal: WithdrawalRequest;
  withdrawals: WithdrawalRequest[];
  transactions: WalletTransaction[];
  recentWithdrawals: WithdrawalTicker[];
}> {
  return apiRequest('/api/wallet/withdraw', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function submitPromo(
  videoUrl: string,
  channelName: string,
): Promise<void> {
  await apiRequest('/api/promo-submit', {
    method: 'POST',
    body: JSON.stringify({ videoUrl, channelName }),
  });
}

export async function submitFeedback(
  rating: number,
  comment: string,
): Promise<{ feedbacks: FeedbackEntry[] }> {
  return apiRequest('/api/feedback', {
    method: 'POST',
    body: JSON.stringify({ rating, comment }),
  });
}


