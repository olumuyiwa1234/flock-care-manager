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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      ai_chat_messages: {
        Row: {
          created_at: string
          id: string
          message_id: string
          parts: NonNullable<Json>
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          parts: NonNullable<Json>
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          parts?: NonNullable<Json>
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      announcement_dismissals: {
        Row: {
          announcement_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_dismissals_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          author_name: string
          body: string
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          is_active: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          body: string
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          check_in_time: string
          created_at: string
          id: string
          member_id: string
          recorded_by: string | null
          service_date: string
          service_type: string
          status: string
        }
        ComputedFields: never
        Insert: {
          check_in_time?: string
          created_at?: string
          id?: string
          member_id: string
          recorded_by?: string | null
          service_date?: string
          service_type?: string
          status?: string
        }
        Update: {
          check_in_time?: string
          created_at?: string
          id?: string
          member_id?: string
          recorded_by?: string | null
          service_date?: string
          service_type?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      auto_greetings_log: {
        Row: {
          celebrated_on: string
          created_at: string
          id: string
          member_id: string
          occasion: string
        }
        ComputedFields: never
        Insert: {
          celebrated_on: string
          created_at?: string
          id?: string
          member_id: string
          occasion: string
        }
        Update: {
          celebrated_on?: string
          created_at?: string
          id?: string
          member_id?: string
          occasion?: string
        }
        Relationships: [
          {
            foreignKeyName: "auto_greetings_log_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      celebration_push_deliveries: {
        Row: {
          created_at: string
          error: string | null
          id: string
          platform: string | null
          recipient_name: string | null
          run_id: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          platform?: string | null
          recipient_name?: string | null
          run_id: string
          status: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          platform?: string | null
          recipient_name?: string | null
          run_id?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "celebration_push_deliveries_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "celebration_push_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      celebration_push_runs: {
        Row: {
          body: string
          celebrants: string[]
          created_at: string
          failed_count: number
          id: string
          recipients_count: number
          scheduled_for: string
          sent_count: number
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          celebrants?: string[]
          created_at?: string
          failed_count?: number
          id?: string
          recipients_count?: number
          scheduled_for?: string
          sent_count?: number
          status?: string
          title: string
        }
        Update: {
          body?: string
          celebrants?: string[]
          created_at?: string
          failed_count?: number
          id?: string
          recipients_count?: number
          scheduled_for?: string
          sent_count?: number
          status?: string
          title?: string
        }
        Relationships: []
      }
      church_ai_training: {
        Row: {
          answer: string
          church_id: string
          created_at: string
          created_by: string
          department: string | null
          id: string
          question: string
          search_document: unknown
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          id?: string
          question: string
          search_document?: never
          updated_at?: string
        }
        Update: {
          answer?: string
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          id?: string
          question?: string
          search_document?: never
          updated_at?: string
        }
        Relationships: []
      }
      church_documents: {
        Row: {
          church_id: string
          created_at: string
          created_by: string
          department: string | null
          description: string
          document_category: string
          document_title: string
          enabled_for_ai: boolean
          extracted_text: string
          file_path: string
          file_size_bytes: number
          id: string
          mime_type: string
          search_document: unknown
          updated_at: string
          uploaded_by_name: string
        }
        ComputedFields: never
        Insert: {
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          description?: string
          document_category: string
          document_title: string
          enabled_for_ai?: boolean
          extracted_text?: string
          file_path: string
          file_size_bytes: number
          id?: string
          mime_type: string
          search_document?: never
          updated_at?: string
          uploaded_by_name?: string
        }
        Update: {
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          description?: string
          document_category?: string
          document_title?: string
          enabled_for_ai?: boolean
          extracted_text?: string
          file_path?: string
          file_size_bytes?: number
          id?: string
          mime_type?: string
          search_document?: never
          updated_at?: string
          uploaded_by_name?: string
        }
        Relationships: []
      }
      church_faqs: {
        Row: {
          answer: string
          church_id: string
          created_at: string
          created_by: string
          department: string | null
          id: string
          question: string
          search_document: unknown
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          id?: string
          question: string
          search_document?: never
          updated_at?: string
        }
        Update: {
          answer?: string
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          id?: string
          question?: string
          search_document?: never
          updated_at?: string
        }
        Relationships: []
      }
      church_profiles: {
        Row: {
          assistant_pastors: string
          branches: string
          church_address: string
          church_id: string
          church_mission: string
          church_name: string
          church_vision: string
          created_at: string
          created_by: string
          departments: string
          email_address: string
          id: string
          lead_pastor: string
          phone_number: string
          service_times: string
          updated_at: string
          website: string
        }
        ComputedFields: never
        Insert: {
          assistant_pastors?: string
          branches?: string
          church_address?: string
          church_id?: string
          church_mission?: string
          church_name?: string
          church_vision?: string
          created_at?: string
          created_by?: string
          departments?: string
          email_address?: string
          id?: string
          lead_pastor?: string
          phone_number?: string
          service_times?: string
          updated_at?: string
          website?: string
        }
        Update: {
          assistant_pastors?: string
          branches?: string
          church_address?: string
          church_id?: string
          church_mission?: string
          church_name?: string
          church_vision?: string
          created_at?: string
          created_by?: string
          departments?: string
          email_address?: string
          id?: string
          lead_pastor?: string
          phone_number?: string
          service_times?: string
          updated_at?: string
          website?: string
        }
        Relationships: []
      }
      church_sermons: {
        Row: {
          action_steps: string
          church_id: string
          created_at: string
          created_by: string
          department: string | null
          id: string
          key_points: string
          preacher: string
          scripture_references: string
          search_document: unknown
          sermon_date: string
          sermon_summary: string
          sermon_title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_steps?: string
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          id?: string
          key_points?: string
          preacher: string
          scripture_references?: string
          search_document?: never
          sermon_date: string
          sermon_summary?: string
          sermon_title: string
          updated_at?: string
        }
        Update: {
          action_steps?: string
          church_id?: string
          created_at?: string
          created_by?: string
          department?: string | null
          id?: string
          key_points?: string
          preacher?: string
          scripture_references?: string
          search_document?: never
          sermon_date?: string
          sermon_summary?: string
          sermon_title?: string
          updated_at?: string
        }
        Relationships: []
      }
      church_settings: {
        Row: {
          church_name: string
          geofence_enabled: boolean
          id: number
          latitude: number | null
          longitude: number | null
          radius_meters: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          church_name?: string
          geofence_enabled?: boolean
          id?: number
          latitude?: number | null
          longitude?: number | null
          radius_meters?: number
          updated_at?: string
        }
        Update: {
          church_name?: string
          geofence_enabled?: boolean
          id?: number
          latitude?: number | null
          longitude?: number | null
          radius_meters?: number
          updated_at?: string
        }
        Relationships: []
      }
      deletion_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          member_id: string | null
          member_name: string
          reason: string | null
          requested_by: string
          requested_by_name: string
          status: string
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          member_id?: string | null
          member_name?: string
          reason?: string | null
          requested_by: string
          requested_by_name?: string
          status?: string
          target_user_id?: string | null
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          member_id?: string | null
          member_name?: string
          reason?: string | null
          requested_by?: string
          requested_by_name?: string
          status?: string
          target_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deletion_requests_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_ups: {
        Row: {
          contact_method: string
          contacted_on: string
          created_at: string
          created_by: string | null
          escalated: boolean
          id: string
          keep_open: boolean
          member_id: string
          notes: string | null
          situation: string | null
        }
        ComputedFields: never
        Insert: {
          contact_method: string
          contacted_on?: string
          created_at?: string
          created_by?: string | null
          escalated?: boolean
          id?: string
          keep_open?: boolean
          member_id: string
          notes?: string | null
          situation?: string | null
        }
        Update: {
          contact_method?: string
          contacted_on?: string
          created_at?: string
          created_by?: string | null
          escalated?: boolean
          id?: string
          keep_open?: boolean
          member_id?: string
          notes?: string | null
          situation?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "follow_ups_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      greetings: {
        Row: {
          created_at: string
          id: string
          message: string
          occasion: string
          recipient_member_id: string
          sender_id: string | null
          sender_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          occasion?: string
          recipient_member_id: string
          sender_id?: string | null
          sender_name?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          occasion?: string
          recipient_member_id?: string
          sender_id?: string | null
          sender_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "greetings_recipient_member_id_fkey"
            columns: ["recipient_member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          age_bracket: string | null
          anniversary_day: number | null
          anniversary_month: number | null
          birth_day: number | null
          birth_month: number | null
          birth_year: number | null
          created_at: string
          created_by: string | null
          department: string | null
          email: string | null
          full_name: string
          gender: string | null
          home_address: string | null
          id: string
          invited_by: string | null
          is_first_timer: boolean
          marital_status: string | null
          member_code: string
          membership_year: number | null
          natural_group: string | null
          parent_id: string | null
          parent2_id: string | null
          phone: string | null
          photo_url: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          age_bracket?: string | null
          anniversary_day?: number | null
          anniversary_month?: number | null
          birth_day?: number | null
          birth_month?: number | null
          birth_year?: number | null
          created_at?: string
          created_by?: string | null
          department?: string | null
          email?: string | null
          full_name: string
          gender?: string | null
          home_address?: string | null
          id?: string
          invited_by?: string | null
          is_first_timer?: boolean
          marital_status?: string | null
          member_code?: string
          membership_year?: number | null
          natural_group?: string | null
          parent_id?: string | null
          parent2_id?: string | null
          phone?: string | null
          photo_url?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          age_bracket?: string | null
          anniversary_day?: number | null
          anniversary_month?: number | null
          birth_day?: number | null
          birth_month?: number | null
          birth_year?: number | null
          created_at?: string
          created_by?: string | null
          department?: string | null
          email?: string | null
          full_name?: string
          gender?: string | null
          home_address?: string | null
          id?: string
          invited_by?: string | null
          is_first_timer?: boolean
          marital_status?: string | null
          member_code?: string
          membership_year?: number | null
          natural_group?: string | null
          parent_id?: string | null
          parent2_id?: string | null
          phone?: string | null
          photo_url?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "members_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_parent2_id_fkey"
            columns: ["parent2_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_dismissals: {
        Row: {
          dismissed_at: string
          id: string
          notification_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dismissed_at?: string
          id?: string
          notification_id: string
          user_id: string
        }
        Update: {
          dismissed_at?: string
          id?: string
          notification_id?: string
          user_id?: string
        }
        Relationships: []
      }
      pastor_messages: {
        Row: {
          author_name: string
          created_at: string
          id: string
          message: string
          parent_id: string | null
          subject: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          created_at?: string
          id?: string
          message: string
          parent_id?: string | null
          subject?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          author_name?: string
          created_at?: string
          id?: string
          message?: string
          parent_id?: string | null
          subject?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pastor_messages_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "pastor_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          created_at: string
          department: string | null
          full_name: string
          id: string
          phone: string | null
          sub_role: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          department?: string | null
          full_name?: string
          id: string
          phone?: string | null
          sub_role?: string | null
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          department?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          sub_role?: string | null
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          last_seen_at: string
          platform: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_seen_at?: string
          platform?: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_seen_at?: string
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      suggestions: {
        Row: {
          author_name: string
          content: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          content: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          author_name?: string
          content?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      testimonies: {
        Row: {
          author_name: string
          content: string
          created_at: string
          id: string
          title: string | null
          user_id: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          content: string
          created_at?: string
          id?: string
          title?: string | null
          user_id?: string
          visibility?: string
        }
        Update: {
          author_name?: string
          content?: string
          created_at?: string
          id?: string
          title?: string | null
          user_id?: string
          visibility?: string
        }
        Relationships: []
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
      can_view_knowledge_department: {
        Args: { _department: string; _user_id: string }
        Returns: boolean
      }
      search_ai_knowledge: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          content: string
          department: string
          source_type: string
          title: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "pastorate"
        | "hod"
        | "group_leader"
        | "member"
        | "it_infrastructure"
        | "follow_up"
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
        "pastorate",
        "hod",
        "group_leader",
        "member",
        "it_infrastructure",
        "follow_up",
      ],
    },
  },
} as const
