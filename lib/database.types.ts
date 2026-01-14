export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      config: {
        Row: {
          key: string
          value: Json
        }
        Insert: {
          key: string
          value: Json
        }
        Update: {
          key?: string
          value?: Json
        }
        Relationships: []
      }
      allowed_channels: {
        Row: {
          channel_id: string
          name: string | null
          created_at: string
        }
        Insert: {
          channel_id: string
          name?: string | null
          created_at?: string
        }
        Update: {
          channel_id?: string
          name?: string | null
          created_at?: string
        }
        Relationships: []
      }
      logs: {
        Row: {
          id: string
          created_at: string
          user_message: string
          bot_response: string
          channel_id: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          user_message: string
          bot_response: string
          channel_id?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          user_message?: string
          bot_response?: string
          channel_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      documents: {
        Row: {
          id: string
          content: string | null
          metadata: Json | null
          embedding: string | null // Vector is returned as string often
        }
        Insert: {
          id?: string
          content?: string | null
          metadata?: Json | null
          embedding?: string | null
        }
        Update: {
          id?: string
          content?: string | null
          metadata?: Json | null
          embedding?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
