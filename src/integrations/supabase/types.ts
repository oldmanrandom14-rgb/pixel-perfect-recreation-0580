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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_events: {
        Row: {
          action: string
          entity_id: string
          entity_type: string
          id: string
          new_value: Json | null
          old_value: Json | null
          reason: string | null
          timestamp: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          entity_id: string
          entity_type: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          reason?: string | null
          timestamp?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          entity_id?: string
          entity_type?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          reason?: string | null
          timestamp?: string
          user_id?: string | null
        }
        Relationships: []
      }
      batches: {
        Row: {
          batch_number: string
          batch_size: number
          created_at: string
          created_by: string
          formulation_id: string
          id: string
          manufacturing_date: string
          status: string
        }
        ComputedFields: never
        Insert: {
          batch_number: string
          batch_size: number
          created_at?: string
          created_by?: string
          formulation_id: string
          id?: string
          manufacturing_date: string
          status?: string
        }
        Update: {
          batch_number?: string
          batch_size?: number
          created_at?: string
          created_by?: string
          formulation_id?: string
          id?: string
          manufacturing_date?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "batches_formulation_id_fkey"
            columns: ["formulation_id"]
            isOneToOne: false
            referencedRelation: "formulations"
            referencedColumns: ["id"]
          },
        ]
      }
      formulations: {
        Row: {
          created_at: string
          created_by: string
          dosage_form: string
          id: string
          label_claim_mg: number
          name: string
          notes: string
          project_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          dosage_form: string
          id?: string
          label_claim_mg: number
          name: string
          notes?: string
          project_id: string
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string
          dosage_form?: string
          id?: string
          label_claim_mg?: number
          name?: string
          notes?: string
          project_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "formulations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      hplc_calculations: {
        Row: {
          calibration_id: string | null
          created_at: string
          created_by: string
          dataset_id: string
          engine_version: string
          id: string
          kind: string
          parameters: NonNullable<Json>
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          calibration_id?: string | null
          created_at?: string
          created_by: string
          dataset_id: string
          engine_version: string
          id?: string
          kind: string
          parameters: NonNullable<Json>
          result: NonNullable<Json>
        }
        Update: {
          calibration_id?: string | null
          created_at?: string
          created_by?: string
          dataset_id?: string
          engine_version?: string
          id?: string
          kind?: string
          parameters?: NonNullable<Json>
          result?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "hplc_calculations_calibration_id_fkey"
            columns: ["calibration_id"]
            isOneToOne: false
            referencedRelation: "hplc_calculations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hplc_calculations_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "hplc_datasets"
            referencedColumns: ["id"]
          },
        ]
      }
      hplc_datasets: {
        Row: {
          created_at: string
          created_by: string
          id: string
          kind: string
          mapping: NonNullable<Json>
          parser_version: string
          raw_file_id: string
          rows: NonNullable<Json>
          validation_messages: NonNullable<Json>
          validation_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          kind: string
          mapping: NonNullable<Json>
          parser_version: string
          raw_file_id: string
          rows: NonNullable<Json>
          validation_messages: NonNullable<Json>
          validation_status: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          mapping?: NonNullable<Json>
          parser_version?: string
          raw_file_id?: string
          rows?: NonNullable<Json>
          validation_messages?: NonNullable<Json>
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "hplc_datasets_raw_file_id_fkey"
            columns: ["raw_file_id"]
            isOneToOne: false
            referencedRelation: "raw_files"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          created_by: string
          description: string
          id: string
          name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          name: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      raw_files: {
        Row: {
          batch_id: string
          category: string
          file_size_bytes: number
          id: string
          instrument: string
          method: string
          mime_type: string
          original_filename: string
          sha256_checksum: string
          status: string
          storage_path: string
          uploaded_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          category: string
          file_size_bytes: number
          id?: string
          instrument: string
          method: string
          mime_type: string
          original_filename: string
          sha256_checksum: string
          status?: string
          storage_path: string
          uploaded_at?: string
          uploaded_by?: string
        }
        Update: {
          batch_id?: string
          category?: string
          file_size_bytes?: number
          id?: string
          instrument?: string
          method?: string
          mime_type?: string
          original_filename?: string
          sha256_checksum?: string
          status?: string
          storage_path?: string
          uploaded_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "raw_files_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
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
      can_write_lab: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_lab_member: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role:
        | "viewer"
        | "analyst"
        | "reviewer"
        | "administrator"
        | "ml_scientist"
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
      app_role: [
        "viewer",
        "analyst",
        "reviewer",
        "administrator",
        "ml_scientist",
      ],
    },
  },
} as const
