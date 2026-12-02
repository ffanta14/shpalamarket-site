CREATE TABLE IF NOT EXISTS `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(32) NOT NULL,
	`kind` enum('order','callback') NOT NULL,
	`name` varchar(120) NOT NULL,
	`phone` varchar(40) NOT NULL,
	`delivery` enum('pickup','delivery'),
	`address` text,
	`comment` text,
	`items` text NOT NULL,
	`total` int NOT NULL DEFAULT 0,
	`notified` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orders_id` PRIMARY KEY(`id`)
);
