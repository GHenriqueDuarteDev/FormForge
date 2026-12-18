CREATE TABLE `landing_pages` (
	`id` varchar(128) NOT NULL,
	`user_id` varchar(128) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`theme_config` json NOT NULL DEFAULT ('{}'),
	`status` enum('DRAFT','PUBLISHED','UNPUBLISHED') NOT NULL DEFAULT 'DRAFT',
	`active_snapshot_id` varchar(128),
	`total_views` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `landing_pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `landing_pages_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `offers` (
	`id` varchar(128) NOT NULL,
	`landing_page_id` varchar(128) NOT NULL,
	`title` varchar(255) NOT NULL,
	`summary` text,
	`location_or_format` varchar(255),
	`max_slots` int,
	`form_fields_schema` json NOT NULL DEFAULT ('[]'),
	`display_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `offers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `snapshots` (
	`id` varchar(128) NOT NULL,
	`landing_page_id` varchar(128) NOT NULL,
	`version_number` int NOT NULL,
	`frozen_payload` json NOT NULL,
	`published_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `snapshots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `submissions` (
	`id` varchar(128) NOT NULL,
	`landing_page_id` varchar(128) NOT NULL,
	`snapshot_id` varchar(128) NOT NULL,
	`offer_id` varchar(128) NOT NULL,
	`answers_data` json NOT NULL,
	`ip_hash` varchar(255) NOT NULL,
	`user_agent` varchar(255),
	`submitted_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `landing_pages` ADD CONSTRAINT `landing_pages_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `offers` ADD CONSTRAINT `offers_landing_page_id_landing_pages_id_fk` FOREIGN KEY (`landing_page_id`) REFERENCES `landing_pages`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `snapshots` ADD CONSTRAINT `snapshots_landing_page_id_landing_pages_id_fk` FOREIGN KEY (`landing_page_id`) REFERENCES `landing_pages`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `submissions` ADD CONSTRAINT `submissions_landing_page_id_landing_pages_id_fk` FOREIGN KEY (`landing_page_id`) REFERENCES `landing_pages`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `submissions` ADD CONSTRAINT `submissions_snapshot_id_snapshots_id_fk` FOREIGN KEY (`snapshot_id`) REFERENCES `snapshots`(`id`) ON DELETE restrict ON UPDATE no action;