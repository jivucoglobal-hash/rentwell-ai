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
      ai_burst: {
        Row: {
          minute: string
          request_count: number
          visitor_key: string
        }
        ComputedFields: never
        Insert: {
          minute: string
          request_count?: number
          visitor_key: string
        }
        Update: {
          minute?: string
          request_count?: number
          visitor_key?: string
        }
        Relationships: []
      }
      ai_search_cache: {
        Row: {
          created_at: string
          facts: string | null
          is_housing_request: boolean
          query_hash: string
          requirements: NonNullable<Json>
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          facts?: string | null
          is_housing_request: boolean
          query_hash: string
          requirements: NonNullable<Json>
          summary?: string | null
        }
        Update: {
          created_at?: string
          facts?: string | null
          is_housing_request?: boolean
          query_hash?: string
          requirements?: NonNullable<Json>
          summary?: string | null
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          day: string
          request_count: number
          visitor_key: string
        }
        ComputedFields: never
        Insert: {
          day: string
          request_count?: number
          visitor_key: string
        }
        Update: {
          day?: string
          request_count?: number
          visitor_key?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          value: number
        }
        ComputedFields: never
        Insert: {
          key: string
          value: number
        }
        Update: {
          key?: string
          value?: number
        }
        Relationships: []
      }
      neighbourhoods: {
        Row: {
          demo_summary: string
          is_demo: boolean
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          demo_summary: string
          is_demo?: boolean
          name: string
          slug: string
        }
        Update: {
          demo_summary?: string
          is_demo?: boolean
          name?: string
          slug?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          agency_fee: number
          amenities: string[]
          annual_rent: number
          area: string
          bedrooms: number
          caution_deposit: number
          code: string
          created_at: string
          demo_status: string
          description: string
          image_keys: string[]
          is_available: boolean
          is_demo: boolean
          legal_fee: number
          near_university: boolean
          other_charges: NonNullable<Json>
          property_type: string
          risk_flags: string[]
          title: string
          transport_access: string
        }
        ComputedFields: never
        Insert: {
          agency_fee?: number
          amenities?: string[]
          annual_rent: number
          area: string
          bedrooms?: number
          caution_deposit?: number
          code: string
          created_at?: string
          demo_status: string
          description: string
          image_keys?: string[]
          is_available?: boolean
          is_demo?: boolean
          legal_fee?: number
          near_university?: boolean
          other_charges?: NonNullable<Json>
          property_type: string
          risk_flags?: string[]
          title: string
          transport_access: string
        }
        Update: {
          agency_fee?: number
          amenities?: string[]
          annual_rent?: number
          area?: string
          bedrooms?: number
          caution_deposit?: number
          code?: string
          created_at?: string
          demo_status?: string
          description?: string
          image_keys?: string[]
          is_available?: boolean
          is_demo?: boolean
          legal_fee?: number
          near_university?: boolean
          other_charges?: NonNullable<Json>
          property_type?: string
          risk_flags?: string[]
          title?: string
          transport_access?: string
        }
        Relationships: [
          {
            foreignKeyName: "properties_area_fkey"
            columns: ["area"]
            isOneToOne: false
            referencedRelation: "neighbourhoods"
            referencedColumns: ["name"]
          },
        ]
      }
      saved_properties: {
        Row: {
          created_at: string
          network_key: string | null
          property_code: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          network_key?: string | null
          property_code: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          network_key?: string | null
          property_code?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_properties_property_code_fkey"
            columns: ["property_code"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["code"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_ai_request: { Args: { p_visitor_key: string }; Returns: string }
      save_property: {
        Args: {
          p_network_key: string
          p_property_code: string
          p_visitor_id: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
