CREATE TABLE `laboratories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`accessToken` varchar(64) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `laboratories_id` PRIMARY KEY(`id`),
	CONSTRAINT `laboratories_name_unique` UNIQUE(`name`),
	CONSTRAINT `laboratories_accessToken_unique` UNIQUE(`accessToken`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`laboratoryId` int NOT NULL,
	`testType` enum('TB','Brucellosis','HA') NOT NULL,
	`fileKey` varchar(255) NOT NULL,
	`fileUrl` varchar(512) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`uploadedBy` int NOT NULL,
	`uploadedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `testResults` (
	`id` int AUTO_INCREMENT NOT NULL,
	`laboratoryId` int NOT NULL,
	`testType` enum('TB','Brucellosis','HA') NOT NULL,
	`sampleId` varchar(64) NOT NULL,
	`labResult` varchar(255),
	`expectedValue` varchar(255),
	`acceptableRange` varchar(64),
	`marksAwarded` int NOT NULL DEFAULT 0,
	`marksPossible` int NOT NULL DEFAULT 1,
	`interpretation` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `testResults_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `reports` ADD CONSTRAINT `reports_laboratoryId_laboratories_id_fk` FOREIGN KEY (`laboratoryId`) REFERENCES `laboratories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reports` ADD CONSTRAINT `reports_uploadedBy_users_id_fk` FOREIGN KEY (`uploadedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `testResults` ADD CONSTRAINT `testResults_laboratoryId_laboratories_id_fk` FOREIGN KEY (`laboratoryId`) REFERENCES `laboratories`(`id`) ON DELETE no action ON UPDATE no action;