


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE TYPE "public"."app_role" AS ENUM (
    'traveler',
    'pmr',
    'agent',
    'admin'
);


ALTER TYPE "public"."app_role" OWNER TO "postgres";


CREATE TYPE "public"."assignment_status" AS ENUM (
    'ASSIGNED',
    'IN_PROGRESS',
    'DONE'
);


ALTER TYPE "public"."assignment_status" OWNER TO "postgres";


CREATE TYPE "public"."mission_status" AS ENUM (
    'upcoming',
    'in_progress',
    'done',
    'cancelled'
);


ALTER TYPE "public"."mission_status" OWNER TO "postgres";


CREATE TYPE "public"."notification_status" AS ENUM (
    'PENDING',
    'ACCEPTED',
    'REFUSED',
    'DONE'
);


ALTER TYPE "public"."notification_status" OWNER TO "postgres";


CREATE TYPE "public"."notification_type" AS ENUM (
    'BAGAGE_CHECKIN',
    'ARRIVAL',
    'ASSIGNMENT'
);


ALTER TYPE "public"."notification_type" OWNER TO "postgres";


CREATE TYPE "public"."reservation_status" AS ENUM (
    'draft',
    'confirmed',
    'cancelled',
    'in_progress',
    'completed'
);


ALTER TYPE "public"."reservation_status" OWNER TO "postgres";


CREATE TYPE "public"."segment_mode" AS ENUM (
    'car',
    'train',
    'bus',
    'plane'
);


ALTER TYPE "public"."segment_mode" OWNER TO "postgres";


CREATE TYPE "public"."segment_status" AS ENUM (
    'upcoming',
    'in_progress',
    'done',
    'issue'
);


ALTER TYPE "public"."segment_status" OWNER TO "postgres";


CREATE TYPE "public"."shift_type" AS ENUM (
    'WORK',
    'ASTREINTE'
);


ALTER TYPE "public"."shift_type" OWNER TO "postgres";


CREATE TYPE "public"."statut_disponibilite" AS ENUM (
    'disponible',
    'indisponible',
    'mission',
    'pause',
    'conge'
);


ALTER TYPE "public"."statut_disponibilite" OWNER TO "postgres";


CREATE TYPE "public"."step_code" AS ENUM (
    'home_checkin',
    'identity_document',
    'baggage_drop',
    'agent_pickup',
    'security_control',
    'exception_duty_free',
    'exception_toilet',
    'boarding'
);


ALTER TYPE "public"."step_code" OWNER TO "postgres";


CREATE TYPE "public"."step_status" AS ENUM (
    'todo',
    'in_progress',
    'done',
    'skipped',
    'failed'
);


ALTER TYPE "public"."step_status" OWNER TO "postgres";


CREATE TYPE "public"."wallet_tx_type" AS ENUM (
    'topup',
    'debit',
    'credit',
    'points_add',
    'points_spend'
);


ALTER TYPE "public"."wallet_tx_type" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."touch_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."touch_updated_at"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."agent_shifts" (
    "id" integer NOT NULL,
    "agent_id" "uuid" NOT NULL,
    "start_at" timestamp without time zone NOT NULL,
    "end_at" timestamp without time zone NOT NULL,
    "type" "public"."shift_type" NOT NULL
);


ALTER TABLE "public"."agent_shifts" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."agent_shifts_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."agent_shifts_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."agent_shifts_id_seq" OWNED BY "public"."agent_shifts"."id";



CREATE TABLE IF NOT EXISTS "public"."assignments" (
    "id" integer NOT NULL,
    "segment_id" "uuid" NOT NULL,
    "agent_id" "uuid" NOT NULL,
    "status" "public"."assignment_status" DEFAULT 'ASSIGNED'::"public"."assignment_status" NOT NULL,
    "assigned_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "completed_at" timestamp without time zone,
    CONSTRAINT "completed_at_check" CHECK (((("status" = 'DONE'::"public"."assignment_status") AND ("completed_at" IS NOT NULL)) OR (("status" <> 'DONE'::"public"."assignment_status") AND ("completed_at" IS NULL))))
);


ALTER TABLE "public"."assignments" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."assignments_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."assignments_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."assignments_id_seq" OWNED BY "public"."assignments"."id";



CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" integer NOT NULL,
    "agent_id" "uuid",
    "reservation_id" "uuid" NOT NULL,
    "type" "public"."notification_type" NOT NULL,
    "status" "public"."notification_status" DEFAULT 'PENDING'::"public"."notification_status" NOT NULL,
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "responded_at" timestamp without time zone,
    "segment_id" "uuid" NOT NULL,
    CONSTRAINT "responded_at_check" CHECK (((("status" <> 'PENDING'::"public"."notification_status") AND ("responded_at" IS NOT NULL)) OR (("status" = 'PENDING'::"public"."notification_status") AND ("responded_at" IS NULL))))
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."notifications_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."notifications_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."notifications_id_seq" OWNED BY "public"."notifications"."id";



CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "user_id" "uuid" NOT NULL,
    "email" "text",
    "full_name" "text",
    "role" "public"."app_role" DEFAULT 'traveler'::"public"."app_role" NOT NULL,
    "pmr_codes" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "preferences" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "type_handicap" "text"[] DEFAULT '{}'::"text"[],
    "besoins_specifiques" "jsonb" DEFAULT '{}'::"jsonb",
    "phone" "text",
    "date_of_birth" "date",
    "emergency_contact" "text",
    "emergency_phone" "text",
    "handicap_autre" "text"
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."reservations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "voyage_id" "uuid" NOT NULL,
    "traveler_profile" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "needs" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."reservations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."supervisors" (
    "user_id" "uuid" NOT NULL,
    "email" "text",
    "full_name" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "phone" "text",
    "date_of_birth" "date"
);


ALTER TABLE "public"."supervisors" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."sync_state" (
    "table_name" "text" NOT NULL,
    "last_synced_at" timestamp with time zone DEFAULT '2026-02-11 00:00:00+00'::timestamp with time zone
);


ALTER TABLE "public"."sync_state" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."voyage_segments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "voyage_id" "uuid" NOT NULL,
    "idx" integer NOT NULL,
    "mode" "public"."segment_mode" NOT NULL,
    "from_label" "text" NOT NULL,
    "to_label" "text" NOT NULL,
    "start_time" timestamp with time zone,
    "end_time" timestamp with time zone,
    "status" "public"."segment_status" DEFAULT 'upcoming'::"public"."segment_status" NOT NULL,
    "details" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."voyage_segments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."voyages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "title" "text" NOT NULL,
    "date" "date" NOT NULL,
    "ref_code" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."voyages" OWNER TO "postgres";


ALTER TABLE ONLY "public"."agent_shifts" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."agent_shifts_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."assignments" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."assignments_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."notifications" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."notifications_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."agent_shifts"
    ADD CONSTRAINT "agent_shifts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."assignments"
    ADD CONSTRAINT "assignments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."reservations"
    ADD CONSTRAINT "reservations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."supervisors"
    ADD CONSTRAINT "supervisors_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."sync_state"
    ADD CONSTRAINT "sync_state_pkey" PRIMARY KEY ("table_name");



ALTER TABLE ONLY "public"."voyage_segments"
    ADD CONSTRAINT "voyage_segments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."voyage_segments"
    ADD CONSTRAINT "voyage_segments_voyage_id_idx_key" UNIQUE ("voyage_id", "idx");



ALTER TABLE ONLY "public"."voyages"
    ADD CONSTRAINT "voyages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."voyages"
    ADD CONSTRAINT "voyages_ref_code_key" UNIQUE ("ref_code");



CREATE INDEX "idx_agent_shifts_agent_id" ON "public"."agent_shifts" USING "btree" ("agent_id");



CREATE INDEX "idx_agent_shifts_start_end" ON "public"."agent_shifts" USING "btree" ("start_at", "end_at");



CREATE INDEX "idx_assignments_active" ON "public"."assignments" USING "btree" ("status") WHERE ("status" = ANY (ARRAY['ASSIGNED'::"public"."assignment_status", 'IN_PROGRESS'::"public"."assignment_status"]));



CREATE INDEX "idx_assignments_agent_id" ON "public"."assignments" USING "btree" ("agent_id");



CREATE INDEX "idx_assignments_agent_status" ON "public"."assignments" USING "btree" ("agent_id", "status");



