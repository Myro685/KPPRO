-- České řazení textů (Č za C, Š za S, „ch“ za „h“). Bez něj se „Šťastný“ řadí až za „Zelený“.
-- Kolace pochází z ICU, kterou oficiální image PostgreSQL obsahuje.
ALTER TABLE "products" ALTER COLUMN "name" TYPE varchar(200) COLLATE "cs-CZ-x-icu";--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "name" TYPE varchar(100) COLLATE "cs-CZ-x-icu";--> statement-breakpoint
ALTER TABLE "customers" ALTER COLUMN "first_name" TYPE varchar(100) COLLATE "cs-CZ-x-icu";--> statement-breakpoint
ALTER TABLE "customers" ALTER COLUMN "last_name" TYPE varchar(100) COLLATE "cs-CZ-x-icu";--> statement-breakpoint
ALTER TABLE "warehouses" ALTER COLUMN "name" TYPE varchar(100) COLLATE "cs-CZ-x-icu";
