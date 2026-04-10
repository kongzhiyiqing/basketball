/*
 Navicat Premium Dump SQL

 Source Server         : zheng
 Source Server Type    : MySQL
 Source Server Version : 80044 (8.0.44)
 Source Host           : localhost:3306
 Source Schema         : basketball

 Target Server Type    : MySQL
 Target Server Version : 80044 (8.0.44)
 File Encoding         : 65001

 Date: 31/03/2026 04:34:55
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `user_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'User ID',
  `username` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Username',
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Encrypted password (recommend bcrypt)',
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Email',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Phone number (optional)',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Address',
  `date_of_birth` date NULL DEFAULT NULL COMMENT 'Date of birth',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Registration date',
  `role_id` int UNSIGNED NOT NULL COMMENT 'Related role ID',
  `postal_code` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Postal code',
  PRIMARY KEY (`user_id`) USING BTREE,
  UNIQUE INDEX `username`(`username` ASC) USING BTREE,
  UNIQUE INDEX `email`(`email` ASC) USING BTREE,
  INDEX `idx_users_role_id`(`role_id` ASC) USING BTREE,
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2037303252918620163 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for training_session
-- ----------------------------
DROP TABLE IF EXISTS `training_session`;
CREATE TABLE `training_session`  (
  `training_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'Training ID',
  `coach_id` bigint UNSIGNED NOT NULL COMMENT 'Coach ID (related to coaches table)',
  `location` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Training location',
  `training_date` date NOT NULL COMMENT 'Training date',
  `start_time` time NOT NULL COMMENT 'Start time',
  `end_time` time NULL DEFAULT NULL COMMENT 'End time',
  `skills_covered` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Skills covered (e.g. passing, tackling)',
  `activities` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Activities (e.g. group competition, physical training)',
  `weather_condition` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Weather condition',
  `is_cancelled` tinyint NULL DEFAULT 0 COMMENT 'Is cancelled (0-no, 1-yes)',
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Training summary notes',
  PRIMARY KEY (`training_id`) USING BTREE,
  INDEX `idx_coach_id`(`coach_id` ASC) USING BTREE,
  CONSTRAINT `training_session_ibfk_1` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '训练主表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for training_injury
-- ----------------------------
DROP TABLE IF EXISTS `training_injury`;
CREATE TABLE `training_injury`  (
  `injury_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'Injury Record ID',
  `training_id` bigint NOT NULL COMMENT 'Related Training ID',
  `player_id` bigint UNSIGNED NOT NULL COMMENT 'Player ID (related to players table)',
  `injury_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Injury description (e.g. sprained right knee)',
  `severity` enum('MILD','MODERATE','SEVERE') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Severity level',
  `first_aid_provided` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'First aid provided',
  `referred_to_doctor` tinyint NULL DEFAULT 0 COMMENT 'Referred to doctor (0-no, 1-yes)',
  `follow_up_notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Follow-up notes',
  PRIMARY KEY (`injury_id`) USING BTREE,
  INDEX `idx_training_id`(`training_id` ASC) USING BTREE,
  INDEX `idx_player_id`(`player_id` ASC) USING BTREE,
  CONSTRAINT `training_injury_ibfk_1` FOREIGN KEY (`training_id`) REFERENCES `training_session` (`training_id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `training_injury_ibfk_2` FOREIGN KEY (`player_id`) REFERENCES `players` (`player_id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '训练受伤记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for training_attendance
-- ----------------------------
DROP TABLE IF EXISTS `training_attendance`;
CREATE TABLE `training_attendance`  (
  `attendance_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'Attendance record ID',
  `training_id` bigint NOT NULL COMMENT 'Related training ID',
  `player_id` bigint UNSIGNED NOT NULL COMMENT 'Player ID',
  `attendance_status` enum('PRESENT','ABSENT','LATE','PLANNED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'PLANNED' COMMENT 'Attendance status',
  `performance_rating` tinyint NULL DEFAULT NULL COMMENT 'Performance rating',
  PRIMARY KEY (`attendance_id`) USING BTREE,
  UNIQUE INDEX `idx_training_player`(`training_id` ASC, `player_id` ASC) USING BTREE,
  INDEX `idx_training_id`(`training_id` ASC) USING BTREE,
  INDEX `idx_player_id`(`player_id` ASC) USING BTREE,
  CONSTRAINT `training_attendance_ibfk_1` FOREIGN KEY (`training_id`) REFERENCES `training_session` (`training_id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `training_attendance_ibfk_2` FOREIGN KEY (`player_id`) REFERENCES `players` (`player_id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `training_attendance_chk_1` CHECK (`performance_rating` between 1 and 5)
) ENGINE = InnoDB AUTO_INCREMENT = 2035036543717470211 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '训练参与记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for matches
-- ----------------------------
DROP TABLE IF EXISTS `matches`;
CREATE TABLE `matches`  (
  `match_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'Match ID',
  `team_id` int UNSIGNED NOT NULL COMMENT 'Team ID',
  `opponent_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Opponent name',
  `location` enum('HOME','AWAY') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Home/Away',
  `game_date` date NOT NULL COMMENT 'Game date',
  `kickoff_time` time NOT NULL COMMENT 'Kickoff time',
  `result` enum('WIN','LOSE','DRAW','NOT_STARTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Match result',
  `total_score` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Total score (e.g. 24-18)',
  `match_notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Match notes',
  `first_half_score` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'First half score (e.g. 14-10)',
  `first_half_details` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'First half details (try, penalty, etc.)',
  `second_half_score` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Second half score (e.g. 10-8)',
  `second_half_details` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Second half details',
  `deleted` tinyint(1) NOT NULL DEFAULT 0 COMMENT 'Logical delete flag: 0-not deleted, 1-deleted',
  PRIMARY KEY (`match_id`) USING BTREE,
  INDEX `idx_team_date`(`team_id` ASC, `game_date` ASC) USING BTREE,
  INDEX `idx_opponent`(`opponent_name` ASC) USING BTREE,
  INDEX `idx_result`(`result` ASC) USING BTREE,
  CONSTRAINT `matches_ibfk_1` FOREIGN KEY (`team_id`) REFERENCES `teams` (`team_id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '集成版比赛记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for skill_item
-- ----------------------------
DROP TABLE IF EXISTS `skill_item`;
CREATE TABLE `skill_item`  (
  `item_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Skill Item ID',
  `category_id` bigint UNSIGNED NOT NULL COMMENT 'Related top category ID',
  `item_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Skill item name (e.g.: short pass)',
  PRIMARY KEY (`item_id`) USING BTREE,
  UNIQUE INDEX `idx_item_name`(`item_name` ASC) USING BTREE,
  INDEX `idx_category_id`(`category_id` ASC) USING BTREE,
  CONSTRAINT `skill_item_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `skill_category` (`category_id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 12 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Skill Item Table' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of skill_item
-- ----------------------------
INSERT INTO `skill_item` VALUES (1, 1, 'dribble');
INSERT INTO `skill_item` VALUES (2, 1, 'crossover');
INSERT INTO `skill_item` VALUES (3, 1, 'behind_back');
INSERT INTO `skill_item` VALUES (4, 2, 'jump_shot');
INSERT INTO `skill_item` VALUES (5, 2, 'layup');
INSERT INTO `skill_item` VALUES (6, 2, 'three_pointer');
INSERT INTO `skill_item` VALUES (7, 2, 'free_throw');
INSERT INTO `skill_item` VALUES (8, 3, 'steal');
INSERT INTO `skill_item` VALUES (9, 3, 'block');
INSERT INTO `skill_item` VALUES (10, 3, 'rebound');
INSERT INTO `skill_item` VALUES (11, 3, 'defensive_position');

-- ----------------------------
-- Table structure for skill_category
-- ----------------------------
DROP TABLE IF EXISTS `skill_category`;
CREATE TABLE `skill_category`  (
  `category_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Category ID',
  `category_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Category name (e.g.: pass, tackle, kick)',
  PRIMARY KEY (`category_id`) USING BTREE,
  UNIQUE INDEX `idx_category_name`(`category_name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Skill Category Table' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of skill_category
-- ----------------------------
INSERT INTO `skill_category` VALUES (1, 'ball_control');
INSERT INTO `skill_category` VALUES (3, 'defense');
INSERT INTO `skill_category` VALUES (2, 'shooting');

-- ----------------------------
-- Table structure for youth_players
-- ----------------------------
DROP TABLE IF EXISTS `youth_players`;
CREATE TABLE `youth_players`  (
  `player_id` bigint UNSIGNED NOT NULL COMMENT 'Player ID (related to players table)',
  `first_guardian_relationship` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'First guardian relationship',
  `first_guardian_address` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'First guardian address',
  `second_guardian_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Second guardian name',
  `second_guardian_relationship` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Second guardian relationship',
  `second_guardian_address` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Second guardian address',
  `second_guardian_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Second guardian phone',
  `guardian_consent_date` date NULL DEFAULT NULL COMMENT 'Guardian consent form signing date',
  `consent_form_path` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Consent form storage path',
  PRIMARY KEY (`player_id`) USING BTREE,
  CONSTRAINT `youth_players_ibfk_1` FOREIGN KEY (`player_id`) REFERENCES `players` (`player_id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for teams
-- ----------------------------
DROP TABLE IF EXISTS `teams`;
CREATE TABLE `teams`  (
  `team_id` int UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Team ID',
  `team_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Team name',
  `founded_year` year NOT NULL COMMENT 'Founded year',
  `team_introduction` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Team introduction',
  PRIMARY KEY (`team_id`) USING BTREE,
  UNIQUE INDEX `team_name`(`team_name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of teams
-- ----------------------------
INSERT INTO `teams` VALUES (1, 'zekun', 2026, 'This is a powerful team.');
INSERT INTO `teams` VALUES (2, 'g2', 2025, 'academism');
INSERT INTO `teams` VALUES (3, 'yiqing', 2024, 'good team');

-- ----------------------------
-- Table structure for roles
-- ----------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles`  (
  `role_id` int UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Role ID',
  `role_name` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Role name (e.g. Coach/Parent, Player Member etc.)',
  PRIMARY KEY (`role_id`) USING BTREE,
  UNIQUE INDEX `role_name`(`role_name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for players
-- ----------------------------
DROP TABLE IF EXISTS `players`;
CREATE TABLE `players`  (
  `player_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Player ID',
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'Related user ID (one-to-one)',
  `team_id` int UNSIGNED NOT NULL COMMENT 'Team ID',
  `player_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Player name',
  `player_image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Player image',
  `position` enum('POINT_GUARD','SHOOTING_GUARD','SMALL_FORWARD','POWER_FORWARD','CENTER') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '场上位置',
  `medical_history` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Medical records (e.g. allergies, surgical history)',
  `doctor_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Attending physician name',
  `doctor_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Attending physician phone',
  `doctor_address` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Attending physician address',
  `player_registration_date` date NOT NULL COMMENT '注册时间',
  `immediate_relative` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Immediate relative',
  `immediate_relative_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Immediate relative phone',
  `is_youth_player` tinyint(1) NOT NULL DEFAULT 0 COMMENT 'Whether it is a youth player (0-no/1-yes)',
  `player_number` int NULL DEFAULT NULL,
  PRIMARY KEY (`player_id`) USING BTREE,
  UNIQUE INDEX `user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_players_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_players_position`(`position` ASC) USING BTREE,
  INDEX `idx_players_youth`(`is_youth_player` ASC) USING BTREE,
  INDEX `idx_players_team`(`team_id` ASC) USING BTREE,
  CONSTRAINT `players_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `players_ibfk_2` FOREIGN KEY (`team_id`) REFERENCES `teams` (`team_id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 31 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for player_skill
-- ----------------------------
DROP TABLE IF EXISTS `player_skill`;
CREATE TABLE `player_skill`  (
  `change_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Skill Change Record ID',
  `player_id` bigint UNSIGNED NOT NULL COMMENT 'Player ID',
  `item_id` bigint UNSIGNED NOT NULL COMMENT 'Skill Item ID',
  `level` tinyint NULL DEFAULT NULL COMMENT 'Skill Level Rating',
  `comments` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Coach Comments',
  `assessed_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Assessment Time',
  PRIMARY KEY (`change_id`) USING BTREE,
  UNIQUE INDEX `uniq_player_item`(`player_id` ASC, `item_id` ASC, `assessed_time` ASC) USING BTREE,
  INDEX `idx_player_id`(`player_id` ASC) USING BTREE,
  INDEX `idx_item_id`(`item_id` ASC) USING BTREE,
  INDEX `idx_assessed_time`(`assessed_time` ASC) USING BTREE,
  CONSTRAINT `player_skill_ibfk_1` FOREIGN KEY (`player_id`) REFERENCES `players` (`player_id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `player_skill_ibfk_2` FOREIGN KEY (`item_id`) REFERENCES `skill_item` (`item_id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `player_skill_chk_1` CHECK (`level` between 1 and 5)
) ENGINE = InnoDB AUTO_INCREMENT = 12 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for notifications
-- ----------------------------
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications`  (
  `notification_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Notification ID',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Notification Title',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Notification Content',
  `type` enum('system','activity','alert') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'system' COMMENT 'Notification Type',
  `sent_at` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Send Time',
  PRIMARY KEY (`notification_id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for coaches
-- ----------------------------
DROP TABLE IF EXISTS `coaches`;
CREATE TABLE `coaches`  (
  `coach_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Coach ID',
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'Related user ID (one-to-one)',
  `coach_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Coach name',
  `coach_image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Coach image',
  `position` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Position',
  `hire_date` date NOT NULL COMMENT 'Hire date',
  `team_id` int UNSIGNED NULL DEFAULT NULL COMMENT 'Related team ID',
  PRIMARY KEY (`coach_id`) USING BTREE,
  UNIQUE INDEX `user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_coaches_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_coaches_team_id`(`team_id` ASC) USING BTREE,
  CONSTRAINT `coaches_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `coaches_ibfk_2` FOREIGN KEY (`team_id`) REFERENCES `teams` (`team_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

SET FOREIGN_KEY_CHECKS = 1;
