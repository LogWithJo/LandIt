import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env';
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          cv_content: string | null;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          cv_content?: string | null;
          updated_at?: string | null;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      jobs: {
        Row: {
          id: number;
          user_id: string;
          title: string;
          company: string;
          description: string | null;
          url: string;
          apply_type: 'easy_apply' | 'external';
          stage: 'saved' | 'applied' | 'interview' | 'offer';
          saved_at: string;
          interview_at: string | null;
          interview_logged_at: string | null;
          outcome_at: string | null;
          outcome:
            'pending' | 'rejected' | 'no_response' | 'accepted' | 'declined';
          offer_details: Record<string, unknown> | null;
          search_all_fields: string;
        };
        Insert: {
          id?: number;
          user_id?: string;
          title: string;
          company: string;
          description?: string | null;
          url: string;
          apply_type: 'easy_apply' | 'external';
          stage?: 'saved' | 'applied' | 'interview' | 'offer';
          saved_at?: string;
          interview_at?: string | null;
          interview_logged_at?: string | null;
          outcome_at?: string | null;
          outcome?:
            'pending' | 'rejected' | 'no_response' | 'accepted' | 'declined';
          offer_details?: Record<string, unknown> | null;
        };
        Update: Partial<Database['public']['Tables']['jobs']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
export const supabase =
  env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY
    ? createClient<Database>(
        env.VITE_SUPABASE_URL,
        env.VITE_SUPABASE_PUBLISHABLE_KEY,
      )
    : null;
