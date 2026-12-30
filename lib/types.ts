export type Museum = {
  id: string;
  user_id: string;
  name: string;
  full_name: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  visited_on: string;
  intro: string | null;
  intro_by_ai: boolean;
  reason: string | null;
  reason_tag: string | null;
  rating: number | null;
  review: string | null;
  created_at: string;
};

export type Piece = {
  id: string;
  user_id: string;
  museum_id: string;
  slot: number;
  photo_path: string;
  title: string | null;
  artist: string | null;
  year: string | null;
  about: string | null;
  note: string | null;
  ai_status: "pending" | "confirmed" | "unknown";
  created_at: string;
};

export const REASON_TAGS = ["came-for-one-piece", "came-for-the-museum", "passing-through"] as const;
export type ReasonTag = (typeof REASON_TAGS)[number];
