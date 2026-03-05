export type QueueStatus = "pending" | "approved" | "serving" | "completed";

export type JoinSource = "remote" | "local";

export type QueueEntry = {
  id: string;
  shop_id: string;
  full_name: string;
  device_token_hash: string;
  status: QueueStatus;
  approved_at: string | null;
  serving_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  join_source: JoinSource;
};
