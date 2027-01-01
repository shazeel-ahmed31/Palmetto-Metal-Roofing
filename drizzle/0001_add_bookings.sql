CREATE TABLE `bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`phone` varchar(40) NOT NULL,
	`email` varchar(320),
	`city` varchar(120),
	`propertyType` varchar(80),
	`service` varchar(120) NOT NULL,
	`schedule` varchar(80),
	`preferredDate` varchar(40),
	`details` text,
	`status` enum('new','contacted','booked','done') NOT NULL DEFAULT 'new',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`)
);
