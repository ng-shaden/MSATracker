SET local check_function_bodies = off;

ALTER TABLE "public"."user_media"
  ADD COLUMN "current_season" smallint;

ALTER TABLE "public"."user_media"
  ADD COLUMN "current_episode" integer;

ALTER TABLE "public"."user_media"
  ADD CONSTRAINT "user_media_current_episode_check" CHECK ((current_episode >= 0));

ALTER TABLE "public"."user_media"
  ADD CONSTRAINT "user_media_current_season_check" CHECK ((current_season >= 0));