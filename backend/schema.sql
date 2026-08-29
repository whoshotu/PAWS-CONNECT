-- MySQL Schema for 1PAWS CONNECT

-- Drop tables if they exist (useful for resetting)
DROP TABLE IF EXISTS `likes`;
DROP TABLE IF EXISTS `comments`;
DROP TABLE IF EXISTS `posts`;
DROP TABLE IF EXISTS `health_records`;
DROP TABLE IF EXISTS `pets`;
DROP TABLE IF EXISTS `follows`;
DROP TABLE IF EXISTS `service_reviews`;
DROP TABLE IF EXISTS `pet_services`;
DROP TABLE IF EXISTS `subscriptions`;
DROP TABLE IF EXISTS `api_rate_limits`;
DROP TABLE IF EXISTS `users`;

-- Users Table (Combines Supabase Auth and Profiles)
CREATE TABLE `users` (
  `id` VARCHAR(36) PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `username` VARCHAR(255) UNIQUE,
  `display_name` VARCHAR(255),
  `avatar_url` TEXT,
  `bio` TEXT,
  `location` VARCHAR(255),
  `privacy_settings` JSON,
  `mfa_enabled` BOOLEAN DEFAULT FALSE,
  `email_verified` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Pets Table
CREATE TABLE `pets` (
  `id` VARCHAR(36) PRIMARY KEY,
  `owner_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `species` VARCHAR(100) NOT NULL,
  `breed` VARCHAR(100),
  `birth_date` DATE,
  `photo_url` TEXT,
  `microchip_id` VARCHAR(100),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Health Records
CREATE TABLE `health_records` (
  `id` VARCHAR(36) PRIMARY KEY,
  `pet_id` VARCHAR(36) NOT NULL,
  `record_type` VARCHAR(100) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `record_date` DATE NOT NULL,
  `veterinarian` VARCHAR(255),
  `attachments` JSON,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE
);

-- Posts
CREATE TABLE `posts` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `content` TEXT NOT NULL,
  `media_urls` JSON,
  `visibility` VARCHAR(50) DEFAULT 'public',
  `pet_ids` JSON,
  `likes_count` INT DEFAULT 0,
  `comments_count` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Comments
CREATE TABLE `comments` (
  `id` VARCHAR(36) PRIMARY KEY,
  `post_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Likes
CREATE TABLE `likes` (
  `id` VARCHAR(36) PRIMARY KEY,
  `post_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_like` (`post_id`, `user_id`),
  FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Follows
CREATE TABLE `follows` (
  `id` VARCHAR(36) PRIMARY KEY,
  `follower_id` VARCHAR(36) NOT NULL,
  `following_id` VARCHAR(36) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_follow` (`follower_id`, `following_id`),
  FOREIGN KEY (`follower_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`following_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Pet Services
CREATE TABLE `pet_services` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `service_type` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `address` TEXT NOT NULL,
  `latitude` DECIMAL(10, 8),
  `longitude` DECIMAL(11, 8),
  `phone` VARCHAR(50),
  `email` VARCHAR(255),
  `website` VARCHAR(255),
  `hours` JSON,
  `verified` BOOLEAN DEFAULT FALSE,
  `verified_at` TIMESTAMP NULL DEFAULT NULL,
  `verified_by` VARCHAR(36),
  `rating_avg` DECIMAL(3, 2) DEFAULT 0.00,
  `rating_count` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Service Reviews
CREATE TABLE `service_reviews` (
  `id` VARCHAR(36) PRIMARY KEY,
  `service_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `rating` INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  `review` TEXT,
  `moderation_status` VARCHAR(50) DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`service_id`) REFERENCES `pet_services`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- User Consents
CREATE TABLE `user_consents` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `consent_type` VARCHAR(100) NOT NULL,
  `granted` BOOLEAN NOT NULL,
  `ip_address` VARCHAR(45),
  `granted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
