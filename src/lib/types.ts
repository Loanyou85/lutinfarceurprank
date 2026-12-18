export type VideoStatus = "draft" | "awaiting_payment" | "queued" | "generating" | "editing" | "ready" | "failed";

export interface VideoRow {
  id: string;
  user_id: string;
  status: VideoStatus;
  room_photo_path: string | null;
  elf_photo_path: string | null;
  photos_deleted_at: string | null;
  borrow_mascot: boolean;
  orientation: "landscape" | "portrait" | null;
  room_label: string | null;
  elf_description: string | null;
  checks: Record<string, unknown>;
  mischief_preset: string | null;
  mischief_custom: string | null;
  action_en: string | null;
  credit_consumed: boolean;
  credit_refunded: boolean;
  paid_at: string | null;
  model: string | null;
  fal_request_id: string | null;
  fal_video_url: string | null;
  attempts: number;
  regenerations_used: number;
  regenerating: boolean;
  edit_failures: number;
  last_error: string | null;
  generation_started_at: string | null;
  editing_started_at: string | null;
  output_vertical_path: string | null;
  output_horizontal_path: string | null;
  last_frame_path: string | null;
  ready_at: string | null;
  ready_email_sent_at: string | null;
  expires_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileRow {
  id: string;
  email: string;
  credits: number;
  marketing_opt_in: boolean;
  terms_accepted_at: string | null;
  is_admin: boolean;
  created_at: string;
}
