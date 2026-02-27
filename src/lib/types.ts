export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface ColoringPage {
  id: string;
  user_id: string;
  title: string;
  original_url: string | null;
  coloring_url: string | null;
  status: "processing" | "done" | "failed";
  created_at: string;
}