CREATE INDEX "idx_assignments_assigned_at" ON "public"."assignments" USING "btree" ("assigned_at");



CREATE INDEX "idx_assignments_reservation_id" ON "public"."assignments" USING "btree" ("segment_id");



CREATE INDEX "idx_assignments_reservation_status" ON "public"."assignments" USING "btree" ("segment_id", "status");



CREATE INDEX "idx_assignments_status" ON "public"."assignments" USING "btree" ("status");



CREATE INDEX "idx_notifications_agent_id" ON "public"."notifications" USING "btree" ("agent_id");



CREATE INDEX "idx_notifications_agent_status" ON "public"."notifications" USING "btree" ("agent_id", "status");



CREATE INDEX "idx_notifications_created_at" ON "public"."notifications" USING "btree" ("created_at");



CREATE INDEX "idx_notifications_reservation_id" ON "public"."notifications" USING "btree" ("reservation_id");



CREATE INDEX "idx_notifications_reservation_type" ON "public"."notifications" USING "btree" ("reservation_id", "type");



CREATE INDEX "idx_notifications_status" ON "public"."notifications" USING "btree" ("status");



CREATE OR REPLACE TRIGGER "profiles_touch" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."touch_updated_at"();



ALTER TABLE ONLY "public"."agent_shifts"
    ADD CONSTRAINT "agent_shifts_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."profiles"("user_id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."assignments"
    ADD CONSTRAINT "assignments_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."profiles"("user_id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."assignments"
    ADD CONSTRAINT "assignments_segment_id_fkey" FOREIGN KEY ("segment_id") REFERENCES "public"."voyage_segments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."profiles"("user_id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_reservation_id_fkey" FOREIGN KEY ("reservation_id") REFERENCES "public"."reservations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_segment_id_fkey" FOREIGN KEY ("segment_id") REFERENCES "public"."voyage_segments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reservations"
    ADD CONSTRAINT "reservations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("user_id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reservations"
    ADD CONSTRAINT "reservations_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "public"."voyages"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."supervisors"
    ADD CONSTRAINT "supervisors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."voyage_segments"
    ADD CONSTRAINT "voyage_segments_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "public"."voyages"("id") ON DELETE CASCADE;



ALTER TABLE "public"."supervisors" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT ALL ON FUNCTION "public"."touch_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."touch_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."touch_updated_at"() TO "service_role";



GRANT ALL ON TABLE "public"."agent_shifts" TO "anon";
GRANT ALL ON TABLE "public"."agent_shifts" TO "authenticated";
GRANT ALL ON TABLE "public"."agent_shifts" TO "service_role";



GRANT ALL ON SEQUENCE "public"."agent_shifts_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."agent_shifts_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."agent_shifts_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."assignments" TO "anon";
GRANT ALL ON TABLE "public"."assignments" TO "authenticated";
GRANT ALL ON TABLE "public"."assignments" TO "service_role";



GRANT ALL ON SEQUENCE "public"."assignments_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."assignments_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."assignments_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON SEQUENCE "public"."notifications_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."notifications_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."notifications_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."reservations" TO "anon";
GRANT ALL ON TABLE "public"."reservations" TO "authenticated";
GRANT ALL ON TABLE "public"."reservations" TO "service_role";



GRANT ALL ON TABLE "public"."supervisors" TO "anon";
GRANT ALL ON TABLE "public"."supervisors" TO "authenticated";
GRANT ALL ON TABLE "public"."supervisors" TO "service_role";



GRANT ALL ON TABLE "public"."sync_state" TO "anon";
GRANT ALL ON TABLE "public"."sync_state" TO "authenticated";
GRANT ALL ON TABLE "public"."sync_state" TO "service_role";



GRANT ALL ON TABLE "public"."voyage_segments" TO "anon";
GRANT ALL ON TABLE "public"."voyage_segments" TO "authenticated";
GRANT ALL ON TABLE "public"."voyage_segments" TO "service_role";



GRANT ALL ON TABLE "public"."voyages" TO "anon";
GRANT ALL ON TABLE "public"."voyages" TO "authenticated";
GRANT ALL ON TABLE "public"."voyages" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







