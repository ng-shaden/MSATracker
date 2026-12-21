ALTER TABLE "public"."user_media"
  ADD COLUMN "current_special" integer;

ALTER TABLE "public"."user_media"
  ADD CONSTRAINT "user_media_current_special_check" CHECK ((current_special >= 0));