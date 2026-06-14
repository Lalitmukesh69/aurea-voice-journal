export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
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
                        foreignKeyName: "entries_chapter_id_fkey"
                        columns: ["chapter_id"]
                        isOneToOne: false
                        referencedRelation: "chapters"
                        referencedColumns: ["id"]
                    },
                ]
            }
            notification_log: {
                Row: {
                    created_at: string
                    id: string
                    notification_type: string
                    reminder_number: number
                    sent_at: string
                    user_id: string
                }
                Insert: {
                    created_at?: string
                    id?: string
                    notification_type?: string
                    reminder_number?: number
                    sent_at?: string
                    user_id: string
                }
                Update: {
                    created_at?: string
                    id?: string
                    notification_type?: string
                    reminder_number?: number
                    sent_at?: string
                    user_id?: string
                }
                Relationships: []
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
                    email_reminders_enabled: boolean | null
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
                    email_reminders_enabled?: boolean | null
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
                    email_reminders_enabled?: boolean | null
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

// Helper types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]
