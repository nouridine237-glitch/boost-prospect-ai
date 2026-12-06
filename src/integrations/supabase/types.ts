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
      academy_courses: {
        Row: {
          archived_at: string | null
          authorization_note: string
          authorized_at: string | null
          created_at: string
          description: string
          id: string
          min_plan: Database["public"]["Enums"]["plan_type"]
          owner_id: string | null
          slug: string
          sort_order: number
          source_author: string
          source_type: string
          source_url: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          authorization_note?: string
          authorized_at?: string | null
          created_at?: string
          description?: string
          id?: string
          min_plan?: Database["public"]["Enums"]["plan_type"]
          owner_id?: string | null
          slug: string
          sort_order?: number
          source_author?: string
          source_type?: string
          source_url?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          authorization_note?: string
          authorized_at?: string | null
          created_at?: string
          description?: string
          id?: string
          min_plan?: Database["public"]["Enums"]["plan_type"]
          owner_id?: string | null
          slug?: string
          sort_order?: number
          source_author?: string
          source_type?: string
          source_url?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      academy_lesson_progress: {
        Row: {
          completed_at: string | null
          completion_method: string | null
          course_id: string
          duration_seconds: number | null
          last_activity_at: string
          lesson_id: string
          playing: boolean
          position_seconds: number
          started_at: string
          status: string
          user_id: string
          watched_seconds: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          completion_method?: string | null
          course_id: string
          duration_seconds?: number | null
          last_activity_at?: string
          lesson_id: string
          playing?: boolean
          position_seconds?: number
          started_at?: string
          status?: string
          user_id: string
          watched_seconds?: number
        }
        Update: {
          completed_at?: string | null
          completion_method?: string | null
          course_id?: string
          duration_seconds?: number | null
          last_activity_at?: string
          lesson_id?: string
          playing?: boolean
          position_seconds?: number
          started_at?: string
          status?: string
          user_id?: string
          watched_seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "academy_lesson_progress_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lessons: {
        Row: {
          archived_at: string | null
          course_id: string
          created_at: string
          duration_minutes: number
          id: string
          module_title: string
          notes: string
          slug: string
          sort_order: number
          status: string
          summary: string
          title: string
          transcript: string
          updated_at: string
          user_video_id: string | null
          video_id: string
          video_provider: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          course_id: string
          created_at?: string
          duration_minutes?: number
          id?: string
          module_title?: string
          notes?: string
          slug: string
          sort_order?: number
          status?: string
          summary?: string
          title: string
          transcript?: string
          updated_at?: string
          user_video_id?: string | null
          video_id: string
          video_provider?: string
        }
        Update: {
          archived_at?: string | null
          course_id?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          module_title?: string
          notes?: string
          slug?: string
          sort_order?: number
          status?: string
          summary?: string
          title?: string
          transcript?: string
          updated_at?: string
          user_video_id?: string | null
          video_id?: string
          video_provider?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_lessons_user_video_id_fkey"
            columns: ["user_video_id"]
            isOneToOne: false
            referencedRelation: "user_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_progress: {
        Row: {
          attempts: number
          best_score: number
          level: number
          passed: boolean
          passed_at: string | null
          total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          best_score?: number
          level: number
          passed?: boolean
          passed_at?: string | null
          total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          best_score?: number
          level?: number
          passed?: boolean
          passed_at?: string | null
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      action_plan_weeks: {
        Row: {
          adjust_note: string
          adjusted: boolean
          contacts_target: number
          id: string
          plan_id: string
          posts_target: number
          relances_target: number
          reviewed_at: string | null
          updated_at: string
          user_id: string
          week_index: number
        }
        ComputedFields: never
        Insert: {
          adjust_note?: string
          adjusted?: boolean
          contacts_target?: number
          id?: string
          plan_id: string
          posts_target?: number
          relances_target?: number
          reviewed_at?: string | null
          updated_at?: string
          user_id?: string
          week_index: number
        }
        Update: {
          adjust_note?: string
          adjusted?: boolean
          contacts_target?: number
          id?: string
          plan_id?: string
          posts_target?: number
          relances_target?: number
          reviewed_at?: string | null
          updated_at?: string
          user_id?: string
          week_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "action_plan_weeks_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "action_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      action_plans: {
        Row: {
          campaign_id: string | null
          created_at: string
          ends_on: string | null
          goal: string
          id: string
          minutes_per_day: number
          rest_days: number[]
          starts_on: string
          status: string
          target: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          ends_on?: never
          goal: string
          id?: string
          minutes_per_day: number
          rest_days?: number[]
          starts_on: string
          status?: string
          target: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          ends_on?: never
          goal?: string
          id?: string
          minutes_per_day?: number
          rest_days?: number[]
          starts_on?: string
          status?: string
          target?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "action_plans_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_studio_analysis_revisions: {
        Row: {
          analysis_id: string
          created_at: string
          id: string
          notes: string
          owner_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          analysis_id: string
          created_at?: string
          id?: string
          notes: string
          owner_id: string
          version: number
        }
        Update: {
          analysis_id?: string
          created_at?: string
          id?: string
          notes?: string
          owner_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ad_studio_analysis_revisions_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "ad_studio_url_analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_studio_campaigns: {
        Row: {
          analysis_id: string | null
          brief: string
          created_at: string
          generation_limit: number
          generations_used: number
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_id?: string | null
          brief?: string
          created_at?: string
          generation_limit?: number
          generations_used?: number
          id?: string
          name: string
          owner_id?: string
        }
        Update: {
          analysis_id?: string | null
          brief?: string
          created_at?: string
          generation_limit?: number
          generations_used?: number
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_studio_campaigns_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "ad_studio_url_analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_studio_creatives: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          language: string
          objective: string
          owner_id: string
          platform: string
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          language: string
          objective?: string
          owner_id?: string
          platform: string
          variants: NonNullable<Json>
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          language?: string
          objective?: string
          owner_id?: string
          platform?: string
          variants?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ad_studio_creatives_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_studio_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_studio_storyboards: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          project_id: string
          scenes: NonNullable<Json>
          validated_at: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id?: string
          project_id: string
          scenes: NonNullable<Json>
          validated_at?: string | null
          version: number
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          project_id?: string
          scenes?: NonNullable<Json>
          validated_at?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ad_studio_storyboards_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "ad_studio_video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_studio_url_analyses: {
        Row: {
          admin_notes: string
          created_at: string
          edit_version: number
          error: string
          finished_at: string | null
          id: string
          owner_id: string
          report: Json | null
          status: string
          url: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          created_at?: string
          edit_version?: number
          error?: string
          finished_at?: string | null
          id?: string
          owner_id: string
          report?: Json | null
          status?: string
          url: string
        }
        Update: {
          admin_notes?: string
          created_at?: string
          edit_version?: number
          error?: string
          finished_at?: string | null
          id?: string
          owner_id?: string
          report?: Json | null
          status?: string
          url?: string
        }
        Relationships: []
      }
      ad_studio_video_projects: {
        Row: {
          budget_amount: number | null
          budget_currency: string | null
          campaign_id: string
          created_at: string
          duration_seconds: number
          format: string
          id: string
          language: string
          name: string
          objective: string
          owner_id: string
          platform: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget_amount?: number | null
          budget_currency?: string | null
          campaign_id: string
          created_at?: string
          duration_seconds: number
          format: string
          id?: string
          language: string
          name?: string
          objective?: string
          owner_id?: string
          platform: string
          updated_at?: string
        }
        Update: {
          budget_amount?: number | null
          budget_currency?: string | null
          campaign_id?: string
          created_at?: string
          duration_seconds?: number
          format?: string
          id?: string
          language?: string
          name?: string
          objective?: string
          owner_id?: string
          platform?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_studio_video_projects_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_studio_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_generations: {
        Row: {
          created_at: string
          generated_content: string
          generation_type: Database["public"]["Enums"]["ai_generation_type"]
          id: string
          prospect_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_content: string
          generation_type?: Database["public"]["Enums"]["ai_generation_type"]
          id?: string
          prospect_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          generated_content?: string
          generation_type?: Database["public"]["Enums"]["ai_generation_type"]
          id?: string
          prospect_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_generations_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_log: {
        Row: {
          bonus: boolean
          created_at: string
          credits_estimes: number
          generation_type: Database["public"]["Enums"]["ai_generation_type"]
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bonus?: boolean
          created_at?: string
          credits_estimes?: number
          generation_type: Database["public"]["Enums"]["ai_generation_type"]
          id?: string
          user_id: string
        }
        Update: {
          bonus?: boolean
          created_at?: string
          credits_estimes?: number
          generation_type?: Database["public"]["Enums"]["ai_generation_type"]
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          archived: boolean
          channel: string
          created_at: string
          ends_on: string
          id: string
          name: string
          note: string
          objective: string
          starts_on: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          channel: string
          created_at?: string
          ends_on: string
          id?: string
          name: string
          note?: string
          objective: string
          starts_on: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          archived?: boolean
          channel?: string
          created_at?: string
          ends_on?: string
          id?: string
          name?: string
          note?: string
          objective?: string
          starts_on?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      capture_pages: {
        Row: {
          created_at: string
          display_name: string
          photo_url: string | null
          seen_at: string
          slug: string
          tagline: string
          updated_at: string
          user_id: string
          visits: number
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          photo_url?: string | null
          seen_at?: string
          slug: string
          tagline?: string
          updated_at?: string
          user_id: string
          visits?: number
          whatsapp?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          photo_url?: string | null
          seen_at?: string
          slug?: string
          tagline?: string
          updated_at?: string
          user_id?: string
          visits?: number
          whatsapp?: string
        }
        Relationships: []
      }
      capture_rate_limits: {
        Row: {
          created_at: string
          id: string
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      content_posts: {
        Row: {
          body: string
          campaign_id: string | null
          channel: string
          created_at: string
          id: string
          objective: string
          planned_on: string
          published_at: string | null
          slot: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          campaign_id?: string | null
          channel?: string
          created_at?: string
          id?: string
          objective?: string
          planned_on: string
          published_at?: string | null
          slot?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          body?: string
          campaign_id?: string | null
          channel?: string
          created_at?: string
          id?: string
          objective?: string
          planned_on?: string
          published_at?: string | null
          slot?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_posts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      course_grants: {
        Row: {
          accepted_at: string | null
          can_reshare: boolean
          course_id: string
          created_at: string
          ended_at: string | null
          grantor_id: string
          id: string
          origin: string
          owner_id: string
          recipient_id: string
          status: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          can_reshare?: boolean
          course_id: string
          created_at?: string
          ended_at?: string | null
          grantor_id: string
          id?: string
          origin: string
          owner_id: string
          recipient_id: string
          status?: string
          version_id: string
        }
        Update: {
          accepted_at?: string | null
          can_reshare?: boolean
          course_id?: string
          created_at?: string
          ended_at?: string | null
          grantor_id?: string
          id?: string
          origin?: string
          owner_id?: string
          recipient_id?: string
          status?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_grants_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_grants_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "course_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      course_versions: {
        Row: {
          course_id: string
          created_at: string
          description: string
          id: string
          lessons: NonNullable<Json>
          title: string
          version: number
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string
          id?: string
          lessons: NonNullable<Json>
          title: string
          version: number
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string
          id?: string
          lessons?: NonNullable<Json>
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_versions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      duplication_progress: {
        Row: {
          checked_actions: number[]
          completed_at: string | null
          day: number
          track: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked_actions?: number[]
          completed_at?: string | null
          day: number
          track: string
          updated_at?: string
          user_id: string
        }
        Update: {
          checked_actions?: number[]
          completed_at?: string | null
          day?: number
          track?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      duplication_public_events: {
        Row: {
          count: number
          day: string
          kind: string
          link_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day?: string
          kind: string
          link_id: string
        }
        Update: {
          count?: number
          day?: string
          kind?: string
          link_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "duplication_public_events_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "duplication_public_links"
            referencedColumns: ["id"]
          },
        ]
      }
      duplication_public_links: {
        Row: {
          course_id: string
          created_at: string
          expires_at: string | null
          free_lesson_id: string
          id: string
          intro: string
          owner_id: string
          revoked_at: string | null
          show_whatsapp: boolean
          status: string
          token_hash: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          expires_at?: string | null
          free_lesson_id: string
          id?: string
          intro?: string
          owner_id: string
          revoked_at?: string | null
          show_whatsapp?: boolean
          status?: string
          token_hash: string
          version_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          expires_at?: string | null
          free_lesson_id?: string
          id?: string
          intro?: string
          owner_id?: string
          revoked_at?: string | null
          show_whatsapp?: boolean
          status?: string
          token_hash?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "duplication_public_links_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplication_public_links_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "course_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_requests: {
        Row: {
          capture_paiement: string | null
          checkout_url: string | null
          created_at: string
          devise: string
          id: string
          method: string
          montant: number
          plan_demande: Database["public"]["Enums"]["paid_plan"]
          reference_transaction: string
          saspay_session_id: string | null
          statut: Database["public"]["Enums"]["payment_request_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          capture_paiement?: string | null
          checkout_url?: string | null
          created_at?: string
          devise?: string
          id?: string
          method?: string
          montant: number
          plan_demande: Database["public"]["Enums"]["paid_plan"]
          reference_transaction?: string
          saspay_session_id?: string | null
          statut?: Database["public"]["Enums"]["payment_request_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          capture_paiement?: string | null
          checkout_url?: string | null
          created_at?: string
          devise?: string
          id?: string
          method?: string
          montant?: number
          plan_demande?: Database["public"]["Enums"]["paid_plan"]
          reference_transaction?: string
          saspay_session_id?: string | null
          statut?: Database["public"]["Enums"]["payment_request_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          full_name: string
          id: string
          onboarded: boolean
          onboarding_dismissed: boolean
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          full_name?: string
          id: string
          onboarded?: boolean
          onboarding_dismissed?: boolean
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          full_name?: string
          id?: string
          onboarded?: boolean
          onboarding_dismissed?: boolean
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      prospect_events: {
        Row: {
          content: string
          created_at: string
          id: string
          prospect_id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          prospect_id: string
          type: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          prospect_id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospect_events_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      prospects: {
        Row: {
          campaign_id: string | null
          created_at: string
          first_contact_at: string | null
          id: string
          interest_level: number | null
          joined_team_at: string | null
          last_contact_date: string | null
          main_objection: string
          name: string
          next_followup_date: string | null
          notes: string | null
          phone: string | null
          product_interest: string
          social_network: string | null
          source: string
          source_post_id: string | null
          status: Database["public"]["Enums"]["prospect_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          first_contact_at?: string | null
          id?: string
          interest_level?: number | null
          joined_team_at?: string | null
          last_contact_date?: string | null
          main_objection?: string
          name: string
          next_followup_date?: string | null
          notes?: string | null
          phone?: string | null
          product_interest?: string
          social_network?: string | null
          source?: string
          source_post_id?: string | null
          status?: Database["public"]["Enums"]["prospect_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          first_contact_at?: string | null
          id?: string
          interest_level?: number | null
          joined_team_at?: string | null
          last_contact_date?: string | null
          main_objection?: string
          name?: string
          next_followup_date?: string | null
          notes?: string | null
          phone?: string | null
          product_interest?: string
          social_network?: string | null
          source?: string
          source_post_id?: string | null
          status?: Database["public"]["Enums"]["prospect_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospects_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_source_post_id_fkey"
            columns: ["source_post_id"]
            isOneToOne: false
            referencedRelation: "content_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_rewards: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          referral_id: string | null
          type: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          referral_id?: string | null
          type: string
          user_id: string
          value?: number
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          referral_id?: string | null
          type?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "referral_rewards_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          paid_rewarded: boolean
          referred_id: string
          referrer_id: string
          reward_note: string
          rewarded: boolean
          status: string
          validated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          paid_rewarded?: boolean
          referred_id: string
          referrer_id: string
          reward_note?: string
          rewarded?: boolean
          status?: string
          validated_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          paid_rewarded?: boolean
          referred_id?: string
          referrer_id?: string
          reward_note?: string
          rewarded?: boolean
          status?: string
          validated_at?: string | null
        }
        Relationships: []
      }
      scripts: {
        Row: {
          category: string
          company: string | null
          content: string
          created_at: string
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          company?: string | null
          content: string
          created_at?: string
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          company?: string | null
          content?: string
          created_at?: string
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          date_debut: string
          date_renouvellement: string | null
          id: string
          limite_generations_ia: number
          limite_prospects: number
          plan: Database["public"]["Enums"]["plan_type"]
          status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_debut?: string
          date_renouvellement?: string | null
          id?: string
          limite_generations_ia?: number
          limite_prospects?: number
          plan?: Database["public"]["Enums"]["plan_type"]
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date_debut?: string
          date_renouvellement?: string | null
          id?: string
          limite_generations_ia?: number
          limite_prospects?: number
          plan?: Database["public"]["Enums"]["plan_type"]
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_links: {
        Row: {
          accepted_at: string | null
          created_at: string
          ended_at: string | null
          expires_at: string
          id: string
          invite_code: string
          leader_id: string
          member_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          ended_at?: string | null
          expires_at?: string
          id?: string
          invite_code?: string
          leader_id: string
          member_id?: string | null
          status?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          ended_at?: string | null
          expires_at?: string
          id?: string
          invite_code?: string
          leader_id?: string
          member_id?: string | null
          status?: string
        }
        Relationships: []
      }
      user_goals_weekly: {
        Row: {
          contacts_goal: number
          recrues_goal: number
          relances_goal: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contacts_goal?: number
          recrues_goal?: number
          relances_goal?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          contacts_goal?: number
          recrues_goal?: number
          relances_goal?: number
          updated_at?: string
          user_id?: string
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
          role?: Database["public"]["Enums"]["app_role"]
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
      user_videos: {
        Row: {
          archived_at: string | null
          category: string
          created_at: string
          deleted_at: string | null
          description: string
          duration_seconds: number
          id: string
          mime_type: string
          moderated_at: string | null
          moderation_reason: string
          owner_id: string
          rights_confirmed: boolean
          size_bytes: number
          status: string
          storage_path: string
          thumb_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category?: string
          created_at?: string
          deleted_at?: string | null
          description?: string
          duration_seconds: number
          id?: string
          mime_type: string
          moderated_at?: string | null
          moderation_reason?: string
          owner_id: string
          rights_confirmed: boolean
          size_bytes: number
          status?: string
          storage_path: string
          thumb_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          category?: string
          created_at?: string
          deleted_at?: string | null
          description?: string
          duration_seconds?: number
          id?: string
          mime_type?: string
          moderated_at?: string | null
          moderation_reason?: string
          owner_id?: string
          rights_confirmed?: boolean
          size_bytes?: number
          status?: string
          storage_path?: string
          thumb_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      video_reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string
          status: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          status?: string
          video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          status?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_reports_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "user_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_views: {
        Row: {
          created_at: string
          id: string
          video_id: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          video_id: string
          viewer_id: string
        }
        Update: {
          created_at?: string
          id?: string
          video_id?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_views_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "user_videos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _ad_studio_owner_ok: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      _ad_studio_scenes_ok: {
        Args: { _require_valid: boolean; _scenes: Json; _target: number }
        Returns: boolean
      }
      _ai_bonus_left: { Args: { _user_id: string }; Returns: number }
      _can_lead: { Args: { _u: string }; Returns: boolean }
      _paid_plan_of: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["plan_type"]
      }
      _public_link_hash: { Args: { _token: string }; Returns: string }
      _public_link_rate: {
        Args: { _key: string; _max: number }
        Returns: boolean
      }
      _public_link_valid: {
        Args: { _token: string }
        Returns: {
          course_id: string
          free_lesson_id: string
          intro: string
          link_id: string
          owner_id: string
          show_whatsapp: boolean
          version_id: string
          video_id: string
        }[]
      }
      _video_available: { Args: { _video_id: string }; Returns: boolean }
      ad_studio_reserve_generation: {
        Args: { _campaign: string }
        Returns: number
      }
      ad_studio_settle_generation: {
        Args: {
          _campaign: string
          _language: string
          _objective: string
          _ok: boolean
          _platform: string
          _variants: Json
        }
        Returns: string
      }
      capture_page_view: {
        Args: { _slug: string }
        Returns: {
          display_name: string
          photo_url: string
          tagline: string
          whatsapp: string
        }[]
      }
      company_script_teasers: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          company: string
          id: string
          sort_order: number
          title: string
        }[]
      }
      course_publish_version: { Args: { _course_id: string }; Returns: number }
      effective_plan: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["plan_type"]
      }
      feature_plan: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["plan_type"]
      }
      grant_respond: {
        Args: { _accept: boolean; _grant_id: string }
        Returns: string
      }
      grant_revoke: { Args: { _grant_id: string }; Returns: string }
      grant_set_reshare: {
        Args: { _grant_id: string; _value: boolean }
        Returns: string
      }
      grant_share: {
        Args: {
          _can_reshare: boolean
          _course_id: string
          _origin: string
          _recipients: string[]
        }
        Returns: number
      }
      grant_update_version: { Args: { _grant_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      moderate_course: {
        Args: { _course_id: string; _reason: string }
        Returns: number
      }
      moderate_video: {
        Args: { _reason: string; _video_id: string }
        Returns: string
      }
      my_ai_bonus: { Args: Record<PropertyKey, never>; Returns: number }
      my_team_leader: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          leader_name: string
          link_id: string
        }[]
      }
      public_link_create: {
        Args: {
          _course_id: string
          _expires_days: number
          _intro: string
          _lesson_id: string
          _show_whatsapp: boolean
        }
        Returns: string
      }
      public_link_event: {
        Args: { _ip_hash: string; _kind: string; _token: string }
        Returns: undefined
      }
      public_link_play: {
        Args: { _ip_hash: string; _token: string }
        Returns: string
      }
      public_link_resolve: {
        Args: { _ip_hash: string; _token: string }
        Returns: Json
      }
      public_link_revoke: { Args: { _link_id: string }; Returns: string }
      record_academy_result: {
        Args: {
          _level: number
          _passed: boolean
          _score: number
          _total: number
          _user_id: string
        }
        Returns: undefined
      }
      record_lesson_progress: {
        Args: {
          _lesson_id: string
          _manual?: boolean
          _player_duration: number
          _playing: boolean
          _position: number
          _user_id: string
        }
        Returns: string
      }
      reserve_ai_generation: {
        Args: { _type: Database["public"]["Enums"]["ai_generation_type"] }
        Returns: string
      }
      save_duplication_progress: {
        Args: {
          _actions: number[]
          _complete?: boolean
          _day: number
          _track: string
        }
        Returns: undefined
      }
      submit_capture_lead: {
        Args: {
          _interest: string
          _ip_hash: string
          _name: string
          _phone: string
          _slug: string
        }
        Returns: string
      }
      team_create_invite: { Args: Record<PropertyKey, never>; Returns: string }
      team_end_link: { Args: { _link_id: string }; Returns: string }
      team_invite_info: {
        Args: { _code: string }
        Returns: {
          expired: boolean
          is_self: boolean
          leader_name: string
          status: string
        }[]
      }
      team_member_progress: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          last_passed_at: string
          levels_passed: number
          link_id: string
          member_name: string
        }[]
      }
      team_respond_invite: {
        Args: { _accept: boolean; _code: string }
        Returns: string
      }
      video_quota: {
        Args: { _plan: Database["public"]["Enums"]["plan_type"] }
        Returns: {
          max_bytes: number
          per_day: number
          total_bytes: number
        }[]
      }
    }
    Enums: {
      ai_generation_type:
        | "message_prospection"
        | "reponse_prospect"
        | "script_appel"
        | "post_reseau_social"
        | "coach_academie"
      app_role: "user" | "admin"
      paid_plan: "pro" | "expert" | "business"
      payment_request_status: "en_attente" | "valide" | "refuse" | "echoue"
      plan_type: "gratuit" | "pro" | "expert" | "business"
      prospect_status:
        | "nouveau"
        | "contacté"
        | "discussion"
        | "intéressé"
        | "client"
        | "non_intéressé"
      subscription_status: "actif" | "expire" | "en_attente"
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
      ai_generation_type: [
        "message_prospection",
        "reponse_prospect",
        "script_appel",
        "post_reseau_social",
        "coach_academie",
      ],
      app_role: ["user", "admin"],
      paid_plan: ["pro", "expert", "business"],
      payment_request_status: ["en_attente", "valide", "refuse", "echoue"],
      plan_type: ["gratuit", "pro", "expert", "business"],
      prospect_status: [
        "nouveau",
        "contacté",
        "discussion",
        "intéressé",
        "client",
        "non_intéressé",
      ],
      subscription_status: ["actif", "expire", "en_attente"],
    },
  },
} as const
