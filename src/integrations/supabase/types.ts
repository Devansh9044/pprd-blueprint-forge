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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      app_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          brand: string
          created_at: string
          display_daily: number | null
          duration_days: number
          enabled: boolean
          extra_per_day: number
          id: string
          image_url: string | null
          module: string
          name: string
          pending: boolean
          price: number
          sort: number
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          brand: string
          created_at?: string
          display_daily?: number | null
          duration_days?: number
          enabled?: boolean
          extra_per_day?: number
          id?: string
          image_url?: string | null
          module: string
          name: string
          pending?: boolean
          price: number
          sort?: number
          variant?: string | null
        }
        Update: {
          brand?: string
          created_at?: string
          display_daily?: number | null
          duration_days?: number
          enabled?: boolean
          extra_per_day?: number
          id?: string
          image_url?: string | null
          module?: string
          name?: string
          pending?: boolean
          price?: number
          sort?: number
          variant?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          language: string
          mobile_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          language?: string
          mobile_number?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          language?: string
          mobile_number?: string | null
        }
        Relationships: []
      }
      refund_requests: {
        Row: {
          amount: number
          created_at: string
          goal_id: string
          id: string
          prev_status: string
          processed_at: string | null
          processed_by: string | null
          reason: string | null
          refund_ref: string | null
          refund_upi: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          goal_id: string
          id?: string
          prev_status: string
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          refund_ref?: string | null
          refund_upi?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          goal_id?: string
          id?: string
          prev_status?: string
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          refund_ref?: string | null
          refund_upi?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "refund_requests_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "saving_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          created_at: string
          expiry_date: string | null
          id: string
          redeemed_at: string | null
          reward_status: string
          reward_type: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          redeemed_at?: string | null
          reward_status?: string
          reward_type: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          redeemed_at?: string | null
          reward_status?: string
          reward_type?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      saving_goals: {
        Row: {
          created_at: string
          daily_saving: number
          end_date: string | null
          fee_per_day: number
          fulfilled_at: string | null
          fulfilled_by: string | null
          fulfilled_ref: string | null
          goal_amount: number | null
          goal_name: string
          id: string
          meta: NonNullable<Json>
          module: string
          product_id: string | null
          saved_amount: number
          start_date: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_saving: number
          end_date?: string | null
          fee_per_day?: number
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          fulfilled_ref?: string | null
          goal_amount?: number | null
          goal_name: string
          id?: string
          meta?: NonNullable<Json>
          module: string
          product_id?: string | null
          saved_amount?: number
          start_date?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_saving?: number
          end_date?: string | null
          fee_per_day?: number
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          fulfilled_ref?: string | null
          goal_amount?: number | null
          goal_name?: string
          id?: string
          meta?: NonNullable<Json>
          module?: string
          product_id?: string | null
          saved_amount?: number
          start_date?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      streaks: {
        Row: {
          best: number
          current: number
          last_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best?: number
          current?: number
          last_date?: string | null
          user_id: string
        }
        Update: {
          best?: number
          current?: number
          last_date?: string | null
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          expires_at: string
          fee: number
          goal_id: string
          id: string
          payment_provider: string
          payment_status: string
          provider_order_id: string
          provider_transaction_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          submitted_at: string | null
          user_id: string
          utr: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          expires_at?: string
          fee?: number
          goal_id: string
          id?: string
          payment_provider?: string
          payment_status?: string
          provider_order_id: string
          provider_transaction_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          submitted_at?: string | null
          user_id: string
          utr?: string | null
          verified_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          expires_at?: string
          fee?: number
          goal_id?: string
          id?: string
          payment_provider?: string
          payment_status?: string
          provider_order_id?: string
          provider_transaction_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          submitted_at?: string | null
          user_id?: string
          utr?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "saving_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _credit_transaction: { Args: { _tx_id: string }; Returns: undefined }
      admin_complete_refund: {
        Args: { _ref: string; _request_id: string }
        Returns: undefined
      }
      admin_list_refunds: { Args: { _show?: string }; Returns: Json }
      admin_mark_fulfilled: {
        Args: { _goal_id: string; _ref: string }
        Returns: undefined
      }
      admin_profit_summary: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_review_payment: {
        Args: { _approve: boolean; _tx_id: string }
        Returns: Json
      }
      confirm_demo_payment: { Args: { _order_id: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      real_upi_enabled: { Args: Record<PropertyKey, never>; Returns: boolean }
      request_goal_refund: {
        Args: { _goal_id: string; _reason?: string; _upi: string }
        Returns: Json
      }
      submit_payment_utr: {
        Args: { _order_id: string; _utr: string }
        Returns: Json
      }
      withdraw_goal_refund: { Args: { _goal_id: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
