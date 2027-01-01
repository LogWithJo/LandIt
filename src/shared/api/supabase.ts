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
      daily_task_completions: {
        Row: {
          user_id: string;
          task_date: string;
          task_key:
            | 'job_applications'
            | 'linkedin_connection'
            | 'linkedin_post'
            | 'linkedin_comments'
            | 'interview_preps';
          completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          task_date: string;
          task_key:
            | 'job_applications'
            | 'linkedin_connection'
            | 'linkedin_post'
            | 'linkedin_comments'
            | 'interview_preps';
          completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Database['public']['Tables']['daily_task_completions']['Insert']
        >;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      prepare_my_daily_tasks: {
        Args: { p_timezone: string };
        Returns: Database['public']['Tables']['daily_task_completions']['Row'][];
      };
      toggle_my_daily_task: {
        Args: {
          p_completed: boolean;
          p_task_key:
            | 'job_applications'
            | 'linkedin_connection'
            | 'linkedin_post'
            | 'linkedin_comments'
            | 'interview_preps';
          p_timezone: string;
        };
        Returns: Database['public']['Tables']['daily_task_completions']['Row'];
      };
    };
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
