export interface Profile {
  id: number;
  fullName: string;
  email?: string;
  provider: string;
  pictureUrl?: string;
  mfaEnabled: boolean;
  lastLoginAt?: string;
  roles: string[];
}

export interface AdminSessionInfo {
  id: string;
  provider: string;
  device: string;
  ipAddress?: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  current: boolean;
}
