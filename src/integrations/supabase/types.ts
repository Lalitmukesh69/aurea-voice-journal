export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      chapters: {
        Row: {
          chapter_name: string
          chapter_number: number
          created_at: string
          end_date: string | null
          entry_count: number | null
          id: string
          is_complete: boolean | null
          start_date: string
          summary: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          chapter_name: string
          chapter_number: number
          created_at?: string
          end_date?: string | null
          entry_count?: number | null
          id?: string
          is_complete?: boolean | null
          start_date?: string
          summary?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter_name?: string
          chapter_number?: number
          created_at?: string
          end_date?: string | null
          entry_count?: number | null
          id?: string
          is_complete?: boolean | null
          start_date?: string
          summary?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      entries: {
        Row: {
          auri_insight: string | null
          auri_insight_encrypted: string | null
          chapter_id: string | null
          created_at: string
          encryption_iv: string | null
          favorite: boolean | null
          id: string
          mood_emoji: string | null
          mood_label: string | null
          mood_score: number | null
          raw_content: string
          raw_content_encrypted: string | null
          rewritten_content: string | null
          rewritten_content_encrypted: string | null
          tags: string[] | null
          title: string | null
          title_encrypted: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          auri_insight?: string | null
          auri_insight_encrypted?: string | null
          chapter_id?: string | null
          created_at?: string
          encryption_iv?: string | null
          favorite?: boolean | null
          id?: string
          mood_emoji?: string | null
          mood_label?: string | null
          mood_score?: number | null
          raw_content: string
          raw_content_encrypted?: string | null
          rewritten_content?: string | null
          rewritten_content_encrypted?: string | null
          tags?: string[] | null
          title?: string | null
          title_encrypted?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auri_insight?: string | null
          auri_insight_encrypted?: string | null
          chapter_id?: string | null
          created_at?: string
          encryption_iv?: string | null
          favorite?: boolean | null
          id?: string
          mood_emoji?: string | null
          mood_label?: string | null
          mood_score?: number | null
          raw_content?: string
          raw_content_encrypted?: string | null
          rewritten_content?: string | null
          rewritten_content_encrypted?: string | null
          tags?: string[] | null
          title?: string | null
          title_encrypted?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_entries_chapter"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_history: {
        Row: {
          amount: number
          created_at: string
          currency: string
          description: string | null
          id: string
          status: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          subscription_id: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_history_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_tiers: {
        Row: {
          created_at: string
          display_name: string
          features: Json
          id: string
          is_active: boolean
          monthly_price: number
          name: string
          one_time_price: number | null
          tier: Database["public"]["Enums"]["plan_tier"]
          updated_at: string
          yearly_price: number
        }
        Insert: {
          created_at?: string
          display_name: string
          features?: Json
          id?: string
          is_active?: boolean
          monthly_price?: number
          name: string
          one_time_price?: number | null
          tier: Database["public"]["Enums"]["plan_tier"]
          updated_at?: string
          yearly_price?: number
        }
        Update: {
          created_at?: string
          display_name?: string
          features?: Json
          id?: string
          is_active?: boolean
          monthly_price?: number
          name?: string
          one_time_price?: number | null
          tier?: Database["public"]["Enums"]["plan_tier"]
          updated_at?: string
          yearly_price?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          auri_persona: string | null
          avatar_url: string | null
          created_at: string
          email: string | null
          encrypted_master_key: string | null
          encryption_key_check: string | null
          encryption_pin: string | null
          encryption_salt: string | null
          full_name: string | null
          id: string
          intentions: string[] | null
          onboarding_completed: boolean | null
          shipping_address_line1: string | null
          shipping_city: string | null
          shipping_country: string | null
          shipping_zip: string | null
          updated_at: string
          user_id: string
          writing_complexity: number | null
          writing_readability: number | null
          writing_style: string | null
        }
        Insert: {
          auri_persona?: string | null
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          encrypted_master_key?: string | null
          encryption_key_check?: string | null
          encryption_pin?: string | null
          encryption_salt?: string | null
          full_name?: string | null
          id?: string
          intentions?: string[] | null
          onboarding_completed?: boolean | null
          shipping_address_line1?: string | null
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_zip?: string | null
          updated_at?: string
          user_id: string
          writing_complexity?: number | null
          writing_readability?: number | null
          writing_style?: string | null
        }
        Update: {
          auri_persona?: string | null
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          encrypted_master_key?: string | null
          encryption_key_check?: string | null
          encryption_pin?: string | null
          encryption_salt?: string | null
          full_name?: string | null
          id?: string
          intentions?: string[] | null
          onboarding_completed?: boolean | null
          shipping_address_line1?: string | null
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_zip?: string | null
          updated_at?: string
          user_id?: string
          writing_complexity?: number | null
          writing_readability?: number | null
          writing_style?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billing_cycle: Database["public"]["Enums"]["billing_cycle"]
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string
          current_period_start: string
          id: string
          plan_tier_id: string
          status: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_cycle?: Database["public"]["Enums"]["billing_cycle"]
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end: string
          current_period_start?: string
          id?: string
          plan_tier_id: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_cycle?: Database["public"]["Enums"]["billing_cycle"]
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          plan_tier_id?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_tier_id_fkey"
            columns: ["plan_tier_id"]
            isOneToOne: false
            referencedRelation: "plan_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_or_create_current_chapter: {
        Args: { p_user_id: string }
        Returns: string
      }
    }
    Enums: {
      billing_cycle: "monthly" | "yearly" | "one_time"
      plan_tier: "free" | "reflect" | "legacy" | "sprint"
      subscription_status:
        | "active"
        | "canceled"
        | "past_due"
        | "trialing"
        | "expired"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      billing_cycle: ["monthly", "yearly", "one_time"],
      plan_tier: ["free", "reflect", "legacy", "sprint"],
      subscription_status: [
        "active",
        "canceled",
        "past_due",
        "trialing",
        "expired",
      ],
    },
  },
} as const
