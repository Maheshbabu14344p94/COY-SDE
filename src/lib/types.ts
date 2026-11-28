export interface SeedProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  cityOrCollege: string;
  interests: string[];
  /**
   * SERVER-ONLY FIELD.
   * Must NEVER be serialized in GET /feed or unreciprocated swipe responses.
   * Enforces Coy's core promise: never reveal who liked the user unless mutual.
   */
  hasLikedCurrentUser: boolean;
}

/**
 * Public-safe representation of a profile sent to the client.
 * Explicitly strips `hasLikedCurrentUser`.
 */
export type PublicProfile = Omit<SeedProfile, "hasLikedCurrentUser">;

export type SwipeDirection = "like" | "pass";

export interface SwipeRecord {
  profileId: string;
  direction: SwipeDirection;
  timestamp: string;
}

export interface MatchRecord {
  profileId: string;
  matchedAt: string;
  profile: PublicProfile;
}

export interface StoreState {
  currentUserId: string;
  swipes: Record<string, SwipeRecord>;
  matches: Array<{
    profileId: string;
    matchedAt: string;
  }>;
}
