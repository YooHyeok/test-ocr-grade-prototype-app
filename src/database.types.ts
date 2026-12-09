/**
 * Supabase DB 타입.
 * supabase/migrations 스키마를 기준으로 작성했다. Supabase 프로젝트 연결 후
 * `npm run type-gen`으로 생성한 파일로 덮어쓴다.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      academies: {
        Row: {
          id: string;
          name: string;
          image_retention_months: number;
          join_code: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          image_retention_months?: number;
          join_code?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          image_retention_months?: number;
          join_code?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          academy_id: string | null;
          role: Database["public"]["Enums"]["app_role"];
          name: string;
          is_admin: boolean;
          phone: string | null;
          email: string | null;
          must_change_password: boolean;
          failed_login_count: number;
          locked_at: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          academy_id?: string | null;
          role?: Database["public"]["Enums"]["app_role"];
          name?: string;
          is_admin?: boolean;
          phone?: string | null;
          must_change_password?: boolean;
          failed_login_count?: number;
          locked_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          academy_id?: string | null;
          role?: Database["public"]["Enums"]["app_role"];
          name?: string;
          is_admin?: boolean;
          phone?: string | null;
          email?: string | null;
          must_change_password?: boolean;
          failed_login_count?: number;
          locked_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_academy_id_fkey";
            columns: ["academy_id"];
            isOneToOne: false;
            referencedRelation: "academies";
            referencedColumns: ["id"];
          },
        ];
      };
      classes: {
        Row: {
          id: string;
          academy_id: string;
          name: string;
          grade: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          academy_id: string;
          name: string;
          grade?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          academy_id?: string;
          name?: string;
          grade?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "classes_academy_id_fkey";
            columns: ["academy_id"];
            isOneToOne: false;
            referencedRelation: "academies";
            referencedColumns: ["id"];
          },
        ];
      };
      students: {
        Row: {
          id: string;
          academy_id: string;
          class_id: string | null;
          profile_id: string | null;
          name: string;
          grade: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          academy_id: string;
          class_id?: string | null;
          profile_id?: string | null;
          name: string;
          grade?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          academy_id?: string;
          class_id?: string | null;
          profile_id?: string | null;
          name?: string;
          grade?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "students_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "students_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      signup_requests: {
        Row: {
          id: string;
          profile_id: string;
          academy_id: string;
          type: Database["public"]["Enums"]["app_role"];
          name: string;
          grade: string;
          email: string;
          phone: string | null;
          status: Database["public"]["Enums"]["signup_status"];
          reject_reason: string | null;
          class_id: string | null;
          decided_by: string | null;
          decided_at: string | null;
          created_at: string;
        };
        /** 신청 생성은 가입 트리거, 상태 변경은 승인·거절 함수만 한다. (직접 쓰기 권한 없음, 타입만 둔다) */
        Insert: {
          id?: string;
          profile_id: string;
          academy_id: string;
          type?: Database["public"]["Enums"]["app_role"];
          name: string;
          grade?: string;
          email?: string;
          phone?: string | null;
          status?: Database["public"]["Enums"]["signup_status"];
          reject_reason?: string | null;
          class_id?: string | null;
          decided_by?: string | null;
          decided_at?: string | null;
          created_at?: string;
        };
        Update: {
          status?: Database["public"]["Enums"]["signup_status"];
          reject_reason?: string | null;
          class_id?: string | null;
          decided_by?: string | null;
          decided_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "signup_requests_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "signup_requests_academy_id_fkey";
            columns: ["academy_id"];
            isOneToOne: false;
            referencedRelation: "academies";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_preferences: {
        Row: {
          profile_id: string;
          methods: string[];
          email: string | null;
          push_enabled: boolean;
          sms_phone: string | null;
          kakao_phone: string | null;
          updated_at: string;
        };
        Insert: {
          profile_id: string;
          methods?: string[];
          email?: string | null;
          push_enabled?: boolean;
          sms_phone?: string | null;
          kakao_phone?: string | null;
          updated_at?: string;
        };
        Update: {
          profile_id?: string;
          methods?: string[];
          email?: string | null;
          push_enabled?: boolean;
          sms_phone?: string | null;
          kakao_phone?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notification_preferences_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      answer_sheets: {
        Row: {
          id: string;
          academy_id: string;
          type: Database["public"]["Enums"]["sheet_type"];
          title: string;
          category: string;
          subject: string;
          unit: string;
          name_region: Json | null;
          status: Database["public"]["Enums"]["sheet_status"];
          published_at: string | null;
          published_by: string | null;
          choice_count: number | null;
          question_count: number;
          judge_rule: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          academy_id: string;
          type: Database["public"]["Enums"]["sheet_type"];
          title: string;
          category?: string;
          subject?: string;
          unit?: string;
          name_region?: Json | null;
          status?: Database["public"]["Enums"]["sheet_status"];
          published_at?: string | null;
          published_by?: string | null;
          choice_count?: number | null;
          question_count?: number;
          judge_rule?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          academy_id?: string;
          type?: Database["public"]["Enums"]["sheet_type"];
          title?: string;
          category?: string;
          subject?: string;
          unit?: string;
          name_region?: Json | null;
          status?: Database["public"]["Enums"]["sheet_status"];
          published_at?: string | null;
          published_by?: string | null;
          choice_count?: number | null;
          question_count?: number;
          judge_rule?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      answer_items: {
        Row: {
          id: string;
          answer_sheet_id: string;
          question_no: number;
          question: string;
          points: number;
          accepted_answers: string[];
          choices: string[];
          correct_choices: number[];
          region: Json | null;
          voided: boolean;
          voided_at: string | null;
          voided_by: string | null;
        };
        Insert: {
          id?: string;
          answer_sheet_id: string;
          question_no: number;
          question?: string;
          points?: number;
          accepted_answers?: string[];
          choices?: string[];
          correct_choices?: number[];
          region?: Json | null;
          voided?: boolean;
          voided_at?: string | null;
          voided_by?: string | null;
        };
        Update: {
          id?: string;
          answer_sheet_id?: string;
          question_no?: number;
          question?: string;
          points?: number;
          accepted_answers?: string[];
          choices?: string[];
          correct_choices?: number[];
          region?: Json | null;
          voided?: boolean;
          voided_at?: string | null;
          voided_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "answer_items_answer_sheet_id_fkey";
            columns: ["answer_sheet_id"];
            isOneToOne: false;
            referencedRelation: "answer_sheets";
            referencedColumns: ["id"];
          },
        ];
      };
      grading_jobs: {
        Row: {
          id: string;
          academy_id: string;
          student_id: string;
          answer_sheet_id: string;
          image_path: string | null;
          status: Database["public"]["Enums"]["grading_status"];
          score: number | null;
          ocr_confidence: number | null;
          uploaded_by: string | null;
          created_at: string;
          graded_at: string | null;
          image_purged_at: string | null;
        };
        Insert: {
          id?: string;
          academy_id: string;
          student_id: string;
          answer_sheet_id: string;
          image_path?: string | null;
          status?: Database["public"]["Enums"]["grading_status"];
          score?: number | null;
          ocr_confidence?: number | null;
          uploaded_by?: string | null;
          created_at?: string;
          graded_at?: string | null;
          image_purged_at?: string | null;
        };
        Update: {
          id?: string;
          academy_id?: string;
          student_id?: string;
          answer_sheet_id?: string;
          image_path?: string | null;
          status?: Database["public"]["Enums"]["grading_status"];
          score?: number | null;
          ocr_confidence?: number | null;
          uploaded_by?: string | null;
          created_at?: string;
          graded_at?: string | null;
          image_purged_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "grading_jobs_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grading_jobs_answer_sheet_id_fkey";
            columns: ["answer_sheet_id"];
            isOneToOne: false;
            referencedRelation: "answer_sheets";
            referencedColumns: ["id"];
          },
        ];
      };
      grading_items: {
        Row: {
          id: string;
          grading_job_id: string;
          question_no: number;
          ocr_text: string | null;
          normalized_text: string | null;
          selected_choice: number | null;
          confidence: number | null;
          is_correct: boolean | null;
          needs_review: boolean;
          reviewed_text: string | null;
          reviewed_is_correct: boolean | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
        };
        Insert: {
          id?: string;
          grading_job_id: string;
          question_no: number;
          ocr_text?: string | null;
          normalized_text?: string | null;
          selected_choice?: number | null;
          confidence?: number | null;
          is_correct?: boolean | null;
          needs_review?: boolean;
          reviewed_text?: string | null;
          reviewed_is_correct?: boolean | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
        };
        Update: {
          id?: string;
          grading_job_id?: string;
          question_no?: number;
          ocr_text?: string | null;
          normalized_text?: string | null;
          selected_choice?: number | null;
          confidence?: number | null;
          is_correct?: boolean | null;
          needs_review?: boolean;
          reviewed_text?: string | null;
          reviewed_is_correct?: boolean | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "grading_items_grading_job_id_fkey";
            columns: ["grading_job_id"];
            isOneToOne: false;
            referencedRelation: "grading_jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      report_logs: {
        Row: {
          id: string;
          academy_id: string;
          period_start: string;
          period_end: string;
          status: Database["public"]["Enums"]["report_status"];
          recipient_count: number;
          job_count: number;
          purged_image_count: number;
          error: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          academy_id: string;
          period_start: string;
          period_end: string;
          status: Database["public"]["Enums"]["report_status"];
          recipient_count?: number;
          job_count?: number;
          purged_image_count?: number;
          error?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          academy_id?: string;
          period_start?: string;
          period_end?: string;
          status?: Database["public"]["Enums"]["report_status"];
          recipient_count?: number;
          job_count?: number;
          purged_image_count?: number;
          error?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_logs_academy_id_fkey";
            columns: ["academy_id"];
            isOneToOne: false;
            referencedRelation: "academies";
            referencedColumns: ["id"];
          },
        ];
      };
      system_setting_groups: {
        Row: {
          prop_grp_id: string;
          prop_grp_nm: string;
          prop_grp_desc: string | null;
        };
        Insert: {
          prop_grp_id: string;
          prop_grp_nm: string;
          prop_grp_desc?: string | null;
        };
        Update: {
          prop_grp_id?: string;
          prop_grp_nm?: string;
          prop_grp_desc?: string | null;
        };
        Relationships: [];
      };
      system_settings: {
        Row: {
          prop_id: string;
          prop_key: string;
          prop_grp: string;
          prop_sub_grp: string | null;
          prop_type:
            | "STR"
            | "TEXT"
            | "NUM"
            | "BOOL"
            | "RADIO"
            | "SEL"
            | "CHECK"
            | "CHIPS";
          prop_spr_type: string | null;
          prop_val: string | null;
          prop_spr_val: string | null;
          prop_desc: string | null;
          prop_usr_rgh: "R" | "W" | "H";
          eg_rst_flag: string | null;
          wm_rst_flag: string | null;
          prop_name: string;
        };
        Insert: {
          prop_id?: string;
          prop_key: string;
          prop_grp: string;
          prop_sub_grp?: string | null;
          prop_type:
            | "STR"
            | "TEXT"
            | "NUM"
            | "BOOL"
            | "RADIO"
            | "SEL"
            | "CHECK"
            | "CHIPS";
          prop_spr_type?: string | null;
          prop_val?: string | null;
          prop_spr_val?: string | null;
          prop_desc?: string | null;
          prop_usr_rgh?: "R" | "W" | "H";
          eg_rst_flag?: string | null;
          wm_rst_flag?: string | null;
          prop_name: string;
        };
        Update: {
          prop_id?: string;
          prop_key?: string;
          prop_grp?: string;
          prop_sub_grp?: string | null;
          prop_type?:
            | "STR"
            | "TEXT"
            | "NUM"
            | "BOOL"
            | "RADIO"
            | "SEL"
            | "CHECK"
            | "CHIPS";
          prop_spr_type?: string | null;
          prop_val?: string | null;
          prop_spr_val?: string | null;
          prop_desc?: string | null;
          prop_usr_rgh?: "R" | "W" | "H";
          eg_rst_flag?: string | null;
          wm_rst_flag?: string | null;
          prop_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "system_settings_prop_grp_fkey";
            columns: ["prop_grp"];
            isOneToOne: false;
            referencedRelation: "system_setting_groups";
            referencedColumns: ["prop_grp_id"];
          },
        ];
      };
      system_setting_histories: {
        Row: {
          hist_id: string;
          prop_id: string;
          prop_name: string | null;
          sys_group_id: string;
          sys_group_name: string | null;
          now_value: string | null;
          prev_value: string | null;
          prop_action: "I" | "U" | "D" | null;
          reg_dt: string | null;
          reg_id: string | null;
          reg_name: string | null;
          prop_key: string | null;
        };
        Insert: {
          hist_id?: string;
          prop_id: string;
          prop_name?: string | null;
          sys_group_id: string;
          sys_group_name?: string | null;
          now_value?: string | null;
          prev_value?: string | null;
          prop_action?: "I" | "U" | "D" | null;
          reg_dt?: string | null;
          reg_id?: string | null;
          reg_name?: string | null;
          prop_key?: string | null;
        };
        Update: {
          hist_id?: string;
          prop_id?: string;
          prop_name?: string | null;
          sys_group_id?: string;
          sys_group_name?: string | null;
          now_value?: string | null;
          prev_value?: string | null;
          prop_action?: "I" | "U" | "D" | null;
          reg_dt?: string | null;
          reg_id?: string | null;
          reg_name?: string | null;
          prop_key?: string | null;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      current_academy_id: { Args: Record<PropertyKey, never>; Returns: string };
      current_student_id: { Args: Record<PropertyKey, never>; Returns: string };
      is_teacher: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      find_academy_by_code: {
        Args: { p_code: string };
        Returns: string | null;
      };
      approve_signup: {
        Args: { p_request_id: string; p_class_id?: string | null };
        Returns: undefined;
      };
      reject_signup: {
        Args: { p_request_id: string; p_reason: string };
        Returns: undefined;
      };
      complete_password_change: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      save_answer_sheet: {
        Args: { p_id: string | null; p_sheet: Json; p_items: Json };
        Returns: string;
      };
      publish_answer_sheet: { Args: { p_id: string }; Returns: undefined };
      void_answer_item: {
        Args: { p_sheet_id: string; p_question_no: number };
        Returns: undefined;
      };
      copy_answer_sheet: { Args: { p_id: string }; Returns: string };
    };
    Enums: {
      app_role: "teacher" | "student";
      sheet_type: "subjective" | "objective";
      sheet_status: "draft" | "published";
      grading_status:
        "uploaded" | "processing" | "needs_review" | "completed" | "failed";
      report_status: "sent" | "skipped" | "failed";
      signup_status: "pending" | "approved" | "rejected";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database["public"];

/** 테이블 Row 타입. 예: Tables<"profiles"> */
export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];

/** 테이블 Insert 타입. 예: TablesInsert<"grading_jobs"> */
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];

/** 테이블 Update 타입. 예: TablesUpdate<"profiles"> */
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];

/** 열거형 타입. 예: Enums<"app_role"> */
export type Enums<T extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][T];
