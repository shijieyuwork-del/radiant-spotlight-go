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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      _backup_before_after_paths_20261130: {
        Row: {
          after_path: string | null
          before_path: string | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          after_path?: string | null
          before_path?: string | null
          id?: string | null
        }
        Update: {
          after_path?: string | null
          before_path?: string | null
          id?: string | null
        }
        Relationships: []
      }
      _backup_doctors_hospital_20261129: {
        Row: {
          backed_up_at: string | null
          hospital: string | null
          i18n: Json | null
          id: string | null
          name: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          hospital?: string | null
          i18n?: Json | null
          id?: string | null
          name?: string | null
        }
        Update: {
          backed_up_at?: string | null
          hospital?: string | null
          i18n?: Json | null
          id?: string | null
          name?: string | null
        }
        Relationships: []
      }
      _backup_doctors_i18n_20261126: {
        Row: {
          backed_up_at: string | null
          i18n: Json | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          i18n?: Json | null
          id?: string | null
        }
        Update: {
          backed_up_at?: string | null
          i18n?: Json | null
          id?: string | null
        }
        Relationships: []
      }
      _backup_doctors_i18n_20261201: {
        Row: {
          backed_up_at: string | null
          i18n: Json | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          i18n?: Json | null
          id?: string | null
        }
        Update: {
          backed_up_at?: string | null
          i18n?: Json | null
          id?: string | null
        }
        Relationships: []
      }
      _backup_doctors_merge_20261201: {
        Row: {
          backed_up_at: string | null
          bio: string | null
          city: string | null
          created_at: string | null
          credentials: string | null
          hospital: string | null
          i18n: Json | null
          id: string | null
          languages: string | null
          name: string | null
          photo_path: string | null
          specialties: string[] | null
          status: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          credentials?: string | null
          hospital?: string | null
          i18n?: Json | null
          id?: string | null
          languages?: string | null
          name?: string | null
          photo_path?: string | null
          specialties?: string[] | null
          status?: string | null
          title?: string | null
        }
        Update: {
          backed_up_at?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          credentials?: string | null
          hospital?: string | null
          i18n?: Json | null
          id?: string | null
          languages?: string | null
          name?: string | null
          photo_path?: string | null
          specialties?: string[] | null
          status?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _backup_doctors_specialties_20261128: {
        Row: {
          backed_up_at: string | null
          id: string | null
          name: string | null
          specialties: string[] | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id?: string | null
          name?: string | null
          specialties?: string[] | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string | null
          name?: string | null
          specialties?: string[] | null
        }
        Relationships: []
      }
      _backup_videos_i18n_20261126: {
        Row: {
          i18n: Json | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          i18n?: Json | null
          id?: string | null
        }
        Update: {
          i18n?: Json | null
          id?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          bucket: string | null
          created_at: string
          id: string
          ip: string | null
          metadata: NonNullable<Json>
          target: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          bucket?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          metadata?: NonNullable<Json>
          target: string
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          bucket?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          metadata?: NonNullable<Json>
          target?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      before_after_cases: {
        Row: {
          after_path: string
          before_path: string
          caption: string | null
          city: string | null
          created_at: string
          doctor_id: string | null
          i18n: NonNullable<Json>
          id: string
          months_after: number | null
          procedure: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          after_path: string
          before_path: string
          caption?: string | null
          city?: string | null
          created_at?: string
          doctor_id?: string | null
          i18n?: NonNullable<Json>
          id?: string
          months_after?: number | null
          procedure?: string | null
          status?: string
          title: string
        }
        Update: {
          after_path?: string
          before_path?: string
          caption?: string | null
          city?: string | null
          created_at?: string
          doctor_id?: string | null
          i18n?: NonNullable<Json>
          id?: string
          months_after?: number | null
          procedure?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "before_after_cases_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
        ]
      }
      clinics: {
        Row: {
          area_en: string | null
          area_zh: string | null
          city_slug: string
          created_at: string
          description_en: string | null
          description_zh: string | null
          hidden: boolean
          id: string
          is_public: boolean
          name_en: string
          name_zh: string
          photo_gallery: Json | null
          photo_path: string | null
          static_slug: string | null
          status: string
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          area_en?: string | null
          area_zh?: string | null
          city_slug: string
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          hidden?: boolean
          id?: string
          is_public?: boolean
          name_en?: string
          name_zh?: string
          photo_gallery?: Json | null
          photo_path?: string | null
          static_slug?: string | null
          status?: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          area_en?: string | null
          area_zh?: string | null
          city_slug?: string
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          hidden?: boolean
          id?: string
          is_public?: boolean
          name_en?: string
          name_zh?: string
          photo_gallery?: Json | null
          photo_path?: string | null
          static_slug?: string | null
          status?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      doctors: {
        Row: {
          bio: string
          city: string
          created_at: string
          credentials: string | null
          hospital: string
          i18n: NonNullable<Json>
          id: string
          languages: string | null
          name: string
          photo_path: string | null
          specialties: string[]
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          bio: string
          city: string
          created_at?: string
          credentials?: string | null
          hospital: string
          i18n?: NonNullable<Json>
          id?: string
          languages?: string | null
          name: string
          photo_path?: string | null
          specialties?: string[]
          status?: string
          title: string
        }
        Update: {
          bio?: string
          city?: string
          created_at?: string
          credentials?: string | null
          hospital?: string
          i18n?: NonNullable<Json>
          id?: string
          languages?: string | null
          name?: string
          photo_path?: string | null
          specialties?: string[]
          status?: string
          title?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      quote_requests: {
        Row: {
          answers: Json | null
          city: string | null
          contact_method: string
          country: string
          created_at: string
          email: string | null
          expert_name: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          phone_prefix: string | null
          photo_paths: string[] | null
          preferred_slot: string | null
          procedure: string
          source: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          city?: string | null
          contact_method: string
          country: string
          created_at?: string
          email?: string | null
          expert_name?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          phone_prefix?: string | null
          photo_paths?: string[] | null
          preferred_slot?: string | null
          procedure: string
          source?: string | null
          user_id?: string | null
        }
        Update: {
          answers?: Json | null
          city?: string | null
          contact_method?: string
          country?: string
          created_at?: string
          email?: string | null
          expert_name?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          phone_prefix?: string | null
          photo_paths?: string[] | null
          preferred_slot?: string | null
          procedure?: string
          source?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_alert_outbox: {
        Row: {
          body: string
          created_at: string
          finding_count: number
          id: string
          kind: string
          sent_at: string | null
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          finding_count?: number
          id?: string
          kind: string
          sent_at?: string | null
          status?: string
          subject: string
        }
        Update: {
          body?: string
          created_at?: string
          finding_count?: number
          id?: string
          kind?: string
          sent_at?: string | null
          status?: string
          subject?: string
        }
        Relationships: []
      }
      security_watchdog_findings: {
        Row: {
          check_key: string
          created_at: string
          detail: string
          id: string
          object_name: string
          run_id: string
          severity: string
        }
        ComputedFields: never
        Insert: {
          check_key: string
          created_at?: string
          detail: string
          id?: string
          object_name: string
          run_id: string
          severity: string
        }
        Update: {
          check_key?: string
          created_at?: string
          detail?: string
          id?: string
          object_name?: string
          run_id?: string
          severity?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      video_consultation_joins: {
        Row: {
          consultation_id: string
          display_name: string | null
          id: string
          joined_at: string
          role: string
        }
        ComputedFields: never
        Insert: {
          consultation_id: string
          display_name?: string | null
          id?: string
          joined_at?: string
          role: string
        }
        Update: {
          consultation_id?: string
          display_name?: string | null
          id?: string
          joined_at?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_consultation_joins_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "video_consultations"
            referencedColumns: ["id"]
          },
        ]
      }
      video_consultations: {
        Row: {
          admin_note: string | null
          cancelled_at: string | null
          confirmed_at: string | null
          created_at: string
          doctor_id: string | null
          doctor_name: string | null
          duration_minutes: number
          host_code: string
          id: string
          notes: string | null
          patient_code: string
          patient_email: string
          patient_language: string
          patient_name: string
          patient_phone: string | null
          patient_timezone: string | null
          quote_request_id: string | null
          room_name: string
          scheduled_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          doctor_id?: string | null
          doctor_name?: string | null
          duration_minutes?: number
          host_code?: string
          id?: string
          notes?: string | null
          patient_code?: string
          patient_email: string
          patient_language?: string
          patient_name: string
          patient_phone?: string | null
          patient_timezone?: string | null
          quote_request_id?: string | null
          room_name?: string
          scheduled_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          doctor_id?: string | null
          doctor_name?: string | null
          duration_minutes?: number
          host_code?: string
          id?: string
          notes?: string | null
          patient_code?: string
          patient_email?: string
          patient_language?: string
          patient_name?: string
          patient_phone?: string | null
          patient_timezone?: string | null
          quote_request_id?: string | null
          room_name?: string
          scheduled_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_consultations_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_consultations_quote_request_id_fkey"
            columns: ["quote_request_id"]
            isOneToOne: false
            referencedRelation: "quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      videos: {
        Row: {
          caption: string | null
          city: string | null
          cover_path: string | null
          created_at: string
          doctor_id: string | null
          i18n: NonNullable<Json>
          id: string
          placement: string
          procedure: string | null
          status: string
          storage_path: string
          title: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          city?: string | null
          cover_path?: string | null
          created_at?: string
          doctor_id?: string | null
          i18n?: NonNullable<Json>
          id?: string
          placement?: string
          procedure?: string | null
          status?: string
          storage_path: string
          title: string
        }
        Update: {
          caption?: string | null
          city?: string | null
          cover_path?: string | null
          created_at?: string
          doctor_id?: string | null
          i18n?: NonNullable<Json>
          id?: string
          placement?: string
          procedure?: string | null
          status?: string
          storage_path?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      book_video_consultation: {
        Args: {
          p_doctor_id: string
          p_duration: number
          p_email: string
          p_language: string
          p_name: string
          p_notes: string
          p_phone: string
          p_scheduled_at: string
          p_timezone: string
        }
        Returns: Json
      }
      enqueue_weekly_security_summary: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_video_consultation: { Args: { p_code: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      patient_change_video_consultation: {
        Args: {
          p_action: string
          p_code: string
          p_duration?: number
          p_scheduled_at?: string
        }
        Returns: Json
      }
      run_security_watchdog: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      valid_clinic_photo_gallery: { Args: { gallery: Json }; Returns: boolean }
      validate_video_slot: {
        Args: { p_minutes: number; p_start: string }
        Returns: undefined
      }
      video_consultation_busy: {
        Args: { p_doctor_id: string; p_from: string; p_to: string }
        Returns: {
          ends_at: string
          starts_at: string
        }[]
      }
      video_consultation_conflicts: {
        Args: {
          p_doctor_id: string
          p_ignore?: string
          p_minutes: number
          p_start: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
