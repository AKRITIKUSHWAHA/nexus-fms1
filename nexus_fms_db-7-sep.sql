SET FOREIGN_KEY_CHECKS = 0;
-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: hayabusa.proxy.rlwy.net:37923
-- Generation Time: Sep 07, 2026 at 08:41 AM
-- Server version: 9.4.0
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `railway`
--

-- --------------------------------------------------------

--
-- Table structure for table `appointment_history`
--

DROP TABLE IF EXISTS `appointment_history`;
CREATE TABLE `appointment_history` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `action_type` varchar(50) NOT NULL,
  `previous_date` date DEFAULT NULL,
  `previous_time` varchar(50) DEFAULT NULL,
  `new_date` date DEFAULT NULL,
  `new_time` varchar(50) DEFAULT NULL,
  `cancellation_type` varchar(50) DEFAULT NULL,
  `reason` text,
  `performed_by` bigint DEFAULT NULL,
  `performed_by_role` varchar(50) DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `booking_requests`
--

DROP TABLE IF EXISTS `booking_requests`;
CREATE TABLE `booking_requests` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `secure_token` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `assignment_preference_staff_id` bigint DEFAULT NULL,
  `earliest_date` date DEFAULT NULL,
  `internal_notes` text COLLATE utf8mb4_unicode_ci,
  `status` enum('WAITING_FOR_BOOKING','BOOKED','EXPIRED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'WAITING_FOR_BOOKING',
  `expires_at` datetime NOT NULL,
  `booked_date` date DEFAULT NULL,
  `booked_time_slot` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `booked_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `last_reminder_at` datetime DEFAULT NULL,
  `reminder_count` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `booking_requests`
--

INSERT INTO `booking_requests` (`id`, `work_order_id`, `secure_token`, `assignment_preference_staff_id`, `earliest_date`, `internal_notes`, `status`, `expires_at`, `booked_date`, `booked_time_slot`, `booked_at`, `created_at`, `updated_at`, `last_reminder_at`, `reminder_count`) VALUES
(104, 213, 'tok_a3ab59e57bf319f765561b4ce6b19c0b', NULL, '2026-08-22', NULL, 'BOOKED', '2026-08-29 07:15:14', '2026-08-21', '09:00 - 12:00', '2026-08-22 07:20:37', '2026-08-22 07:15:14', '2026-08-22 07:20:37', NULL, 0),
(105, 212, 'tok_875948a3330946e4d0592af643afa2c2', NULL, '2026-08-22', NULL, 'WAITING_FOR_BOOKING', '2026-09-05 10:42:22', NULL, NULL, NULL, '2026-08-22 07:15:39', '2026-08-31 08:08:26', '2026-08-31 08:08:26', 3),
(107, 214, 'tok_67aa8b17359f7b14a70b2b3a0150361c', NULL, '2026-08-27', NULL, 'WAITING_FOR_BOOKING', '2026-09-03 10:04:22', NULL, NULL, NULL, '2026-08-27 10:04:22', '2026-09-05 10:08:28', '2026-09-05 10:08:28', 3);

-- --------------------------------------------------------

--
-- Table structure for table `cancellation_history`
--

DROP TABLE IF EXISTS `cancellation_history`;
CREATE TABLE `cancellation_history` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `cancelled_by_user_id` bigint NOT NULL,
  `cancellation_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `proof_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cancelled_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cancellation_media_uploads`
--

DROP TABLE IF EXISTS `cancellation_media_uploads`;
CREATE TABLE `cancellation_media_uploads` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `appointment_history_id` bigint DEFAULT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `mime_type` varchar(100) DEFAULT NULL,
  `file_size_bytes` bigint DEFAULT NULL,
  `uploaded_by` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customer_media_uploads`
--

DROP TABLE IF EXISTS `customer_media_uploads`;
CREATE TABLE `customer_media_uploads` (
  `id` bigint NOT NULL,
  `quote_request_id` bigint DEFAULT NULL,
  `work_order_id` bigint NOT NULL,
  `media_type` enum('PHOTO','VIDEO') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHOTO',
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size_bytes` bigint DEFAULT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customer_media_uploads`
--

INSERT INTO `customer_media_uploads` (`id`, `quote_request_id`, `work_order_id`, `media_type`, `file_name`, `file_path`, `file_size_bytes`, `mime_type`, `created_at`) VALUES
(29, 91, 213, 'PHOTO', '1000596713.jpg', '/uploads/file-1787382913860-900967210.jpg', 610028, NULL, '2026-08-22 07:15:14'),
(30, 90, 212, 'PHOTO', 'tenantworkign.jpg', '/uploads/file-1787382939832-742221345.jpg', 26514, NULL, '2026-08-22 07:15:39'),
(31, 92, 214, 'PHOTO', 'tech.jpg', '/uploads/file-1787825061265-755265530.jpg', 10332, NULL, '2026-08-27 10:04:21');

-- --------------------------------------------------------

--
-- Table structure for table `inventory_items`
--

DROP TABLE IF EXISTS `inventory_items`;
CREATE TABLE `inventory_items` (
  `id` bigint NOT NULL,
  `item_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `current_quantity` int NOT NULL DEFAULT '0',
  `min_threshold` int NOT NULL DEFAULT '0',
  `unit` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pcs',
  `supplier` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventory_items`
--

INSERT INTO `inventory_items` (`id`, `item_name`, `sku`, `description`, `category`, `current_quantity`, `min_threshold`, `unit`, `supplier`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Test Pipe', NULL, NULL, NULL, 25, 10, 'pcs', NULL, 'INACTIVE', '2026-08-14 10:07:27', '2026-08-19 11:25:17'),
(2, 'wire', 'wire 10 kg', 'kldfjasljf', 'electrcity', 18, 10, 'pcs', 'demosta', 'INACTIVE', '2026-08-18 06:51:44', '2026-08-21 07:55:27'),
(5, '18 mm pipe', NULL, NULL, 'Plumbing', 40, 10, 'pcs', NULL, 'INACTIVE', '2026-08-20 10:26:31', '2026-08-21 07:55:33'),
(6, 'Nul', NULL, NULL, 'Plumbing', 10, 5, 'pcs', NULL, 'INACTIVE', '2026-08-20 11:50:27', '2026-08-21 06:12:55'),
(7, 'Dpipes', NULL, NULL, 'Plumbing', 20, 15, 'pcs', NULL, 'INACTIVE', '2026-08-21 06:14:18', '2026-08-21 07:55:30'),
(8, 'Gate lock', NULL, NULL, 'Gate', 9, 5, 'pcs', NULL, 'INACTIVE', '2026-08-21 09:01:51', '2026-08-22 07:25:58'),
(9, 'Copper Pipe 15mm', 'PLB-CP15-001', 'Copper pipe used for residential plumbing repairs', 'Plumbing', 120, 20, 'Meters', 'BuildPro Supplies Ltd', 'ACTIVE', '2026-08-22 07:25:52', '2026-08-22 07:25:52'),
(10, 'Boiler Thermostat', 'HVAC-TH-100', 'Digital replacement thermostat for boiler systems.', 'Heating Equipment', 33, 10, 'Pieces', 'Heating Solutions UK', 'ACTIVE', '2026-08-22 07:26:56', '2026-09-05 11:24:37'),
(11, 'LED Ceiling Light', 'ELE-LIGHT-220', 'Energy efficient LED ceiling light replacement unit.', 'Electrical', 74, 15, 'Pieces', 'Electrical World Ltd', 'ACTIVE', '2026-08-22 07:27:45', '2026-08-22 07:29:35');

-- --------------------------------------------------------

--
-- Table structure for table `inventory_transactions`
--

DROP TABLE IF EXISTS `inventory_transactions`;
CREATE TABLE `inventory_transactions` (
  `id` bigint NOT NULL,
  `inventory_item_id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  `transaction_type` enum('RESTOCK','MANUAL_ADJUST','CONSUMED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity_change` int NOT NULL,
  `previous_quantity` int NOT NULL,
  `new_quantity` int NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventory_transactions`
--

INSERT INTO `inventory_transactions` (`id`, `inventory_item_id`, `user_id`, `transaction_type`, `quantity_change`, `previous_quantity`, `new_quantity`, `notes`, `created_at`) VALUES
(1, 1, 1, 'RESTOCK', 20, 5, 25, 'Restocked via dashboard', '2026-08-14 10:07:32'),
(18, 11, 84, 'CONSUMED', -1, 75, 74, 'Job #213 completion — LED Ceiling Light', '2026-08-22 07:29:35'),
(19, 10, 84, 'CONSUMED', -1, 35, 34, 'Job #213 completion — Boiler Thermostat', '2026-08-22 07:29:35'),
(20, 10, 84, 'CONSUMED', -1, 34, 33, 'Job #212 completion — Boiler Thermostat', '2026-09-05 11:24:38');

-- --------------------------------------------------------

--
-- Table structure for table `job_material_costs`
--

DROP TABLE IF EXISTS `job_material_costs`;
CREATE TABLE `job_material_costs` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `technician_id` bigint NOT NULL,
  `material_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` decimal(10,2) NOT NULL,
  `unit_cost` decimal(10,2) NOT NULL,
  `total_cost` decimal(10,2) NOT NULL,
  `receipt_path` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `inventory_item_id` bigint DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `job_material_costs`
--

INSERT INTO `job_material_costs` (`id`, `work_order_id`, `technician_id`, `material_name`, `quantity`, `unit_cost`, `total_cost`, `receipt_path`, `created_at`, `updated_at`, `inventory_item_id`) VALUES
(21, 213, 78, 'LED Ceiling Light', 1.00, 100.00, 100.00, NULL, '2026-08-22 07:29:35', '2026-08-22 07:29:35', 11),
(22, 213, 78, 'Boiler Thermostat', 1.00, 200.00, 200.00, NULL, '2026-08-22 07:29:35', '2026-08-22 07:29:35', 10),
(23, 212, 78, 'Boiler Thermostat', 1.00, 0.00, 0.00, NULL, '2026-09-05 11:24:37', '2026-09-05 11:24:37', 10);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  `notification_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `related_entity_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `related_entity_id` bigint DEFAULT NULL,
  `action_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `read_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_entity_id`, `action_url`, `is_read`, `created_at`, `read_at`) VALUES
(1, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Cancellation Job for John Doe at 123 Cancel St', 'work_orders', 105, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 09:50:55', NULL),
(4, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1079 (Test Cancellation Job) has been created in Quotes.', 'work_orders', 105, '/admin/pipeline', 0, '2026-08-15 09:50:55', NULL),
(6, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Cancellation Job for John Doe at 123 Cancel St', 'work_orders', 106, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 09:52:23', NULL),
(9, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2667 (Test Cancellation Job) has been created in Quotes.', 'work_orders', 106, '/admin/pipeline', 0, '2026-08-15 09:52:23', NULL),
(11, 1, 'TECHNICIAN_CANCELLED_JOB', 'Urgent: Tech Cancelled Job', 'Job #106 (Test Cancellation Job) cancelled. Reason: Test tech cancel reason. Rebooking required.', 'work_orders', 106, '/admin/pipeline', 0, '2026-08-15 09:52:24', NULL),
(13, 75, 'TECHNICIAN_CANCELLED_JOB', 'Urgent: Tech Cancelled Job', 'Job #106 (Test Cancellation Job) cancelled. Reason: Test tech cancel reason. Rebooking required.', 'work_orders', 106, '/admin/pipeline', 0, '2026-08-15 09:52:24', NULL),
(14, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Another Job for Jane at abc', 'work_orders', 107, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 09:52:24', NULL),
(16, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5784 (Another Job) has been created in Quotes.', 'work_orders', 107, '/admin/pipeline', 0, '2026-08-15 09:52:24', NULL),
(18, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Near Job for Jane at abc', 'work_orders', 108, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 09:52:25', NULL),
(21, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1439 (Near Job) has been created in Quotes.', 'work_orders', 108, '/admin/pipeline', 0, '2026-08-15 09:52:25', NULL),
(23, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Near Job\" was marked completed by technician.', 'work_orders', 108, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-15 10:31:48', NULL),
(25, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Near Job\" was marked completed by technician.', 'work_orders', 108, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-15 10:31:48', NULL),
(26, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Test Cancellation Job\" was marked completed by technician.', 'work_orders', 106, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-15 10:33:29', NULL),
(28, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Test Cancellation Job\" was marked completed by technician.', 'work_orders', 106, '/admin/pipeline?stage=Completed Jobs', 1, '2026-08-15 10:33:29', '2026-08-18 06:13:24'),
(29, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 110, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:09:37', NULL),
(31, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2725 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 110, '/admin/pipeline', 0, '2026-08-15 11:09:39', NULL),
(33, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 111, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:10:44', NULL),
(35, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8930 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 111, '/admin/pipeline', 0, '2026-08-15 11:10:45', NULL),
(37, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 113, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:13:08', NULL),
(39, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-3265 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 113, '/admin/pipeline', 0, '2026-08-15 11:13:10', NULL),
(41, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 113, '/admin/quote-requests', 0, '2026-08-15 11:13:15', NULL),
(43, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 114, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:13:57', NULL),
(45, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6797 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 114, '/admin/pipeline', 0, '2026-08-15 11:13:58', NULL),
(47, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 114, '/admin/quote-requests', 0, '2026-08-15 11:14:04', NULL),
(49, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 115, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:14:50', NULL),
(51, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5534 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 115, '/admin/pipeline', 0, '2026-08-15 11:14:51', NULL),
(53, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 115, '/admin/quote-requests', 0, '2026-08-15 11:14:57', NULL),
(55, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 116, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:15:34', NULL),
(57, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9219 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 116, '/admin/pipeline', 0, '2026-08-15 11:15:35', NULL),
(59, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 116, '/admin/quote-requests', 0, '2026-08-15 11:15:41', NULL),
(61, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 117, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:18:31', NULL),
(63, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6658 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 117, '/admin/pipeline', 0, '2026-08-15 11:18:32', NULL),
(65, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 117, '/admin/quote-requests', 0, '2026-08-15 11:18:38', NULL),
(67, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 118, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:20:04', NULL),
(69, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-7361 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 118, '/admin/pipeline', 0, '2026-08-15 11:20:05', NULL),
(71, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 118, '/admin/quote-requests', 0, '2026-08-15 11:20:11', NULL),
(73, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 119, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:32:52', NULL),
(75, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8820 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 119, '/admin/pipeline', 0, '2026-08-15 11:32:53', NULL),
(77, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 119, '/admin/quote-requests', 0, '2026-08-15 11:32:59', NULL),
(79, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 120, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 11:34:43', NULL),
(81, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9719 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 120, '/admin/pipeline', 0, '2026-08-15 11:34:45', NULL),
(83, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 120, '/admin/quote-requests', 0, '2026-08-15 11:34:51', NULL),
(85, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #98 moved to \"Jobs\".', 'work_orders', 98, '/admin/pipeline', 0, '2026-08-15 11:55:28', NULL),
(87, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #98 moved to \"Completed Quotes\".', 'work_orders', 98, '/admin/pipeline', 0, '2026-08-15 11:55:34', NULL),
(89, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #118 moved to \"Jobs\".', 'work_orders', 118, '/admin/pipeline', 0, '2026-08-15 11:55:41', NULL),
(91, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 122, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 12:19:03', NULL),
(94, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-4794 (Test Booking Job) has been created in Quotes.', 'work_orders', 122, '/admin/pipeline', 0, '2026-08-15 12:19:05', NULL),
(96, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #122 moved to \"Jobs\".', 'work_orders', 122, '/admin/pipeline', 0, '2026-08-15 12:19:08', NULL),
(98, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #122 moved to \"Completed Quotes\".', 'work_orders', 122, '/admin/pipeline', 0, '2026-08-15 12:19:13', NULL),
(100, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #122 moved to \"Jobs\".', 'work_orders', 122, '/admin/pipeline', 0, '2026-08-15 12:19:16', NULL),
(102, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 123, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 12:19:48', NULL),
(105, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9844 (Test Booking Job) has been created in Quotes.', 'work_orders', 123, '/admin/pipeline', 0, '2026-08-15 12:19:50', NULL),
(107, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #123 moved to \"Jobs\".', 'work_orders', 123, '/admin/pipeline', 0, '2026-08-15 12:19:54', NULL),
(109, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #123 moved to \"Completed Quotes\".', 'work_orders', 123, '/admin/pipeline', 0, '2026-08-15 12:19:59', NULL),
(111, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #123 moved to \"Jobs\".', 'work_orders', 123, '/admin/pipeline', 0, '2026-08-15 12:20:03', NULL),
(114, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6780 (Test Concurrent) has been created in Jobs.', 'work_orders', 124, '/admin/pipeline', 0, '2026-08-15 12:20:11', NULL),
(116, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Test Concurrent booked on 2026-08-17 at 08:00 - 09:00 for Webhook Tester', 'work_orders', 124, '/admin/calendar', 0, '2026-08-15 12:20:18', NULL),
(119, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 125, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 12:20:58', NULL),
(122, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-4070 (Test Booking Job) has been created in Quotes.', 'work_orders', 125, '/admin/pipeline', 0, '2026-08-15 12:21:00', NULL),
(124, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #125 moved to \"Jobs\".', 'work_orders', 125, '/admin/pipeline', 0, '2026-08-15 12:21:04', NULL),
(126, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #125 moved to \"Completed Quotes\".', 'work_orders', 125, '/admin/pipeline', 0, '2026-08-15 12:21:08', NULL),
(128, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #125 moved to \"Jobs\".', 'work_orders', 125, '/admin/pipeline', 0, '2026-08-15 12:21:12', NULL),
(130, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Test Booking Job booked on 2026-08-17 at 09:00 - 10:30 for Webhook Tester', 'work_orders', 125, '/admin/calendar', 0, '2026-08-15 12:21:21', NULL),
(134, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-3222 (Test Concurrent) has been created in Jobs.', 'work_orders', 126, '/admin/pipeline', 0, '2026-08-15 12:21:28', NULL),
(136, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Test Concurrent booked on 2026-08-17 at 10:30 - 11:30 for Webhook Tester', 'work_orders', 126, '/admin/calendar', 0, '2026-08-15 12:21:37', NULL),
(140, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6320 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 127, '/admin/pipeline', 0, '2026-08-15 12:33:29', NULL),
(143, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1521 (Tech2 Job) has been created in Jobs.', 'work_orders', 128, '/admin/pipeline', 0, '2026-08-15 12:33:44', NULL),
(146, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-3937 (Double Booking Test) has been created in Jobs.', 'work_orders', 129, '/admin/pipeline', 0, '2026-08-15 12:33:53', NULL),
(148, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Double Booking Test booked on 2027-01-01 at 10:00 - 11:00 for Webhook Tester', 'work_orders', 129, '/admin/calendar', 0, '2026-08-15 12:34:00', NULL),
(151, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Idempotency Test for Webhook Tester at 404 Webhook Ln', 'work_orders', 130, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 12:34:06', NULL),
(154, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-4708 (Idempotency Test) has been created in Quotes.', 'work_orders', 130, '/admin/pipeline', 0, '2026-08-15 12:34:08', NULL),
(156, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #130 moved to \"Jobs\".', 'work_orders', 130, '/admin/pipeline', 0, '2026-08-15 12:34:12', NULL),
(159, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5982 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 131, '/admin/pipeline', 0, '2026-08-15 12:37:09', NULL),
(162, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-7454 (Tech2 Job) has been created in Jobs.', 'work_orders', 132, '/admin/pipeline', 0, '2026-08-15 12:37:24', NULL),
(165, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6308 (Double Booking Test) has been created in Jobs.', 'work_orders', 133, '/admin/pipeline', 0, '2026-08-15 12:37:33', NULL),
(168, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6412 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 134, '/admin/pipeline', 0, '2026-08-15 12:38:28', NULL),
(171, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2742 (Tech2 Job) has been created in Jobs.', 'work_orders', 135, '/admin/pipeline', 0, '2026-08-15 12:38:43', NULL),
(174, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6812 (Double Booking Test) has been created in Jobs.', 'work_orders', 136, '/admin/pipeline', 0, '2026-08-15 12:38:52', NULL),
(177, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-3707 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 137, '/admin/pipeline', 0, '2026-08-15 12:39:54', NULL),
(180, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5558 (Tech2 Job) has been created in Jobs.', 'work_orders', 138, '/admin/pipeline', 0, '2026-08-15 12:40:09', NULL),
(183, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1092 (Double Booking Test) has been created in Jobs.', 'work_orders', 139, '/admin/pipeline', 0, '2026-08-15 12:40:20', NULL),
(185, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Double Booking Test booked on 2026-08-17 at 08:00 - 09:00 for Webhook Tester', 'work_orders', 139, '/admin/calendar', 0, '2026-08-15 12:40:33', NULL),
(188, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Idempotency Test for Webhook Tester at 404 Webhook Ln', 'work_orders', 140, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 12:40:40', NULL),
(191, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8392 (Idempotency Test) has been created in Quotes.', 'work_orders', 140, '/admin/pipeline', 0, '2026-08-15 12:40:42', NULL),
(193, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #140 moved to \"Jobs\".', 'work_orders', 140, '/admin/pipeline', 0, '2026-08-15 12:40:46', NULL),
(196, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-3855 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 141, '/admin/pipeline', 0, '2026-08-15 12:41:13', NULL),
(199, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5641 (Tech2 Job) has been created in Jobs.', 'work_orders', 142, '/admin/pipeline', 0, '2026-08-15 12:41:28', NULL),
(202, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2950 (Double Booking Test) has been created in Jobs.', 'work_orders', 143, '/admin/pipeline', 0, '2026-08-15 12:41:37', NULL),
(204, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Double Booking Test booked on 2026-08-17 at 09:00 - 10:00 for Webhook Tester', 'work_orders', 143, '/admin/calendar', 0, '2026-08-15 12:41:46', NULL),
(207, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Idempotency Test for Webhook Tester at 404 Webhook Ln', 'work_orders', 144, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 12:41:53', NULL),
(210, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1125 (Idempotency Test) has been created in Quotes.', 'work_orders', 144, '/admin/pipeline', 0, '2026-08-15 12:41:55', NULL),
(212, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #144 moved to \"Jobs\".', 'work_orders', 144, '/admin/pipeline', 0, '2026-08-15 12:42:00', NULL),
(214, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #144 moved to \"Quotes\".', 'work_orders', 144, '/admin/pipeline', 0, '2026-08-15 12:42:04', NULL),
(216, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #144 moved to \"Jobs\".', 'work_orders', 144, '/admin/pipeline', 0, '2026-08-15 12:42:08', NULL),
(219, 1, 'TEST_ALERT', 'Job Assigned', 'Job Fix Leak assigned. Quote: $500', NULL, NULL, NULL, 0, '2026-08-15 13:06:22', NULL),
(221, 1, 'TEST_ALERT', 'Job Assigned', 'Job Fix Leak assigned. Quote: $500', NULL, NULL, NULL, 0, '2026-08-15 13:10:00', NULL),
(223, 1, 'TEST_ALERT', 'Job Assigned', 'Job Fix Leak assigned. Quote: $500', NULL, NULL, NULL, 0, '2026-08-15 13:10:48', NULL),
(225, 1, 'TEST_ALERT', 'Job Assigned', 'Job Fix Leak assigned. Quote: $500', NULL, NULL, NULL, 0, '2026-08-15 13:11:19', NULL),
(227, 1, 'TEST_ALERT', 'Job Assigned', 'Job Fix Leak assigned. Quote: $500', NULL, NULL, NULL, 0, '2026-08-15 13:12:00', NULL),
(229, 1, 'TEST_ALERT', 'Job Assigned', 'Job Fix Leak assigned. Quote: $500', NULL, NULL, NULL, 0, '2026-08-15 13:12:36', NULL),
(231, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2622 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 145, '/admin/pipeline', 0, '2026-08-15 13:13:23', NULL),
(234, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1217 (Tech2 Job) has been created in Jobs.', 'work_orders', 146, '/admin/pipeline', 0, '2026-08-15 13:13:38', NULL),
(237, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9432 (Double Booking Test) has been created in Jobs.', 'work_orders', 147, '/admin/pipeline', 0, '2026-08-15 13:13:47', NULL),
(239, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Double Booking Test booked on 2026-08-17 at 10:00 - 11:00 for Webhook Tester', 'work_orders', 147, '/admin/calendar', 0, '2026-08-15 13:13:55', NULL),
(242, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Idempotency Test for Webhook Tester at 404 Webhook Ln', 'work_orders', 148, '/admin/pipeline?stage=Quotes', 0, '2026-08-15 13:14:02', NULL),
(245, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-4816 (Idempotency Test) has been created in Quotes.', 'work_orders', 148, '/admin/pipeline', 0, '2026-08-15 13:14:04', NULL),
(247, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #148 moved to \"Jobs\".', 'work_orders', 148, '/admin/pipeline', 0, '2026-08-15 13:14:08', NULL),
(249, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #148 moved to \"Quotes\".', 'work_orders', 148, '/admin/pipeline', 0, '2026-08-15 13:14:13', NULL),
(251, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #148 moved to \"Jobs\".', 'work_orders', 148, '/admin/pipeline', 0, '2026-08-15 13:14:16', NULL),
(253, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"demo res\" has been added to the directory.', 'residents', 35, '/admin/tenants', 0, '2026-08-18 06:49:27', NULL),
(255, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"demosta\" has been added to the system.', 'staff_profiles', 72, '/admin/staff', 0, '2026-08-18 06:51:01', NULL),
(257, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'wireing issue for demo res at sdfsd', 'work_orders', 151, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 06:56:21', NULL),
(259, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2873 (wireing issue) has been created in Quotes.', 'work_orders', 151, '/admin/pipeline', 0, '2026-08-18 06:56:21', NULL),
(388, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #150 moved to \"Completed Quotes\".', 'work_orders', 150, '/admin/pipeline', 0, '2026-08-18 09:16:07', NULL),
(390, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #150 moved to \"Jobs Waiting Booking\".', 'work_orders', 150, '/admin/pipeline', 0, '2026-08-18 09:18:03', NULL),
(392, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'lkjhgfdsa for demo res at ajkhsdfasdh', 'work_orders', 152, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 09:19:22', NULL),
(395, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8644 (lkjhgfdsa) has been created in Quotes.', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:19:24', NULL),
(397, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'lkjhgfdsa for demo res at ajkhsdfasdh', 'work_orders', 153, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 09:19:29', NULL),
(400, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6972 (lkjhgfdsa) has been created in Quotes.', 'work_orders', 153, '/admin/pipeline', 0, '2026-08-18 09:19:31', NULL),
(402, 1, 'TECHNICIAN_CANCELLED', 'Urgent: Tech Cancelled Job', 'Job #152 (lkjhgfdsa) cancelled. Reason: hjgjkhg. Rebooking required.', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:20:29', NULL),
(404, 75, 'TECHNICIAN_CANCELLED', 'Urgent: Tech Cancelled Job', 'Job #152 (lkjhgfdsa) cancelled. Reason: hjgjkhg. Rebooking required.', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:20:30', NULL),
(405, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"lkjhgfdsa\" was marked completed by technician.', 'work_orders', 153, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-18 09:26:59', NULL),
(407, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"lkjhgfdsa\" was marked completed by technician.', 'work_orders', 153, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-18 09:27:00', NULL),
(408, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Quotes\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:31:05', NULL),
(410, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Quotes\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:31:08', NULL),
(412, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Quotes\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:31:09', NULL),
(413, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Quotes\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:31:09', NULL),
(414, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Quotes\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:31:10', NULL),
(416, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Quotes\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:31:10', NULL),
(418, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Quotes\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:31:10', NULL),
(422, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #152 moved to \"Completed Jobs\".', 'work_orders', 152, '/admin/pipeline', 0, '2026-08-18 09:33:42', NULL),
(424, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Completion Test Job\" was marked completed by technician.', 'work_orders', 162, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-18 10:44:35', NULL),
(426, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Completion Test Job\" was marked completed by technician.', 'work_orders', 162, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-18 10:44:36', NULL),
(427, 1, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #163 (Cancellation Rebook Job) cancelled. Reason: Tenant had family emergency. Rebooking required.', 'work_orders', 163, '/admin/pipeline', 0, '2026-08-18 10:45:08', NULL),
(429, 75, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #163 (Cancellation Rebook Job) cancelled. Reason: Tenant had family emergency. Rebooking required.', 'work_orders', 163, '/admin/pipeline', 0, '2026-08-18 10:45:10', NULL),
(430, 1, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #163 (Cancellation Rebook Job) cancelled. Reason: . Rebooking required.', 'work_orders', 163, '/admin/pipeline', 0, '2026-08-18 10:45:17', NULL),
(432, 75, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #163 (Cancellation Rebook Job) cancelled. Reason: . Rebooking required.', 'work_orders', 163, '/admin/pipeline', 0, '2026-08-18 10:45:19', NULL),
(433, 1, 'TECHNICIAN_CANCELLED', 'Urgent: Tech Cancelled Job', 'Job #163 (Cancellation Rebook Job) cancelled. Reason: Van broke down on motor-way. Rebooking required.', 'work_orders', 163, '/admin/pipeline', 0, '2026-08-18 10:45:29', NULL),
(435, 75, 'TECHNICIAN_CANCELLED', 'Urgent: Tech Cancelled Job', 'Job #163 (Cancellation Rebook Job) cancelled. Reason: Van broke down on motor-way. Rebooking required.', 'work_orders', 163, '/admin/pipeline', 0, '2026-08-18 10:45:30', NULL),
(436, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Completion Test Job\" was marked completed by technician.', 'work_orders', 168, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-18 10:46:52', NULL),
(438, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Completion Test Job\" was marked completed by technician.', 'work_orders', 168, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-18 10:46:54', NULL),
(439, 1, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #169 (Cancellation Rebook Job) cancelled. Reason: Tenant had family emergency. Rebooking required.', 'work_orders', 169, '/admin/pipeline', 0, '2026-08-18 10:47:25', NULL),
(441, 75, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #169 (Cancellation Rebook Job) cancelled. Reason: Tenant had family emergency. Rebooking required.', 'work_orders', 169, '/admin/pipeline', 0, '2026-08-18 10:47:27', NULL),
(442, 1, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #169 (Cancellation Rebook Job) cancelled. Reason: . Rebooking required.', 'work_orders', 169, '/admin/pipeline', 0, '2026-08-18 10:47:34', NULL),
(444, 75, 'TENANT_CANCELLED', 'Job Cancelled by Tenant', 'Job #169 (Cancellation Rebook Job) cancelled. Reason: . Rebooking required.', 'work_orders', 169, '/admin/pipeline', 0, '2026-08-18 10:47:36', NULL),
(445, 1, 'TECHNICIAN_CANCELLED', 'Urgent: Tech Cancelled Job', 'Job #169 (Cancellation Rebook Job) cancelled. Reason: Van broke down on motor-way. Rebooking required.', 'work_orders', 169, '/admin/pipeline', 0, '2026-08-18 10:47:46', NULL),
(447, 75, 'TECHNICIAN_CANCELLED', 'Urgent: Tech Cancelled Job', 'Job #169 (Cancellation Rebook Job) cancelled. Reason: Van broke down on motor-way. Rebooking required.', 'work_orders', 169, '/admin/pipeline', 0, '2026-08-18 10:47:47', NULL),
(448, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #150 moved to \"Jobs\".', 'work_orders', 150, '/admin/pipeline', 0, '2026-08-18 11:02:31', NULL),
(450, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Temp UI Test Job for Tester UI at 99 UI Test Ave', 'work_orders', 170, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 11:22:17', NULL),
(452, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1760 (Temp UI Test Job) has been created in Quotes.', 'work_orders', 170, '/admin/pipeline', 0, '2026-08-18 11:22:19', NULL),
(454, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"Audit Tech A\" has been added to the system.', 'staff_profiles', 73, '/admin/staff', 0, '2026-08-18 12:03:45', NULL),
(456, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"Audit Tech B\" has been added to the system.', 'staff_profiles', 74, '/admin/staff', 0, '2026-08-18 12:03:50', NULL),
(459, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-4006 (Audit HVAC Overhaul) has been created in Jobs Waiting Booking.', 'work_orders', 171, '/admin/pipeline', 0, '2026-08-18 12:03:57', NULL),
(461, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 172, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:06:07', NULL),
(464, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9398 (Test Booking Job) has been created in Quotes.', 'work_orders', 172, '/admin/pipeline', 0, '2026-08-18 12:06:11', NULL),
(466, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #172 moved to \"Jobs\".', 'work_orders', 172, '/admin/pipeline', 0, '2026-08-18 12:06:15', NULL),
(468, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #172 moved to \"Completed Quotes\".', 'work_orders', 172, '/admin/pipeline', 0, '2026-08-18 12:06:21', NULL),
(470, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #172 moved to \"Jobs\".', 'work_orders', 172, '/admin/pipeline', 0, '2026-08-18 12:06:25', NULL),
(472, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 173, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:08:03', NULL),
(475, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8147 (Test Booking Job) has been created in Quotes.', 'work_orders', 173, '/admin/pipeline', 0, '2026-08-18 12:08:06', NULL),
(477, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #173 moved to \"Jobs\".', 'work_orders', 173, '/admin/pipeline', 0, '2026-08-18 12:08:10', NULL),
(479, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #173 moved to \"Completed Quotes\".', 'work_orders', 173, '/admin/pipeline', 0, '2026-08-18 12:08:16', NULL),
(481, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #173 moved to \"Jobs\".', 'work_orders', 173, '/admin/pipeline', 0, '2026-08-18 12:08:20', NULL),
(483, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 174, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:09:41', NULL),
(486, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-4523 (Test Booking Job) has been created in Quotes.', 'work_orders', 174, '/admin/pipeline', 0, '2026-08-18 12:09:44', NULL),
(488, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #174 moved to \"Jobs\".', 'work_orders', 174, '/admin/pipeline', 0, '2026-08-18 12:09:50', NULL),
(490, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #174 moved to \"Completed Quotes\".', 'work_orders', 174, '/admin/pipeline', 0, '2026-08-18 12:09:55', NULL),
(492, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #174 moved to \"Jobs\".', 'work_orders', 174, '/admin/pipeline', 0, '2026-08-18 12:10:00', NULL),
(494, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 175, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:12:00', NULL),
(497, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6771 (Test Booking Job) has been created in Quotes.', 'work_orders', 175, '/admin/pipeline', 0, '2026-08-18 12:12:03', NULL),
(499, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #175 moved to \"Jobs\".', 'work_orders', 175, '/admin/pipeline', 0, '2026-08-18 12:12:07', NULL),
(501, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #175 moved to \"Completed Quotes\".', 'work_orders', 175, '/admin/pipeline', 0, '2026-08-18 12:12:13', NULL),
(503, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #175 moved to \"Jobs\".', 'work_orders', 175, '/admin/pipeline', 0, '2026-08-18 12:12:17', NULL),
(505, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Test Booking Job booked on 2026-08-19 at 08:00 - 09:30 for Webhook Tester', 'work_orders', 175, '/admin/calendar', 0, '2026-08-18 12:12:25', NULL),
(509, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1055 (Test Concurrent) has been created in Jobs.', 'work_orders', 176, '/admin/pipeline', 0, '2026-08-18 12:12:34', NULL),
(511, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Test Concurrent booked on 2026-08-19 at 09:30 - 10:30 for Webhook Tester', 'work_orders', 176, '/admin/calendar', 0, '2026-08-18 12:12:42', NULL),
(514, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 177, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:13:07', NULL),
(516, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5139 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 177, '/admin/pipeline', 0, '2026-08-18 12:13:09', NULL),
(518, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 177, '/admin/quote-requests', 0, '2026-08-18 12:13:16', NULL),
(520, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Phase 7 Test Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 179, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:13:53', NULL),
(522, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2007 (Phase 7 Test Job) has been created in Quotes.', 'work_orders', 179, '/admin/pipeline', 0, '2026-08-18 12:13:55', NULL),
(524, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Phase 7 Test Job by Webhook Tester at 404 Webhook Ln. Work Order is ready to quote.', 'work_orders', 179, '/admin/quote-requests', 0, '2026-08-18 12:14:02', NULL),
(527, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-7449 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 181, '/admin/pipeline', 0, '2026-08-18 12:15:06', NULL),
(530, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8821 (Tech2 Job) has been created in Jobs.', 'work_orders', 182, '/admin/pipeline', 0, '2026-08-18 12:15:22', NULL),
(533, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8895 (Double Booking Test) has been created in Jobs.', 'work_orders', 183, '/admin/pipeline', 0, '2026-08-18 12:15:31', NULL),
(535, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Double Booking Test booked on 2026-08-19 at 08:00 - 09:00 for Webhook Tester', 'work_orders', 183, '/admin/calendar', 0, '2026-08-18 12:15:39', NULL),
(538, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Idempotency Test for Webhook Tester at 404 Webhook Ln', 'work_orders', 184, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:15:46', NULL),
(541, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9476 (Idempotency Test) has been created in Quotes.', 'work_orders', 184, '/admin/pipeline', 0, '2026-08-18 12:15:50', NULL),
(543, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #184 moved to \"Jobs\".', 'work_orders', 184, '/admin/pipeline', 0, '2026-08-18 12:15:55', NULL),
(545, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #184 moved to \"Quotes\".', 'work_orders', 184, '/admin/pipeline', 0, '2026-08-18 12:15:58', NULL),
(547, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #184 moved to \"Jobs\".', 'work_orders', 184, '/admin/pipeline', 0, '2026-08-18 12:16:02', NULL),
(549, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'pipeline working for demo res at ajkhsdfasdh', 'work_orders', 185, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 12:38:15', NULL),
(552, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5775 (pipeline working) has been created in Quotes.', 'work_orders', 185, '/admin/pipeline', 0, '2026-08-18 12:38:19', NULL),
(555, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 186, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 14:08:31', NULL),
(558, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8952 (Test Booking Job) has been created in Quotes.', 'work_orders', 186, '/admin/pipeline', 0, '2026-08-18 14:08:35', NULL),
(560, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #186 moved to \"Jobs\".', 'work_orders', 186, '/admin/pipeline', 0, '2026-08-18 14:08:39', NULL),
(562, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #186 moved to \"Completed Quotes\".', 'work_orders', 186, '/admin/pipeline', 0, '2026-08-18 14:08:45', NULL),
(564, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #186 moved to \"Jobs\".', 'work_orders', 186, '/admin/pipeline', 0, '2026-08-18 14:08:49', NULL),
(567, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Test Booking Job for Webhook Tester at 404 Webhook Ln', 'work_orders', 187, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 14:09:38', NULL),
(570, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5925 (Test Booking Job) has been created in Quotes.', 'work_orders', 187, '/admin/pipeline', 0, '2026-08-18 14:09:42', NULL),
(572, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #187 moved to \"Jobs\".', 'work_orders', 187, '/admin/pipeline', 0, '2026-08-18 14:09:46', NULL),
(574, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #187 moved to \"Completed Quotes\".', 'work_orders', 187, '/admin/pipeline', 0, '2026-08-18 14:09:51', NULL),
(576, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #187 moved to \"Jobs\".', 'work_orders', 187, '/admin/pipeline', 0, '2026-08-18 14:09:55', NULL),
(578, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Test Booking Job booked on 2026-08-19 at 08:00 - 09:30 for Webhook Tester', 'work_orders', 187, '/admin/calendar', 0, '2026-08-18 14:10:05', NULL),
(582, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2541 (Test Concurrent) has been created in Jobs.', 'work_orders', 188, '/admin/pipeline', 0, '2026-08-18 14:10:13', NULL),
(584, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Test Concurrent booked on 2026-08-19 at 09:30 - 10:30 for Webhook Tester', 'work_orders', 188, '/admin/calendar', 0, '2026-08-18 14:10:21', NULL),
(588, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-7038 (Financial Isolation Test) has been created in Jobs.', 'work_orders', 189, '/admin/pipeline', 0, '2026-08-18 14:11:14', NULL),
(591, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5468 (Tech2 Job) has been created in Jobs.', 'work_orders', 190, '/admin/pipeline', 0, '2026-08-18 14:11:30', NULL),
(594, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1828 (Double Booking Test) has been created in Jobs.', 'work_orders', 191, '/admin/pipeline', 0, '2026-08-18 14:11:39', NULL),
(596, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Double Booking Test booked on 2026-08-19 at 09:00 - 10:00 for Webhook Tester', 'work_orders', 191, '/admin/calendar', 0, '2026-08-18 14:11:48', NULL),
(599, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Idempotency Test for Webhook Tester at 404 Webhook Ln', 'work_orders', 192, '/admin/pipeline?stage=Quotes', 0, '2026-08-18 14:11:55', NULL),
(602, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2354 (Idempotency Test) has been created in Quotes.', 'work_orders', 192, '/admin/pipeline', 0, '2026-08-18 14:11:59', NULL),
(604, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #192 moved to \"Jobs\".', 'work_orders', 192, '/admin/pipeline', 0, '2026-08-18 14:12:04', NULL),
(606, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #192 moved to \"Quotes\".', 'work_orders', 192, '/admin/pipeline', 0, '2026-08-18 14:12:09', NULL),
(608, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #192 moved to \"Jobs\".', 'work_orders', 192, '/admin/pipeline', 0, '2026-08-18 14:12:13', NULL),
(610, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #179 moved to \"Completed Quotes\".', 'work_orders', 179, '/admin/pipeline', 0, '2026-08-18 14:44:26', NULL),
(613, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #185 moved to \"Completed Quotes\".', 'work_orders', 185, '/admin/pipeline', 0, '2026-08-18 14:48:49', NULL),
(615, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Leaking Radiator in Lounge booked on 2026-08-25 at 08:00 - 09:30 for David Tenant', 'work_orders', 193, '/admin/calendar', 0, '2026-08-19 07:14:01', NULL),
(617, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Jammed Lock on Main Door by Mark Smith at 12 High Street, London. Work Order is ready to quote.', 'work_orders', 195, '/admin/quote-requests', 0, '2026-08-19 09:04:08', NULL),
(619, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #195 moved to \"Completed Quotes\".', 'work_orders', 195, '/admin/pipeline', 0, '2026-08-19 09:08:44', NULL),
(622, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #195 moved to \"Completed Quotes\".', 'work_orders', 195, '/admin/pipeline', 0, '2026-08-19 09:09:29', NULL),
(625, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #195 moved to \"Completed Quotes\".', 'work_orders', 195, '/admin/pipeline', 0, '2026-08-19 09:09:52', NULL),
(627, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #195 moved to \"Jobs Waiting Booking\".', 'work_orders', 195, '/admin/pipeline', 0, '2026-08-19 09:11:49', NULL),
(630, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #196 moved to \"Completed Quotes\".', 'work_orders', 196, '/admin/pipeline', 0, '2026-08-19 09:22:51', NULL),
(633, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #195 moved to \"Completed Quotes\".', 'work_orders', 195, '/admin/pipeline', 0, '2026-08-19 09:24:11', NULL),
(635, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #196 moved to \"Completed Quotes\".', 'work_orders', 196, '/admin/pipeline', 0, '2026-08-19 09:24:33', NULL),
(637, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #196 moved to \"Jobs Waiting Booking\".', 'work_orders', 196, '/admin/pipeline', 0, '2026-08-19 09:24:39', NULL),
(639, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Kitchen Sink Leaking Water by Sarah Jones at Flat 3B, West End Road, London. Work Order is ready to quote.', 'work_orders', 194, '/admin/quote-requests', 0, '2026-08-19 09:37:20', NULL),
(642, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #194 moved to \"Completed Quotes\".', 'work_orders', 194, '/admin/pipeline', 0, '2026-08-19 09:38:10', NULL),
(644, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #194 moved to \"Jobs Waiting Booking\".', 'work_orders', 194, '/admin/pipeline', 0, '2026-08-19 09:38:20', NULL),
(647, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #197 moved to \"Completed Quotes\".', 'work_orders', 197, '/admin/pipeline', 0, '2026-08-19 09:40:54', NULL),
(649, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #197 moved to \"Completed Quotes\".', 'work_orders', 197, '/admin/pipeline', 0, '2026-08-19 09:43:25', NULL),
(651, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #197 moved to \"Jobs Waiting Booking\".', 'work_orders', 197, '/admin/pipeline', 0, '2026-08-19 09:43:31', NULL),
(653, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'The pipe under the kitchen sink is dripping water, pooling on the floor.\n\n[Resident Upload Notes]: the pipe under\n booked on 2026-08-21 at 08:00 - 09:30 for Sarah Jones', 'work_orders', 197, '/admin/calendar', 0, '2026-08-19 09:54:46', NULL),
(656, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"The pipe under the kitchen sink is dripping water, pooling on the floor.\n\n[Resident Upload Notes]: the pipe under\n\" was marked completed by technician.', 'work_orders', 197, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-19 10:01:43', NULL),
(658, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"The pipe under the kitchen sink is dripping water, pooling on the floor.\n\n[Resident Upload Notes]: the pipe under\n\" was marked completed by technician.', 'work_orders', 197, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-19 10:01:44', NULL),
(659, 80, 'JOB_COMPLETED', 'Technician task completed', 'Task \"The pipe under the kitchen sink is dripping water, pooling on the floor.\n\n[Resident Upload Notes]: the pipe under\n\" was marked completed by technician.', 'work_orders', 197, '/admin/pipeline?stage=Completed Jobs', 1, '2026-08-19 10:01:44', '2026-08-20 12:22:22'),
(660, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'AC Repair Request for Audit Resident at 400 Audit St', 'work_orders', 199, '/admin/pipeline?stage=Quotes', 0, '2026-08-20 06:18:50', NULL),
(662, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-1166 (AC Repair Request) has been created in Quotes.', 'work_orders', 199, '/admin/pipeline', 0, '2026-08-20 06:18:51', NULL),
(665, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(666, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(669, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(671, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(672, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(673, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(677, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(679, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(681, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(682, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:40', NULL),
(685, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:41', NULL),
(686, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:41', NULL),
(687, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:41', NULL),
(691, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Quotes\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:35:42', NULL),
(693, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Jobs Waiting Booking\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:01', NULL),
(695, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL),
(696, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL),
(697, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL),
(700, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL),
(703, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL),
(704, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL),
(705, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL);
INSERT INTO `notifications` (`id`, `user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_entity_id`, `action_url`, `is_read`, `created_at`, `read_at`) VALUES
(709, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:27', NULL),
(711, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:28', NULL),
(712, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:28', NULL),
(715, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #198 moved to \"Completed Jobs\".', 'work_orders', 198, '/admin/pipeline', 0, '2026-08-20 06:36:28', NULL),
(722, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for kitchen cabinate water damage by Mark Smith at 12 High Street, London. Work Order is ready to quote.', 'work_orders', 198, '/admin/quote-requests', 0, '2026-08-20 07:19:10', NULL),
(725, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Jammed Lock on Main Door (\" was marked completed by technician.', 'work_orders', 196, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-20 07:24:55', NULL),
(727, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Jammed Lock on Main Door (\" was marked completed by technician.', 'work_orders', 196, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-20 07:24:55', NULL),
(728, 80, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Jammed Lock on Main Door (\" was marked completed by technician.', 'work_orders', 196, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-20 07:24:56', NULL),
(729, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"john\" has been added to the system.', 'staff_profiles', 76, '/admin/staff', 0, '2026-08-20 08:49:43', NULL),
(731, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'repaint bathroom for David Tenant at Flat 4, 12 Baker St, London', 'work_orders', 201, '/admin/pipeline?stage=Quotes', 1, '2026-08-20 08:51:12', '2026-08-20 10:43:58'),
(734, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9908 (repaint bathroom) has been created in Quotes.', 'work_orders', 201, '/admin/pipeline', 1, '2026-08-20 08:51:12', '2026-08-20 10:43:54'),
(736, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"demo\" has been added to the directory.', 'residents', 40, '/admin/tenants', 0, '2026-08-20 11:41:21', NULL),
(738, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"Dresident\" has been added to the directory.', 'residents', 41, '/admin/tenants', 0, '2026-08-21 06:04:49', NULL),
(740, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"Dstaff\" has been added to the system.', 'staff_profiles', 77, '/admin/staff', 0, '2026-08-21 06:12:40', NULL),
(741, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Repair bathroom pipe for Dresident at 129,shivam appartment,vidhya nagar , indore', 'work_orders', 202, '/admin/pipeline?stage=Quotes', 0, '2026-08-21 06:27:46', NULL),
(743, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-3528 (Repair bathroom pipe) has been created in Quotes.', 'work_orders', 202, '/admin/pipeline', 0, '2026-08-21 06:27:47', NULL),
(744, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Repair bathroom pipe by Dresident at 129,shivam appartment,vidhya nagar , indore. Work Order is ready to quote.', 'work_orders', 202, '/admin/quote-requests', 0, '2026-08-21 06:31:15', NULL),
(745, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #202 moved to \"Completed Quotes\".', 'work_orders', 202, '/admin/pipeline', 0, '2026-08-21 06:58:52', NULL),
(746, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'jkjgh booked on 2026-08-21 at 08:30 - 11:30 for Dresident', 'work_orders', 204, '/admin/calendar', 0, '2026-08-21 07:01:01', NULL),
(748, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #203 moved to \"Jobs\".', 'work_orders', 203, '/admin/pipeline', 0, '2026-08-21 07:04:39', NULL),
(749, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"staff\" has been added to the system.', 'staff_profiles', 78, '/admin/staff', 0, '2026-08-21 08:38:44', NULL),
(750, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"demo resident\" has been added to the directory.', 'residents', 44, '/admin/tenants', 0, '2026-08-21 08:41:55', NULL),
(751, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'repair gate for demo resident at Dr Anmol Raghuvanshi, 144, Ring Road, Silver Oaks, Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India', 'work_orders', 206, '/admin/pipeline?stage=Quotes', 0, '2026-08-21 08:43:08', NULL),
(752, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-9112 (repair gate) has been created in Quotes.', 'work_orders', 206, '/admin/pipeline', 0, '2026-08-21 08:43:08', NULL),
(753, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for repair gate by demo resident at Dr Anmol Raghuvanshi, 144, Ring Road, Silver Oaks, Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India. Work Order moved to Completed Quotes.', 'work_orders', 206, '/admin/quote-requests', 0, '2026-08-21 08:57:36', NULL),
(754, 84, 'TASK_ASSIGNED', 'New task assigned', 'Assigned to repair gate at Dr Anmol Raghuvanshi, 144, Ring Road, Silver Oaks, Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India', 'work_orders', 206, '/maintenance/my-tasks', 0, '2026-08-21 09:02:26', NULL),
(755, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #206 moved to \"Jobs Waiting Booking\".', 'work_orders', 206, '/admin/pipeline', 0, '2026-08-21 09:07:30', NULL),
(756, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #206 moved to \"Completed Quotes\".', 'work_orders', 206, '/admin/pipeline', 0, '2026-08-21 09:07:44', NULL),
(757, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #206 moved to \"Jobs Waiting Booking\".', 'work_orders', 206, '/admin/pipeline', 0, '2026-08-21 09:08:20', NULL),
(758, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #206 moved to \"Completed Quotes\".', 'work_orders', 206, '/admin/pipeline', 0, '2026-08-21 09:08:48', NULL),
(759, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Acha duct for demo resident at Dr Anmol Raghuvanshi, 144, Ring Road, Silver Oaks, Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India', 'work_orders', 207, '/admin/pipeline?stage=Quotes', 0, '2026-08-21 09:42:44', NULL),
(760, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5055 (Acha duct) has been created in Quotes.', 'work_orders', 207, '/admin/pipeline', 0, '2026-08-21 09:42:44', NULL),
(761, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Acha duct by demo resident at Dr Anmol Raghuvanshi, 144, Ring Road, Silver Oaks, Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India. Work Order moved to Completed Quotes.', 'work_orders', 207, '/admin/quote-requests', 0, '2026-08-21 09:45:16', NULL),
(762, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'light issue for demo resident at Dr Anmol Raghuvanshi, 144, Ring Road, Silver Oaks, Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India', 'work_orders', 208, '/admin/pipeline?stage=Quotes', 0, '2026-08-21 09:54:48', NULL),
(763, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-8082 (light issue) has been created in Quotes.', 'work_orders', 208, '/admin/pipeline', 0, '2026-08-21 09:54:48', NULL),
(764, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"Mresident\" has been added to the directory.', 'residents', 45, '/admin/tenants', 0, '2026-08-21 10:02:57', NULL),
(765, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"Mstaff\" has been added to the system.', 'staff_profiles', 79, '/admin/staff', 0, '2026-08-21 10:03:54', NULL),
(766, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Wiring problem for Mresident at Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India', 'work_orders', 209, '/admin/pipeline?stage=Quotes', 0, '2026-08-21 10:06:59', NULL),
(767, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-2198 (Wiring problem) has been created in Quotes.', 'work_orders', 209, '/admin/pipeline', 0, '2026-08-21 10:06:59', NULL),
(768, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Wiring problem by Mresident at Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India. Work Order moved to Completed Quotes.', 'work_orders', 209, '/admin/quote-requests', 0, '2026-08-21 10:08:43', NULL),
(769, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Wiring problem booked on 2026-08-21 at 08:00 - 09:00 for Mresident', 'work_orders', 209, '/admin/calendar', 0, '2026-08-21 11:13:12', NULL),
(770, 1, 'BOOKING_CONFIRMED', 'Resident booking confirmed', 'Booking confirmed for Wiring problem on 2026-08-21 at 08:00 - 09:00', 'work_orders', 209, '/maintenance/my-tasks', 0, '2026-08-21 11:13:12', NULL),
(771, 1, 'TASK_REASSIGNED', 'Task reassigned', 'Task \"Wiring problem\" has been reassigned.', 'work_orders', 209, '/maintenance/my-tasks', 0, '2026-08-21 11:20:08', NULL),
(772, 84, 'TASK_ASSIGNED', 'New task assigned', 'Assigned to Wiring problem at Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India', 'work_orders', 209, '/maintenance/my-tasks', 0, '2026-08-21 11:20:09', NULL),
(773, 84, 'TASK_SCHEDULE_CHANGED', 'Your job schedule has been updated', 'Rescheduled to 2026-08-21 at 08:00 - 09:00', 'work_orders', 209, '/maintenance/calendar', 0, '2026-08-21 11:20:09', NULL),
(774, 84, 'TASK_REASSIGNED', 'Task reassigned', 'Task \"Wiring problem\" has been reassigned.', 'work_orders', 209, '/maintenance/my-tasks', 0, '2026-08-21 11:20:40', NULL),
(777, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Wiring problem\" was marked completed by technician.', 'work_orders', 209, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-21 11:26:59', NULL),
(778, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Wiring problem\" was marked completed by technician.', 'work_orders', 209, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-21 11:27:00', NULL),
(779, 80, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Wiring problem\" was marked completed by technician.', 'work_orders', 209, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-21 11:27:00', NULL),
(780, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #209 moved to \"Completed Quotes\".', 'work_orders', 209, '/admin/pipeline', 0, '2026-08-21 11:28:33', NULL),
(781, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Repaint for Mresident at Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India', 'work_orders', 210, '/admin/pipeline?stage=Quotes', 0, '2026-08-21 11:37:14', NULL),
(782, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6176 (Repaint) has been created in Quotes.', 'work_orders', 210, '/admin/pipeline', 0, '2026-08-21 11:37:14', NULL),
(783, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Repaint by Mresident at Vaishali Nagar, Indore City, Indore, Juni Indore Tahsil, Indore, Madhya Pradesh, 452001, India. Work Order moved to Completed Quotes.', 'work_orders', 210, '/admin/quote-requests', 0, '2026-08-21 11:37:58', NULL),
(784, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Repaint booked on 2026-08-21 at 08:00 - 12:00 for Mresident', 'work_orders', 210, '/admin/calendar', 0, '2026-08-21 12:03:40', NULL),
(785, 84, 'BOOKING_CONFIRMED', 'Resident booking confirmed', 'Booking confirmed for Repaint on 2026-08-21 at 08:00 - 12:00', 'work_orders', 210, '/maintenance/my-tasks', 0, '2026-08-21 12:03:40', NULL),
(786, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Repaint\" was marked completed by technician.', 'work_orders', 210, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-21 12:06:23', NULL),
(787, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Repaint\" was marked completed by technician.', 'work_orders', 210, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-21 12:06:23', NULL),
(788, 80, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Repaint\" was marked completed by technician.', 'work_orders', 210, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-21 12:06:23', NULL),
(789, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"Yifyf\" has been added to the system.', 'staff_profiles', 81, '/admin/staff', 0, '2026-08-21 12:12:05', NULL),
(790, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"James Anderson\" has been added to the directory.', 'residents', 46, '/admin/tenants', 0, '2026-08-22 06:13:23', NULL),
(791, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"David Wilson\" has been added to the system.', 'staff_profiles', 82, '/admin/staff', 0, '2026-08-22 06:23:43', NULL),
(792, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"Michael Thompson\" has been added to the directory.', 'residents', 47, '/admin/tenants', 0, '2026-08-22 06:40:19', NULL),
(793, 1, 'NEW_STAFF', 'New Staff Member Added', 'Technician \"Daniel Brown\" has been added to the system.', 'staff_profiles', 83, '/admin/staff', 0, '2026-08-22 06:43:27', NULL),
(794, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Emergency Boiler Repair for James Anderson at 24 Victoria Road, Flat 3B, London', 'work_orders', 211, '/admin/pipeline?stage=Quotes', 0, '2026-08-22 07:00:42', NULL),
(795, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-4983 (Emergency Boiler Repair) has been created in Quotes.', 'work_orders', 211, '/admin/pipeline', 0, '2026-08-22 07:00:42', NULL),
(796, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Bathroom Leak Inspection & Repair for Michael Thompson at 52 Greenfield Avenue, Unit 12, Birmingham', 'work_orders', 212, '/admin/pipeline?stage=Quotes', 0, '2026-08-22 07:02:39', NULL),
(797, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-6044 (Bathroom Leak Inspection & Repair) has been created in Quotes.', 'work_orders', 212, '/admin/pipeline', 0, '2026-08-22 07:02:39', NULL),
(798, 1, 'NEW_TENANT', 'New Resident Added', 'Resident \"Emily Carter\" has been added to the directory.', 'residents', 48, '/admin/tenants', 0, '2026-08-22 07:11:02', NULL),
(799, 1, 'NEW_QUOTE_REQUEST', 'New repair request received', 'Air Conditioning Service for Emily Carter at 7 Riverside Court, Flat 8, Leeds', 'work_orders', 213, '/admin/pipeline?stage=Quotes', 0, '2026-08-22 07:12:56', NULL),
(800, 1, 'NEW_JOB', 'New Maintenance Job Created', 'Job #JOB-2026-5235 (Air Conditioning Service) has been created in Quotes.', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-22 07:12:56', NULL),
(801, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Air Conditioning Service by Emily Carter at 7 Riverside Court, Flat 8, Leeds. Work Order moved to Completed Quotes.', 'work_orders', 213, '/admin/quote-requests', 0, '2026-08-22 07:15:14', NULL),
(802, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for Bathroom Leak Inspection & Repair by Michael Thompson at 52 Greenfield Avenue, Unit 12, Birmingham. Work Order moved to Completed Quotes.', 'work_orders', 212, '/admin/quote-requests', 0, '2026-08-22 07:15:39', NULL),
(803, 1, 'BOOKING_CONFIRMED', 'New booking confirmed', 'Air Conditioning Service booked on 2026-08-21 at 09:00 - 12:00 for Emily Carter', 'work_orders', 213, '/admin/calendar', 0, '2026-08-22 07:20:37', NULL),
(804, 84, 'BOOKING_CONFIRMED', 'Resident booking confirmed', 'Booking confirmed for Air Conditioning Service on 2026-08-21 at 09:00 - 12:00', 'work_orders', 213, '/maintenance/my-tasks', 0, '2026-08-22 07:20:37', NULL),
(805, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Air Conditioning Service\" was marked completed by technician.', 'work_orders', 213, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-22 07:29:35', NULL),
(806, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Air Conditioning Service\" was marked completed by technician.', 'work_orders', 213, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-22 07:29:35', NULL),
(807, 80, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Air Conditioning Service\" was marked completed by technician.', 'work_orders', 213, '/admin/pipeline?stage=Completed Jobs', 0, '2026-08-22 07:29:35', NULL),
(808, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #213 moved to \"Completed Quotes\".', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-22 07:33:35', NULL),
(809, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #213 moved to \"Completed Jobs\".', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-22 07:33:46', NULL),
(810, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #211 moved to \"Completed Quotes\".', 'work_orders', 211, '/admin/pipeline', 0, '2026-08-22 09:26:56', NULL),
(811, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #211 moved to \"Jobs Waiting Booking\".', 'work_orders', 211, '/admin/pipeline', 0, '2026-08-22 09:26:58', NULL),
(812, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #212 moved to \"Jobs Waiting Booking\".', 'work_orders', 212, '/admin/pipeline', 0, '2026-08-22 09:28:22', NULL),
(813, 84, 'TASK_ASSIGNED', 'New task assigned', 'Assigned to Bathroom Leak Inspection & Repair at 52 Greenfield Avenue, Unit 12, Birmingham', 'work_orders', 212, '/maintenance/my-tasks', 0, '2026-08-22 10:41:36', NULL),
(814, 84, 'TASK_SCHEDULE_CHANGED', 'Your job schedule has been updated', 'Rescheduled to 2026-08-22 at 09:30 - 11:00', 'work_orders', 212, '/maintenance/calendar', 0, '2026-08-22 10:41:37', NULL),
(815, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #212 moved to \"Jobs\".', 'work_orders', 212, '/admin/pipeline', 0, '2026-08-22 10:42:22', NULL),
(816, 84, 'TASK_SCHEDULE_CHANGED', 'Your job schedule has been updated', 'Rescheduled to 2026-08-23 at 09:30 - 11:00', 'work_orders', 212, '/maintenance/calendar', 0, '2026-08-22 10:43:46', NULL),
(817, 1, 'QUOTE_PHOTOS_SUBMITTED', 'Quote photos/details received', 'Photos uploaded for wqnjjsebqnmwbd by James Anderson at 24 Victoria Road, Flat 3B, London. Work Order moved to Completed Quotes.', 'work_orders', 214, '/admin/quote-requests', 0, '2026-08-27 10:04:22', NULL),
(818, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #213 moved to \"Quotes\".', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-27 10:15:09', NULL),
(819, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #213 moved to \"Completed Jobs\".', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-27 10:16:03', NULL),
(820, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #213 moved to \"Quotes\".', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-27 10:22:52', NULL),
(821, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #213 moved to \"Completed Jobs\".', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-27 10:23:05', NULL),
(822, 1, 'PIPELINE_UPDATE', 'Pipeline Stage Updated', 'Work Order #213 moved to \"Quotes\".', 'work_orders', 213, '/admin/pipeline', 0, '2026-08-27 10:23:22', NULL),
(823, 1, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Bathroom Leak Inspection & Repair\" was marked completed by technician.', 'work_orders', 212, '/admin/pipeline?stage=Completed Jobs', 0, '2026-09-05 11:24:38', NULL),
(824, 75, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Bathroom Leak Inspection & Repair\" was marked completed by technician.', 'work_orders', 212, '/admin/pipeline?stage=Completed Jobs', 0, '2026-09-05 11:24:39', NULL),
(825, 80, 'JOB_COMPLETED', 'Technician task completed', 'Task \"Bathroom Leak Inspection & Repair\" was marked completed by technician.', 'work_orders', 212, '/admin/pipeline?stage=Completed Jobs', 0, '2026-09-05 11:24:39', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `notification_delivery`
--

DROP TABLE IF EXISTS `notification_delivery`;
CREATE TABLE `notification_delivery` (
  `id` bigint NOT NULL,
  `notification_id` bigint DEFAULT NULL,
  `channel` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipient` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `provider` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `provider_message_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attempts` int NOT NULL DEFAULT '0',
  `last_attempt_at` timestamp NULL DEFAULT NULL,
  `sent_at` timestamp NULL DEFAULT NULL,
  `failed_at` timestamp NULL DEFAULT NULL,
  `error_message` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notification_delivery`
--

INSERT INTO `notification_delivery` (`id`, `notification_id`, `channel`, `recipient`, `status`, `provider`, `provider_message_id`, `attempts`, `last_attempt_at`, `sent_at`, `failed_at`, `error_message`, `created_at`, `updated_at`) VALUES
(2, NULL, 'EMAIL', 'test@example.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799403134-113', 1, '2026-08-15 13:10:02', '2026-08-15 13:10:03', NULL, NULL, '2026-08-15 13:10:01', '2026-08-15 13:10:03'),
(3, NULL, 'EMAIL', 'test@example.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799450842-588', 1, '2026-08-15 13:10:49', '2026-08-15 13:10:51', NULL, NULL, '2026-08-15 13:10:49', '2026-08-15 13:10:51'),
(4, NULL, 'EMAIL', 'test@example.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799481764-728', 1, '2026-08-15 13:11:20', '2026-08-15 13:11:21', NULL, NULL, '2026-08-15 13:11:20', '2026-08-15 13:11:21'),
(5, NULL, 'EMAIL', 'test@example.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799522893-727', 1, '2026-08-15 13:12:02', '2026-08-15 13:12:03', NULL, NULL, '2026-08-15 13:12:01', '2026-08-15 13:12:03'),
(6, NULL, 'EMAIL', 'test@example.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799565927-698', 3, '2026-08-15 13:12:45', '2026-08-15 13:12:46', NULL, NULL, '2026-08-15 13:12:37', '2026-08-15 13:12:46'),
(7, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799604467-638', 1, '2026-08-15 13:13:23', '2026-08-15 13:13:24', NULL, NULL, '2026-08-15 13:13:23', '2026-08-15 13:13:24'),
(8, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1786799606431-201', 1, '2026-08-15 13:13:25', '2026-08-15 13:13:26', NULL, NULL, '2026-08-15 13:13:25', '2026-08-15 13:13:26'),
(9, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799620417-357', 1, '2026-08-15 13:13:39', '2026-08-15 13:13:40', NULL, NULL, '2026-08-15 13:13:39', '2026-08-15 13:13:40'),
(10, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1786799622326-192', 1, '2026-08-15 13:13:41', '2026-08-15 13:13:42', NULL, NULL, '2026-08-15 13:13:41', '2026-08-15 13:13:42'),
(11, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799628376-556', 1, '2026-08-15 13:13:47', '2026-08-15 13:13:48', NULL, NULL, '2026-08-15 13:13:47', '2026-08-15 13:13:48'),
(12, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1786799630454-299', 1, '2026-08-15 13:13:49', '2026-08-15 13:13:50', NULL, NULL, '2026-08-15 13:13:49', '2026-08-15 13:13:50'),
(13, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799644432-203', 1, '2026-08-15 13:14:03', '2026-08-15 13:14:04', NULL, NULL, '2026-08-15 13:14:03', '2026-08-15 13:14:04'),
(14, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1786799646416-201', 1, '2026-08-15 13:14:05', '2026-08-15 13:14:06', NULL, NULL, '2026-08-15 13:14:05', '2026-08-15 13:14:06'),
(15, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1786799650617-982', 1, '2026-08-15 13:14:09', '2026-08-15 13:14:10', NULL, NULL, '2026-08-15 13:14:09', '2026-08-15 13:14:10'),
(16, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1786799652564-86', 1, '2026-08-15 13:14:11', '2026-08-15 13:14:12', NULL, NULL, '2026-08-15 13:14:11', '2026-08-15 13:14:12'),
(17, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787036182969-399', 1, '2026-08-18 06:56:22', '2026-08-18 06:56:23', NULL, NULL, '2026-08-18 06:56:22', '2026-08-18 06:56:23'),
(18, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787036183865-378', 1, '2026-08-18 06:56:23', '2026-08-18 06:56:23', NULL, NULL, '2026-08-18 06:56:23', '2026-08-18 06:56:23'),
(21, NULL, 'SMS', '4434343434', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016441774-967', 1, '2026-08-18 08:56:45', '2026-08-18 08:56:46', NULL, NULL, '2026-08-18 08:56:44', '2026-08-18 08:56:46'),
(22, NULL, 'EMAIL', 'bdjx@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016443058-797', 1, '2026-08-18 08:56:46', '2026-08-18 08:56:47', NULL, NULL, '2026-08-18 08:56:46', '2026-08-18 08:56:47'),
(23, NULL, 'SMS', '2736487522', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016444864-219', 1, '2026-08-18 08:56:48', '2026-08-18 08:56:49', NULL, NULL, '2026-08-18 08:56:47', '2026-08-18 08:56:49'),
(24, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016445295-982', 1, '2026-08-18 08:56:48', '2026-08-18 08:56:49', NULL, NULL, '2026-08-18 08:56:48', '2026-08-18 08:56:49'),
(25, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016447271-842', 1, '2026-08-18 08:56:50', '2026-08-18 08:56:51', NULL, NULL, '2026-08-18 08:56:50', '2026-08-18 08:56:51'),
(26, NULL, 'SMS', '4434343434', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016448568-425', 1, '2026-08-18 08:56:51', '2026-08-18 08:56:52', NULL, NULL, '2026-08-18 08:56:51', '2026-08-18 08:56:52'),
(30, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016456896-452', 1, '2026-08-18 08:57:00', '2026-08-18 08:57:01', NULL, NULL, '2026-08-18 08:56:59', '2026-08-18 08:57:01'),
(31, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016458329-550', 1, '2026-08-18 08:57:01', '2026-08-18 08:57:02', NULL, NULL, '2026-08-18 08:57:01', '2026-08-18 08:57:02'),
(32, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016458702-641', 1, '2026-08-18 08:57:02', '2026-08-18 08:57:03', NULL, NULL, '2026-08-18 08:57:01', '2026-08-18 08:57:03'),
(33, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016460107-984', 1, '2026-08-18 08:57:03', '2026-08-18 08:57:04', NULL, NULL, '2026-08-18 08:57:03', '2026-08-18 08:57:04'),
(34, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016462252-773', 1, '2026-08-18 08:57:05', '2026-08-18 08:57:06', NULL, NULL, '2026-08-18 08:57:05', '2026-08-18 08:57:06'),
(35, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016463583-876', 1, '2026-08-18 08:57:06', '2026-08-18 08:57:07', NULL, NULL, '2026-08-18 08:57:06', '2026-08-18 08:57:07'),
(36, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016464050-438', 1, '2026-08-18 08:57:07', '2026-08-18 08:57:08', NULL, NULL, '2026-08-18 08:57:06', '2026-08-18 08:57:08'),
(37, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016465366-850', 1, '2026-08-18 08:57:08', '2026-08-18 08:57:09', NULL, NULL, '2026-08-18 08:57:08', '2026-08-18 08:57:09'),
(38, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016467570-171', 1, '2026-08-18 08:57:10', '2026-08-18 08:57:11', NULL, NULL, '2026-08-18 08:57:10', '2026-08-18 08:57:11'),
(39, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016468837-66', 1, '2026-08-18 08:57:12', '2026-08-18 08:57:13', NULL, NULL, '2026-08-18 08:57:11', '2026-08-18 08:57:13'),
(40, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016469378-803', 1, '2026-08-18 08:57:12', '2026-08-18 08:57:13', NULL, NULL, '2026-08-18 08:57:12', '2026-08-18 08:57:13'),
(41, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016470621-147', 1, '2026-08-18 08:57:14', '2026-08-18 08:57:14', NULL, NULL, '2026-08-18 08:57:13', '2026-08-18 08:57:14'),
(42, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016472884-846', 1, '2026-08-18 08:57:16', '2026-08-18 08:57:17', NULL, NULL, '2026-08-18 08:57:15', '2026-08-18 08:57:17'),
(43, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016474092-544', 1, '2026-08-18 08:57:17', '2026-08-18 08:57:18', NULL, NULL, '2026-08-18 08:57:17', '2026-08-18 08:57:18'),
(44, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016474674-291', 1, '2026-08-18 08:57:18', '2026-08-18 08:57:18', NULL, NULL, '2026-08-18 08:57:17', '2026-08-18 08:57:18'),
(45, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016475873-700', 1, '2026-08-18 08:57:19', '2026-08-18 08:57:20', NULL, NULL, '2026-08-18 08:57:18', '2026-08-18 08:57:20'),
(46, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016478185-917', 1, '2026-08-18 08:57:21', '2026-08-18 08:57:22', NULL, NULL, '2026-08-18 08:57:21', '2026-08-18 08:57:22'),
(47, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016479353-852', 1, '2026-08-18 08:57:22', '2026-08-18 08:57:23', NULL, NULL, '2026-08-18 08:57:22', '2026-08-18 08:57:23'),
(48, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016479992-1', 1, '2026-08-18 08:57:23', '2026-08-18 08:57:24', NULL, NULL, '2026-08-18 08:57:22', '2026-08-18 08:57:24'),
(49, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016481139-167', 1, '2026-08-18 08:57:24', '2026-08-18 08:57:25', NULL, NULL, '2026-08-18 08:57:24', '2026-08-18 08:57:25'),
(52, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016488968-913', 1, '2026-08-18 08:57:32', '2026-08-18 08:57:33', NULL, NULL, '2026-08-18 08:57:31', '2026-08-18 08:57:33'),
(53, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016490535-812', 1, '2026-08-18 08:57:33', '2026-08-18 08:57:34', NULL, NULL, '2026-08-18 08:57:33', '2026-08-18 08:57:34'),
(54, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016490768-743', 1, '2026-08-18 08:57:34', '2026-08-18 08:57:35', NULL, NULL, '2026-08-18 08:57:33', '2026-08-18 08:57:35'),
(55, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016492356-319', 1, '2026-08-18 08:57:35', '2026-08-18 08:57:36', NULL, NULL, '2026-08-18 08:57:35', '2026-08-18 08:57:36'),
(56, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016495954-641', 1, '2026-08-18 08:57:39', '2026-08-18 08:57:40', NULL, NULL, '2026-08-18 08:57:38', '2026-08-18 08:57:40'),
(57, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016497787-518', 1, '2026-08-18 08:57:41', '2026-08-18 08:57:42', NULL, NULL, '2026-08-18 08:57:40', '2026-08-18 08:57:42'),
(58, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016501382-52', 1, '2026-08-18 08:57:44', '2026-08-18 08:57:45', NULL, NULL, '2026-08-18 08:57:44', '2026-08-18 08:57:45'),
(59, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016503206-874', 1, '2026-08-18 08:57:46', '2026-08-18 08:57:47', NULL, NULL, '2026-08-18 08:57:46', '2026-08-18 08:57:47'),
(60, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016506834-616', 1, '2026-08-18 08:57:50', '2026-08-18 08:57:51', NULL, NULL, '2026-08-18 08:57:49', '2026-08-18 08:57:51'),
(61, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016508656-25', 1, '2026-08-18 08:57:52', '2026-08-18 08:57:52', NULL, NULL, '2026-08-18 08:57:51', '2026-08-18 08:57:52'),
(64, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016520144-536', 1, '2026-08-18 08:58:03', '2026-08-18 08:58:04', NULL, NULL, '2026-08-18 08:58:03', '2026-08-18 08:58:04'),
(65, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016521930-507', 1, '2026-08-18 08:58:05', '2026-08-18 08:58:06', NULL, NULL, '2026-08-18 08:58:04', '2026-08-18 08:58:06'),
(66, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016525448-264', 1, '2026-08-18 08:58:08', '2026-08-18 08:58:09', NULL, NULL, '2026-08-18 08:58:08', '2026-08-18 08:58:09'),
(67, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016527369-300', 1, '2026-08-18 08:58:10', '2026-08-18 08:58:11', NULL, NULL, '2026-08-18 08:58:10', '2026-08-18 08:58:11'),
(68, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016530876-747', 1, '2026-08-18 08:58:14', '2026-08-18 08:58:15', NULL, NULL, '2026-08-18 08:58:13', '2026-08-18 08:58:15'),
(69, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016532663-614', 1, '2026-08-18 08:58:16', '2026-08-18 08:58:16', NULL, NULL, '2026-08-18 08:58:15', '2026-08-18 08:58:16'),
(71, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016542418-66', 1, '2026-08-18 08:58:25', '2026-08-18 08:58:26', NULL, NULL, '2026-08-18 08:58:25', '2026-08-18 08:58:26'),
(72, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016544235-67', 1, '2026-08-18 08:58:27', '2026-08-18 08:58:28', NULL, NULL, '2026-08-18 08:58:27', '2026-08-18 08:58:28'),
(73, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016547806-170', 1, '2026-08-18 08:58:31', '2026-08-18 08:58:32', NULL, NULL, '2026-08-18 08:58:30', '2026-08-18 08:58:32'),
(74, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016549635-99', 1, '2026-08-18 08:58:32', '2026-08-18 08:58:33', NULL, NULL, '2026-08-18 08:58:32', '2026-08-18 08:58:33'),
(75, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016553211-321', 1, '2026-08-18 08:58:36', '2026-08-18 08:58:37', NULL, NULL, '2026-08-18 08:58:36', '2026-08-18 08:58:37'),
(76, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016555036-227', 1, '2026-08-18 08:58:38', '2026-08-18 08:58:39', NULL, NULL, '2026-08-18 08:58:37', '2026-08-18 08:58:39'),
(78, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016564640-34', 1, '2026-08-18 08:58:48', '2026-08-18 08:58:48', NULL, NULL, '2026-08-18 08:58:47', '2026-08-18 08:58:48'),
(79, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016566422-627', 1, '2026-08-18 08:58:49', '2026-08-18 08:58:50', NULL, NULL, '2026-08-18 08:58:49', '2026-08-18 08:58:50'),
(80, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016569890-507', 1, '2026-08-18 08:58:53', '2026-08-18 08:58:54', NULL, NULL, '2026-08-18 08:58:52', '2026-08-18 08:58:54'),
(81, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016571660-920', 1, '2026-08-18 08:58:55', '2026-08-18 08:58:55', NULL, NULL, '2026-08-18 08:58:54', '2026-08-18 08:58:55'),
(82, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016575130-535', 1, '2026-08-18 08:58:58', '2026-08-18 08:58:59', NULL, NULL, '2026-08-18 08:58:58', '2026-08-18 08:58:59'),
(83, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016576909-289', 1, '2026-08-18 08:59:00', '2026-08-18 08:59:01', NULL, NULL, '2026-08-18 08:58:59', '2026-08-18 08:59:01'),
(84, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016580377-181', 1, '2026-08-18 08:59:03', '2026-08-18 08:59:04', NULL, NULL, '2026-08-18 08:59:03', '2026-08-18 08:59:04'),
(85, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016582146-244', 1, '2026-08-18 08:59:05', '2026-08-18 08:59:06', NULL, NULL, '2026-08-18 08:59:05', '2026-08-18 08:59:06'),
(88, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787016593661-345', 1, '2026-08-18 08:59:17', '2026-08-18 08:59:17', NULL, NULL, '2026-08-18 08:59:16', '2026-08-18 08:59:17'),
(89, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787016595480-474', 1, '2026-08-18 08:59:18', '2026-08-18 08:59:19', NULL, NULL, '2026-08-18 08:59:18', '2026-08-18 08:59:19'),
(90, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787017800401-229', 1, '2026-08-18 09:19:23', '2026-08-18 09:19:24', NULL, NULL, '2026-08-18 09:19:23', '2026-08-18 09:19:24'),
(91, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787017802247-139', 1, '2026-08-18 09:19:25', '2026-08-18 09:19:26', NULL, NULL, '2026-08-18 09:19:25', '2026-08-18 09:19:26'),
(92, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787017807267-497', 1, '2026-08-18 09:19:30', '2026-08-18 09:19:31', NULL, NULL, '2026-08-18 09:19:30', '2026-08-18 09:19:31'),
(93, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787017809069-456', 1, '2026-08-18 09:19:32', '2026-08-18 09:19:33', NULL, NULL, '2026-08-18 09:19:31', '2026-08-18 09:19:33'),
(94, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787017868332-437', 1, '2026-08-18 09:20:31', '2026-08-18 09:20:32', NULL, NULL, '2026-08-18 09:20:31', '2026-08-18 09:20:32'),
(95, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787017870136-655', 1, '2026-08-18 09:20:33', '2026-08-18 09:20:34', NULL, NULL, '2026-08-18 09:20:33', '2026-08-18 09:20:34'),
(96, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787017873680-325', 1, '2026-08-18 09:20:36', '2026-08-18 09:20:37', NULL, NULL, '2026-08-18 09:20:36', '2026-08-18 09:20:37'),
(97, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787017875497-123', 1, '2026-08-18 09:20:38', '2026-08-18 09:20:39', NULL, NULL, '2026-08-18 09:20:38', '2026-08-18 09:20:39'),
(98, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787023988283-285', 1, '2026-08-18 11:02:31', '2026-08-18 11:02:32', NULL, NULL, '2026-08-18 11:02:30', '2026-08-18 11:02:32'),
(99, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787023990100-670', 1, '2026-08-18 11:02:33', '2026-08-18 11:02:34', NULL, NULL, '2026-08-18 11:02:32', '2026-08-18 11:02:34'),
(100, NULL, 'SMS', '0123456789', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787025175107-532', 1, '2026-08-18 11:22:18', '2026-08-18 11:22:19', NULL, NULL, '2026-08-18 11:22:17', '2026-08-18 11:22:19'),
(101, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787027805945-581', 1, '2026-08-18 12:06:08', '2026-08-18 12:06:09', NULL, NULL, '2026-08-18 12:06:08', '2026-08-18 12:06:09'),
(102, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787027807811-486', 1, '2026-08-18 12:06:10', '2026-08-18 12:06:11', NULL, NULL, '2026-08-18 12:06:10', '2026-08-18 12:06:11'),
(103, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787027812675-743', 1, '2026-08-18 12:06:15', '2026-08-18 12:06:16', NULL, NULL, '2026-08-18 12:06:15', '2026-08-18 12:06:16'),
(104, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787027814525-452', 1, '2026-08-18 12:06:17', '2026-08-18 12:06:18', NULL, NULL, '2026-08-18 12:06:16', '2026-08-18 12:06:18'),
(105, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787027822164-351', 1, '2026-08-18 12:06:25', '2026-08-18 12:06:26', NULL, NULL, '2026-08-18 12:06:24', '2026-08-18 12:06:26'),
(106, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787027824018-433', 1, '2026-08-18 12:06:26', '2026-08-18 12:06:27', NULL, NULL, '2026-08-18 12:06:26', '2026-08-18 12:06:27'),
(107, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787027920999-130', 1, '2026-08-18 12:08:03', '2026-08-18 12:08:04', NULL, NULL, '2026-08-18 12:08:03', '2026-08-18 12:08:04'),
(108, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787027922849-165', 1, '2026-08-18 12:08:05', '2026-08-18 12:08:06', NULL, NULL, '2026-08-18 12:08:05', '2026-08-18 12:08:06'),
(109, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787027927986-467', 1, '2026-08-18 12:08:10', '2026-08-18 12:08:11', NULL, NULL, '2026-08-18 12:08:10', '2026-08-18 12:08:11'),
(110, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787027929830-567', 1, '2026-08-18 12:08:12', '2026-08-18 12:08:13', NULL, NULL, '2026-08-18 12:08:12', '2026-08-18 12:08:13'),
(111, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787027937322-589', 1, '2026-08-18 12:08:20', '2026-08-18 12:08:21', NULL, NULL, '2026-08-18 12:08:19', '2026-08-18 12:08:21'),
(112, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787027939151-961', 1, '2026-08-18 12:08:22', '2026-08-18 12:08:24', NULL, NULL, '2026-08-18 12:08:21', '2026-08-18 12:08:24'),
(113, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028019440-112', 1, '2026-08-18 12:09:42', '2026-08-18 12:09:43', NULL, NULL, '2026-08-18 12:09:41', '2026-08-18 12:09:43'),
(114, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028021227-11', 1, '2026-08-18 12:09:44', '2026-08-18 12:09:45', NULL, NULL, '2026-08-18 12:09:43', '2026-08-18 12:09:45'),
(115, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028025950-629', 1, '2026-08-18 12:09:48', '2026-08-18 12:09:49', NULL, NULL, '2026-08-18 12:09:48', '2026-08-18 12:09:49'),
(116, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028027881-66', 1, '2026-08-18 12:09:50', '2026-08-18 12:09:51', NULL, NULL, '2026-08-18 12:09:50', '2026-08-18 12:09:51'),
(117, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028036817-718', 1, '2026-08-18 12:09:59', '2026-08-18 12:10:00', NULL, NULL, '2026-08-18 12:09:59', '2026-08-18 12:10:00'),
(118, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028038637-15', 1, '2026-08-18 12:10:01', '2026-08-18 12:10:02', NULL, NULL, '2026-08-18 12:10:01', '2026-08-18 12:10:02'),
(119, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028158527-997', 1, '2026-08-18 12:12:01', '2026-08-18 12:12:02', NULL, NULL, '2026-08-18 12:12:00', '2026-08-18 12:12:02'),
(120, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028160368-688', 1, '2026-08-18 12:12:03', '2026-08-18 12:12:04', NULL, NULL, '2026-08-18 12:12:02', '2026-08-18 12:12:04'),
(121, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028165026-509', 1, '2026-08-18 12:12:07', '2026-08-18 12:12:08', NULL, NULL, '2026-08-18 12:12:07', '2026-08-18 12:12:08'),
(122, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028166836-750', 1, '2026-08-18 12:12:09', '2026-08-18 12:12:10', NULL, NULL, '2026-08-18 12:12:09', '2026-08-18 12:12:10'),
(123, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028174365-703', 1, '2026-08-18 12:12:17', '2026-08-18 12:12:18', NULL, NULL, '2026-08-18 12:12:16', '2026-08-18 12:12:18'),
(124, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028176183-967', 1, '2026-08-18 12:12:19', '2026-08-18 12:12:20', NULL, NULL, '2026-08-18 12:12:18', '2026-08-18 12:12:20'),
(125, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028190437-990', 1, '2026-08-18 12:12:33', '2026-08-18 12:12:34', NULL, NULL, '2026-08-18 12:12:32', '2026-08-18 12:12:34'),
(126, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028192273-13', 1, '2026-08-18 12:12:35', '2026-08-18 12:12:36', NULL, NULL, '2026-08-18 12:12:34', '2026-08-18 12:12:36'),
(127, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028225333-969', 1, '2026-08-18 12:13:08', '2026-08-18 12:13:09', NULL, NULL, '2026-08-18 12:13:07', '2026-08-18 12:13:09'),
(128, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028227152-855', 1, '2026-08-18 12:13:10', '2026-08-18 12:13:11', NULL, NULL, '2026-08-18 12:13:09', '2026-08-18 12:13:11'),
(129, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028271180-628', 1, '2026-08-18 12:13:54', '2026-08-18 12:13:55', NULL, NULL, '2026-08-18 12:13:53', '2026-08-18 12:13:55'),
(130, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028273012-593', 1, '2026-08-18 12:13:55', '2026-08-18 12:13:56', NULL, NULL, '2026-08-18 12:13:55', '2026-08-18 12:13:56'),
(131, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028342565-47', 1, '2026-08-18 12:15:05', '2026-08-18 12:15:06', NULL, NULL, '2026-08-18 12:15:05', '2026-08-18 12:15:06'),
(132, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028344416-851', 1, '2026-08-18 12:15:07', '2026-08-18 12:15:08', NULL, NULL, '2026-08-18 12:15:06', '2026-08-18 12:15:08'),
(133, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028358503-713', 1, '2026-08-18 12:15:21', '2026-08-18 12:15:22', NULL, NULL, '2026-08-18 12:15:20', '2026-08-18 12:15:22'),
(134, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028360372-914', 1, '2026-08-18 12:15:23', '2026-08-18 12:15:24', NULL, NULL, '2026-08-18 12:15:22', '2026-08-18 12:15:24'),
(135, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028367742-417', 1, '2026-08-18 12:15:30', '2026-08-18 12:15:31', NULL, NULL, '2026-08-18 12:15:30', '2026-08-18 12:15:31'),
(136, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028369573-601', 1, '2026-08-18 12:15:32', '2026-08-18 12:15:33', NULL, NULL, '2026-08-18 12:15:32', '2026-08-18 12:15:33'),
(137, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028384871-677', 1, '2026-08-18 12:15:47', '2026-08-18 12:15:48', NULL, NULL, '2026-08-18 12:15:47', '2026-08-18 12:15:48'),
(138, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028386683-454', 1, '2026-08-18 12:15:49', '2026-08-18 12:15:50', NULL, NULL, '2026-08-18 12:15:49', '2026-08-18 12:15:50'),
(139, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028392191-855', 1, '2026-08-18 12:15:55', '2026-08-18 12:15:56', NULL, NULL, '2026-08-18 12:15:54', '2026-08-18 12:15:56'),
(140, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028393996-35', 1, '2026-08-18 12:15:56', '2026-08-18 12:15:57', NULL, NULL, '2026-08-18 12:15:56', '2026-08-18 12:15:57'),
(141, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787028399958-337', 1, '2026-08-18 12:16:02', '2026-08-18 12:16:03', NULL, NULL, '2026-08-18 12:16:02', '2026-08-18 12:16:03'),
(142, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787028401767-502', 1, '2026-08-18 12:16:04', '2026-08-18 12:16:05', NULL, NULL, '2026-08-18 12:16:04', '2026-08-18 12:16:05'),
(143, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787029733865-323', 1, '2026-08-18 12:38:16', '2026-08-18 12:38:17', NULL, NULL, '2026-08-18 12:38:16', '2026-08-18 12:38:17'),
(144, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_PROVIDER', 'dev-sms-1787029735714-638', 1, '2026-08-18 12:38:18', '2026-08-18 12:38:19', NULL, NULL, '2026-08-18 12:38:18', '2026-08-18 12:38:19'),
(145, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035150227-278', 1, '2026-08-18 14:08:32', '2026-08-18 14:08:33', NULL, NULL, '2026-08-18 14:08:32', '2026-08-18 14:08:33'),
(146, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035151831-833', 1, '2026-08-18 14:08:34', '2026-08-18 14:08:35', NULL, NULL, '2026-08-18 14:08:34', '2026-08-18 14:08:35'),
(147, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035157162-922', 1, '2026-08-18 14:08:39', '2026-08-18 14:08:40', NULL, NULL, '2026-08-18 14:08:39', '2026-08-18 14:08:40'),
(148, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035158863-440', 1, '2026-08-18 14:08:41', '2026-08-18 14:08:42', NULL, NULL, '2026-08-18 14:08:41', '2026-08-18 14:08:42'),
(149, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035166300-68', 1, '2026-08-18 14:08:48', '2026-08-18 14:08:49', NULL, NULL, '2026-08-18 14:08:48', '2026-08-18 14:08:49'),
(150, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035168043-629', 1, '2026-08-18 14:08:50', '2026-08-18 14:08:51', NULL, NULL, '2026-08-18 14:08:50', '2026-08-18 14:08:51'),
(151, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035216815-781', 1, '2026-08-18 14:09:39', '2026-08-18 14:09:40', NULL, NULL, '2026-08-18 14:09:39', '2026-08-18 14:09:40'),
(152, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035218389-124', 1, '2026-08-18 14:09:41', '2026-08-18 14:09:41', NULL, NULL, '2026-08-18 14:09:40', '2026-08-18 14:09:41'),
(153, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035223804-329', 1, '2026-08-18 14:09:46', '2026-08-18 14:09:47', NULL, NULL, '2026-08-18 14:09:45', '2026-08-18 14:09:47'),
(154, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035225477-681', 1, '2026-08-18 14:09:48', '2026-08-18 14:09:49', NULL, NULL, '2026-08-18 14:09:47', '2026-08-18 14:09:49'),
(155, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035232789-679', 1, '2026-08-18 14:09:55', '2026-08-18 14:09:56', NULL, NULL, '2026-08-18 14:09:54', '2026-08-18 14:09:56'),
(156, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035234364-253', 1, '2026-08-18 14:09:57', '2026-08-18 14:09:57', NULL, NULL, '2026-08-18 14:09:56', '2026-08-18 14:09:57'),
(157, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035250116-656', 1, '2026-08-18 14:10:12', '2026-08-18 14:10:13', NULL, NULL, '2026-08-18 14:10:12', '2026-08-18 14:10:13'),
(158, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035251744-109', 1, '2026-08-18 14:10:14', '2026-08-18 14:10:15', NULL, NULL, '2026-08-18 14:10:14', '2026-08-18 14:10:15'),
(159, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035311524-807', 1, '2026-08-18 14:11:14', '2026-08-18 14:11:15', NULL, NULL, '2026-08-18 14:11:13', '2026-08-18 14:11:15'),
(160, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035313151-415', 1, '2026-08-18 14:11:15', '2026-08-18 14:11:16', NULL, NULL, '2026-08-18 14:11:15', '2026-08-18 14:11:16'),
(161, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035327335-687', 1, '2026-08-18 14:11:29', '2026-08-18 14:11:30', NULL, NULL, '2026-08-18 14:11:29', '2026-08-18 14:11:30'),
(162, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035329007-861', 1, '2026-08-18 14:11:31', '2026-08-18 14:11:32', NULL, NULL, '2026-08-18 14:11:31', '2026-08-18 14:11:32'),
(163, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035336500-155', 1, '2026-08-18 14:11:39', '2026-08-18 14:11:40', NULL, NULL, '2026-08-18 14:11:38', '2026-08-18 14:11:40'),
(164, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035338104-609', 1, '2026-08-18 14:11:40', '2026-08-18 14:11:41', NULL, NULL, '2026-08-18 14:11:40', '2026-08-18 14:11:41'),
(165, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035353746-105', 1, '2026-08-18 14:11:56', '2026-08-18 14:11:57', NULL, NULL, '2026-08-18 14:11:55', '2026-08-18 14:11:57'),
(166, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035355367-525', 1, '2026-08-18 14:11:58', '2026-08-18 14:11:58', NULL, NULL, '2026-08-18 14:11:57', '2026-08-18 14:11:58'),
(167, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035361397-521', 1, '2026-08-18 14:12:04', '2026-08-18 14:12:04', NULL, NULL, '2026-08-18 14:12:03', '2026-08-18 14:12:04'),
(168, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035363022-139', 1, '2026-08-18 14:12:05', '2026-08-18 14:12:06', NULL, NULL, '2026-08-18 14:12:05', '2026-08-18 14:12:06'),
(169, NULL, 'EMAIL', 'webhook@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787035370799-904', 1, '2026-08-18 14:12:13', '2026-08-18 14:12:14', NULL, NULL, '2026-08-18 14:12:12', '2026-08-18 14:12:14'),
(170, NULL, 'SMS', '+1 800-WEB-HOOK', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787035372453-90', 1, '2026-08-18 14:12:15', '2026-08-18 14:12:15', NULL, NULL, '2026-08-18 14:12:14', '2026-08-18 14:12:15'),
(171, NULL, 'EMAIL', 'david@tenant.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787096672450-910', 1, '2026-08-19 07:13:54', '2026-08-19 07:13:55', NULL, NULL, '2026-08-19 07:13:53', '2026-08-19 07:13:55'),
(172, NULL, 'SMS', '+447911122233', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787096674044-576', 1, '2026-08-19 07:13:56', '2026-08-19 07:13:56', NULL, NULL, '2026-08-19 07:13:55', '2026-08-19 07:13:56'),
(173, NULL, 'EMAIL', 'manager-1787096667221@propertygroup.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787096681405-883', 1, '2026-08-19 07:14:03', '2026-08-19 07:14:04', NULL, NULL, '2026-08-19 07:14:02', '2026-08-19 07:14:04'),
(174, NULL, 'EMAIL', 'sarah.jones@example.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787102873594-965', 1, '2026-08-19 08:57:15', '2026-08-19 08:57:16', NULL, NULL, '2026-08-19 08:57:14', '2026-08-19 08:57:16'),
(175, NULL, 'SMS', '+447911999888', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787102875248-564', 1, '2026-08-19 08:57:17', '2026-08-19 08:57:17', NULL, NULL, '2026-08-19 08:57:16', '2026-08-19 08:57:17'),
(176, NULL, 'EMAIL', 'mark.smith@example.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787102881081-432', 1, '2026-08-19 08:57:22', '2026-08-19 08:57:23', NULL, NULL, '2026-08-19 08:57:22', '2026-08-19 08:57:23'),
(177, NULL, 'SMS', '+447911777666', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787102882849-130', 1, '2026-08-19 08:57:24', '2026-08-19 08:57:25', NULL, NULL, '2026-08-19 08:57:24', '2026-08-19 08:57:25'),
(178, NULL, 'SMS', '1234567567', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787206731081-982', 1, '2026-08-20 06:18:50', '2026-08-20 06:18:51', NULL, NULL, '2026-08-20 06:18:50', '2026-08-20 06:18:51'),
(179, NULL, 'SMS', '1234567567', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787206945019-65', 1, '2026-08-20 06:22:24', '2026-08-20 06:22:25', NULL, NULL, '2026-08-20 06:22:24', '2026-08-20 06:22:25'),
(180, NULL, 'EMAIL', 'david@tenant.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787215873340-796', 1, '2026-08-20 08:51:12', '2026-08-20 08:51:13', NULL, NULL, '2026-08-20 08:51:12', '2026-08-20 08:51:13'),
(181, NULL, 'SMS', '+447911122233', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787215874034-412', 1, '2026-08-20 08:51:13', '2026-08-20 08:51:14', NULL, NULL, '2026-08-20 08:51:13', '2026-08-20 08:51:14'),
(182, NULL, 'EMAIL', 'dresident@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787293667552-770', 1, '2026-08-21 06:27:46', '2026-08-21 06:27:47', NULL, NULL, '2026-08-21 06:27:46', '2026-08-21 06:27:47'),
(183, NULL, 'SMS', '6134679854', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787293668247-60', 1, '2026-08-21 06:27:47', '2026-08-21 06:27:48', NULL, NULL, '2026-08-21 06:27:47', '2026-08-21 06:27:48'),
(184, NULL, 'EMAIL', 'dresident@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787295880394-775', 1, '2026-08-21 07:04:39', '2026-08-21 07:04:40', NULL, NULL, '2026-08-21 07:04:39', '2026-08-21 07:04:40'),
(185, NULL, 'SMS', '6134679854', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787295881096-990', 1, '2026-08-21 07:04:40', '2026-08-21 07:04:41', NULL, NULL, '2026-08-21 07:04:40', '2026-08-21 07:04:41'),
(186, NULL, 'EMAIL', 'demores@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787297109671-240', 1, '2026-08-21 07:25:09', '2026-08-21 07:25:09', NULL, NULL, '2026-08-21 07:25:08', '2026-08-21 07:25:09'),
(187, NULL, 'SMS', '32146545', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787297110363-605', 1, '2026-08-21 07:25:09', '2026-08-21 07:25:10', NULL, NULL, '2026-08-21 07:25:09', '2026-08-21 07:25:10'),
(188, NULL, 'EMAIL', 'demoresident@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787301789248-374', 1, '2026-08-21 08:43:08', '2026-08-21 08:43:09', NULL, NULL, '2026-08-21 08:43:08', '2026-08-21 08:43:09'),
(189, NULL, 'SMS', '9632587412', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787301789568-527', 1, '2026-08-21 08:43:09', '2026-08-21 08:43:09', NULL, NULL, '2026-08-21 08:43:09', '2026-08-21 08:43:09'),
(190, NULL, 'EMAIL', 'demoresident@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787305365274-579', 1, '2026-08-21 09:42:44', '2026-08-21 09:42:45', NULL, NULL, '2026-08-21 09:42:44', '2026-08-21 09:42:45'),
(191, NULL, 'SMS', '9632587412', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787305365594-242', 1, '2026-08-21 09:42:45', '2026-08-21 09:42:45', NULL, NULL, '2026-08-21 09:42:45', '2026-08-21 09:42:45'),
(192, NULL, 'EMAIL', 'demoresident@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787306089335-911', 1, '2026-08-21 09:54:48', '2026-08-21 09:54:49', NULL, NULL, '2026-08-21 09:54:48', '2026-08-21 09:54:49'),
(193, NULL, 'SMS', '9632587412', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787306089663-965', 1, '2026-08-21 09:54:49', '2026-08-21 09:54:49', NULL, NULL, '2026-08-21 09:54:49', '2026-08-21 09:54:49'),
(194, NULL, 'EMAIL', 'mresident@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787306821114-550', 1, '2026-08-21 10:07:00', '2026-08-21 10:07:01', NULL, NULL, '2026-08-21 10:07:00', '2026-08-21 10:07:01'),
(195, NULL, 'SMS', '9632587410', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787306821815-94', 1, '2026-08-21 10:07:01', '2026-08-21 10:07:01', NULL, NULL, '2026-08-21 10:07:01', '2026-08-21 10:07:01'),
(196, NULL, 'EMAIL', 'admin@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787310792997-210', 1, '2026-08-21 11:13:12', '2026-08-21 11:13:13', NULL, NULL, '2026-08-21 11:13:12', '2026-08-21 11:13:13'),
(197, NULL, 'EMAIL', 'mresident@gmail.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787312234573-530', 1, '2026-08-21 11:37:14', '2026-08-21 11:37:14', NULL, NULL, '2026-08-21 11:37:14', '2026-08-21 11:37:14'),
(198, NULL, 'SMS', '9632587410', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787312234889-382', 1, '2026-08-21 11:37:14', '2026-08-21 11:37:14', NULL, NULL, '2026-08-21 11:37:14', '2026-08-21 11:37:14'),
(199, NULL, 'EMAIL', 'admin@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787313821330-993', 1, '2026-08-21 12:03:40', '2026-08-21 12:03:41', NULL, NULL, '2026-08-21 12:03:40', '2026-08-21 12:03:41'),
(200, NULL, 'EMAIL', 'james@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787382043371-525', 1, '2026-08-22 07:00:42', '2026-08-22 07:00:43', NULL, NULL, '2026-08-22 07:00:42', '2026-08-22 07:00:43'),
(201, NULL, 'SMS', '+44 7700 900321', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787382043694-471', 1, '2026-08-22 07:00:43', '2026-08-22 07:00:43', NULL, NULL, '2026-08-22 07:00:43', '2026-08-22 07:00:43'),
(202, NULL, 'EMAIL', 'michael@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787382159843-945', 1, '2026-08-22 07:02:39', '2026-08-22 07:02:39', NULL, NULL, '2026-08-22 07:02:39', '2026-08-22 07:02:39'),
(203, NULL, 'SMS', '+44 7700 900789', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787382160160-316', 1, '2026-08-22 07:02:39', '2026-08-22 07:02:40', NULL, NULL, '2026-08-22 07:02:39', '2026-08-22 07:02:40'),
(204, NULL, 'EMAIL', 'emily@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787382777415-917', 1, '2026-08-22 07:12:56', '2026-08-22 07:12:57', NULL, NULL, '2026-08-22 07:12:56', '2026-08-22 07:12:57'),
(205, NULL, 'SMS', '+44 7700 900654', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787382777740-696', 1, '2026-08-22 07:12:57', '2026-08-22 07:12:57', NULL, NULL, '2026-08-22 07:12:57', '2026-08-22 07:12:57'),
(206, NULL, 'EMAIL', 'admin@nexusfms.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787383237693-114', 1, '2026-08-22 07:20:37', '2026-08-22 07:20:37', NULL, NULL, '2026-08-22 07:20:37', '2026-08-22 07:20:37'),
(207, NULL, 'EMAIL', 'michael@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787395343019-726', 1, '2026-08-22 10:42:22', '2026-08-22 10:42:23', NULL, NULL, '2026-08-22 10:42:22', '2026-08-22 10:42:23'),
(208, NULL, 'SMS', '+44 7700 900789', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787395343343-740', 1, '2026-08-22 10:42:23', '2026-08-22 10:42:23', NULL, NULL, '2026-08-22 10:42:23', '2026-08-22 10:42:23'),
(209, NULL, 'EMAIL', 'james@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787641705895-506', 1, '2026-08-25 07:08:25', '2026-08-25 07:08:25', NULL, NULL, '2026-08-25 07:08:25', '2026-08-25 07:08:25'),
(210, NULL, 'SMS', '+44 7700 900321', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787641706603-682', 1, '2026-08-25 07:08:26', '2026-08-25 07:08:26', NULL, NULL, '2026-08-25 07:08:26', '2026-08-25 07:08:26'),
(211, NULL, 'EMAIL', 'michael@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787645305894-867', 1, '2026-08-25 08:08:25', '2026-08-25 08:08:25', NULL, NULL, '2026-08-25 08:08:25', '2026-08-25 08:08:25'),
(212, NULL, 'SMS', '+44 7700 900789', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787645306598-232', 1, '2026-08-25 08:08:26', '2026-08-25 08:08:26', NULL, NULL, '2026-08-25 08:08:26', '2026-08-25 08:08:26'),
(213, NULL, 'EMAIL', 'james@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787900906052-418', 1, '2026-08-28 07:08:25', '2026-08-28 07:08:26', NULL, NULL, '2026-08-28 07:08:25', '2026-08-28 07:08:26'),
(214, NULL, 'SMS', '+44 7700 900321', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787900906372-636', 1, '2026-08-28 07:08:26', '2026-08-28 07:08:26', NULL, NULL, '2026-08-28 07:08:26', '2026-08-28 07:08:26'),
(215, NULL, 'EMAIL', 'michael@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1787904506048-175', 1, '2026-08-28 08:08:25', '2026-08-28 08:08:26', NULL, NULL, '2026-08-28 08:08:25', '2026-08-28 08:08:26'),
(216, NULL, 'SMS', '+44 7700 900789', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1787904506360-349', 1, '2026-08-28 08:08:26', '2026-08-28 08:08:26', NULL, NULL, '2026-08-28 08:08:26', '2026-08-28 08:08:26'),
(217, NULL, 'EMAIL', 'james@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1788084507496-342', 1, '2026-08-30 10:08:26', '2026-08-30 10:08:27', NULL, NULL, '2026-08-30 10:08:26', '2026-08-30 10:08:27'),
(218, NULL, 'SMS', '+44 7700 900321', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1788084508190-551', 1, '2026-08-30 10:08:27', '2026-08-30 10:08:28', NULL, NULL, '2026-08-30 10:08:27', '2026-08-30 10:08:28'),
(219, NULL, 'EMAIL', 'james@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1788160107764-936', 1, '2026-08-31 07:08:27', '2026-08-31 07:08:27', NULL, NULL, '2026-08-31 07:08:27', '2026-08-31 07:08:27'),
(220, NULL, 'SMS', '+44 7700 900321', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1788160108458-959', 1, '2026-08-31 07:08:28', '2026-08-31 07:08:28', NULL, NULL, '2026-08-31 07:08:27', '2026-08-31 07:08:28'),
(221, NULL, 'EMAIL', 'michael@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1788163707750-523', 1, '2026-08-31 08:08:27', '2026-08-31 08:08:27', NULL, NULL, '2026-08-31 08:08:27', '2026-08-31 08:08:27'),
(222, NULL, 'SMS', '+44 7700 900789', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1788163708440-507', 1, '2026-08-31 08:08:28', '2026-08-31 08:08:28', NULL, NULL, '2026-08-31 08:08:27', '2026-08-31 08:08:28'),
(223, NULL, 'EMAIL', 'james@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1788343708416-107', 1, '2026-09-02 10:08:27', '2026-09-02 10:08:28', NULL, NULL, '2026-09-02 10:08:27', '2026-09-02 10:08:28'),
(224, NULL, 'SMS', '+44 7700 900321', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1788343709113-312', 1, '2026-09-02 10:08:28', '2026-09-02 10:08:29', NULL, NULL, '2026-09-02 10:08:28', '2026-09-02 10:08:29'),
(225, NULL, 'EMAIL', 'james@email.com', 'SENT', 'DEVELOPMENT_EMAIL_PROVIDER', 'dev-email-1788602909260-781', 1, '2026-09-05 10:08:28', '2026-09-05 10:08:29', NULL, NULL, '2026-09-05 10:08:28', '2026-09-05 10:08:29'),
(226, NULL, 'SMS', '+44 7700 900321', 'SENT', 'DEVELOPMENT_SMS_SIMULATOR', 'dev-sms-1788602909945-301', 1, '2026-09-05 10:08:29', '2026-09-05 10:08:30', NULL, NULL, '2026-09-05 10:08:29', '2026-09-05 10:08:30');

-- --------------------------------------------------------

--
-- Table structure for table `quote_requests`
--

DROP TABLE IF EXISTS `quote_requests`;
CREATE TABLE `quote_requests` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `secure_token` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `photo_instructions` text COLLATE utf8mb4_unicode_ci,
  `max_photos` int NOT NULL DEFAULT '5',
  `status` enum('PHOTO_REQUEST_PENDING','PENDING','SUBMITTED','COMPLETED','EXPIRED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `expires_at` datetime NOT NULL,
  `resident_description_report` text COLLATE utf8mb4_unicode_ci,
  `submitted_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `last_photo_reminder_at` datetime DEFAULT NULL,
  `photo_reminder_count` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `quote_requests`
--

INSERT INTO `quote_requests` (`id`, `work_order_id`, `secure_token`, `photo_instructions`, `max_photos`, `status`, `expires_at`, `resident_description_report`, `submitted_at`, `created_at`, `updated_at`, `last_photo_reminder_at`, `photo_reminder_count`) VALUES
(89, 211, 'c6fc493f9badc7962d04713967fb3e49be478d088cbd6a490668d60c03891ba4', NULL, 5, 'PENDING', '2026-08-29 07:00:43', NULL, NULL, '2026-08-22 07:00:42', '2026-08-31 07:08:26', '2026-08-31 07:08:26', 3),
(90, 212, 'c3d4bdfb00bcb9eb842fe0ca6cf7e5d1148ee7eaeef824ea6e34ae52f4df66e4', NULL, 5, 'COMPLETED', '2026-08-29 07:02:39', 'checking water leakaging kichen', '2026-08-22 07:15:39', '2026-08-22 07:02:39', '2026-08-22 07:15:39', NULL, 0),
(91, 213, 'eaed155ed508c3d5054391ab43a8127329b8743f0b6ca4b4a7ff6c88278d872f', NULL, 5, 'COMPLETED', '2026-08-29 07:12:57', 'Check system filters ac', '2026-08-22 07:15:14', '2026-08-22 07:12:56', '2026-08-22 07:15:14', NULL, 0),
(92, 214, 'tok_17b35d52cae0e21607ae12681f48cdb2', 'Please upload clear photos showing the issue, damage area, and serial plate if relevant.', 5, 'COMPLETED', '2026-09-03 10:04:00', NULL, '2026-08-27 10:04:21', '2026-08-27 10:04:00', '2026-08-27 10:04:21', NULL, 0);

-- --------------------------------------------------------

--
-- Table structure for table `residents`
--

DROP TABLE IF EXISTS `residents`;
CREATE TABLE `residents` (
  `id` bigint NOT NULL,
  `full_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `document_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `residents`
--

INSERT INTO `residents` (`id`, `full_name`, `phone`, `email`, `address`, `notes`, `created_at`, `updated_at`, `document_url`, `avatar_url`) VALUES
(46, 'James Anderson', '+44 7700 900321', 'james@email.com', '24 Victoria Road, Flat 3B, London', 'Tenant prefers evening appointments. Parking available at rear entrance. Contact before arrival.', '2026-08-22 06:13:23', '2026-08-27 09:56:23', '/uploads/proof-1787379669096-526430445.jpg', '/uploads/proof-1787824583363-654662100.jpg'),
(47, 'Michael Thompson', '+44 7700 900789', 'michael@email.com', '52 Greenfield Avenue, Unit 12, Birmingham', 'Key available with property manager. Check heating system and report issues.', '2026-08-22 06:40:19', '2026-08-27 09:56:11', '/uploads/proof-1787380819704-179172462.webp', '/uploads/proof-1787824570940-933374185.jpg'),
(48, 'Emily Carter', '+44 7700 900654', 'emily@email.com', '7 Riverside Court, Flat 8, Leeds', 'Pets in property. Please call before entering.', '2026-08-22 07:11:02', '2026-08-27 09:55:59', '/uploads/proof-1787382662748-199278262.webp', '/uploads/proof-1787824559019-947253953.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `staff_completion_media`
--

DROP TABLE IF EXISTS `staff_completion_media`;
CREATE TABLE `staff_completion_media` (
  `id` bigint NOT NULL,
  `completion_id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size_bytes` bigint DEFAULT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `media_type` enum('BEFORE','AFTER','RECEIPT','OTHER') COLLATE utf8mb4_unicode_ci DEFAULT 'OTHER'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `staff_completion_media`
--

INSERT INTO `staff_completion_media` (`id`, `completion_id`, `work_order_id`, `file_name`, `file_path`, `file_size_bytes`, `mime_type`, `created_at`, `media_type`) VALUES
(49, 40, 213, '1000596713.jpg', '/uploads/file-1787383775429-344313529.jpg', 220767, 'image/jpeg', '2026-08-22 07:29:35', 'BEFORE'),
(50, 40, 213, '1000596713.jpg', '/uploads/file-1787383774949-488296851.jpg', 220767, 'image/jpeg', '2026-08-22 07:29:35', 'AFTER'),
(51, 40, 213, '1000596644.jpg', '/uploads/file-1787383775452-435048019.jpg', 132496, 'image/jpeg', '2026-08-22 07:29:35', 'RECEIPT'),
(52, 41, 212, '0745616B-6D0E-4E08-B0C7-7C06F89F955A.png', '/uploads/file-1788607472709-436411252.png', 240556, 'image/png', '2026-09-05 11:24:37', 'BEFORE'),
(53, 41, 212, 'F223F324-5BB4-4DC7-A7C3-905AF06E1520.png', '/uploads/file-1788607473106-417355809.png', 3863118, 'image/png', '2026-09-05 11:24:37', 'AFTER');

-- --------------------------------------------------------

--
-- Table structure for table `staff_job_completions`
--

DROP TABLE IF EXISTS `staff_job_completions`;
CREATE TABLE `staff_job_completions` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `staff_id` bigint NOT NULL,
  `work_report_summary` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `materials_used` text COLLATE utf8mb4_unicode_ci,
  `completion_status` enum('COMPLETED','PARTIALLY_COMPLETED','NEED_FOLLOWUP') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'COMPLETED',
  `completed_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `staff_job_completions`
--

INSERT INTO `staff_job_completions` (`id`, `work_order_id`, `staff_id`, `work_report_summary`, `materials_used`, `completion_status`, `completed_at`, `created_at`, `updated_at`) VALUES
(40, 213, 78, 'Air condition service complete', NULL, 'COMPLETED', '2026-08-22 07:29:35', '2026-08-22 07:29:35', '2026-08-22 07:29:35'),
(41, 212, 78, 'complete my task', NULL, 'COMPLETED', '2026-09-05 11:24:37', '2026-09-05 11:24:37', '2026-09-05 11:24:37');

-- --------------------------------------------------------

--
-- Table structure for table `staff_profiles`
--

DROP TABLE IF EXISTS `staff_profiles`;
CREATE TABLE `staff_profiles` (
  `id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  `staff_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role_title` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `color_hex` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#009bf2',
  `working_days_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  `work_start_time` time NOT NULL DEFAULT '08:00:00',
  `work_end_time` time NOT NULL DEFAULT '17:00:00',
  `break_start_time` time NOT NULL DEFAULT '12:00:00',
  `break_end_time` time NOT NULL DEFAULT '13:00:00',
  `unavailable_dates_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `kpi_score` int NOT NULL DEFAULT '0',
  `jobs_completed` int NOT NULL DEFAULT '0',
  `revisits` int NOT NULL DEFAULT '0',
  `home_address` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `home_postcode` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duty_status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'AVAILABLE',
  `trades_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `max_active_jobs` int NOT NULL DEFAULT '5'
) ;

--
-- Dumping data for table `staff_profiles`
--

INSERT INTO `staff_profiles` (`id`, `user_id`, `staff_code`, `role_title`, `color_hex`, `working_days_json`, `work_start_time`, `work_end_time`, `break_start_time`, `break_end_time`, `unavailable_dates_json`, `created_at`, `updated_at`, `kpi_score`, `jobs_completed`, `revisits`, `home_address`, `home_postcode`, `duty_status`) VALUES
(78, 84, 'STF-184', 'Maintenance Technician', '#009bf2', '\"[\\\"Mon\\\",\\\"Tue\\\",\\\"Wed\\\",\\\"Thu\\\",\\\"Fri\\\"]\"', '09:00:00', '18:00:00', '12:00:00', '13:00:00', NULL, '2026-08-21 08:38:44', '2026-09-05 11:24:38', 0, 3, 0, 'Oxford Road, Brunswick, Chorlton-on-Medlock, Manchester, Greater Manchester, England, M13 9NS, United Kingdom', 'M13 9NS', 'AVAILABLE'),
(80, 1, 'STF-101', 'Maintenance Specialist', '#009bf2', NULL, '08:00:00', '17:00:00', '12:00:00', '13:00:00', NULL, '2026-08-21 12:00:25', '2026-08-21 12:00:25', 0, 0, 0, NULL, NULL, 'AVAILABLE'),
(82, 87, 'STF-187', 'Electrical & Plumbing Technician', '#009bf2', '\"\\\"[\\\\\\\"Mon\\\\\\\",\\\\\\\"Tue\\\\\\\",\\\\\\\"Wed\\\\\\\",\\\\\\\"Thu\\\\\\\",\\\\\\\"Fri\\\\\\\"]\\\"\"', '08:00:00', '17:00:00', '12:00:00', '13:00:00', NULL, '2026-08-22 06:23:43', '2026-08-27 09:57:30', 0, 0, 0, 'Park Lane, Walmley, Castle Vale, Minworth, Birmingham, West Midlands, England, B35 6LS, United Kingdom', 'B35 6LS', 'AVAILABLE'),
(83, 88, 'STF-188', 'HVAC Maintenance Technician', '#009bf2', '\"\\\"\\\\\\\"[\\\\\\\\\\\\\\\"Mon\\\\\\\\\\\\\\\",\\\\\\\\\\\\\\\"Tue\\\\\\\\\\\\\\\",\\\\\\\\\\\\\\\"Wed\\\\\\\\\\\\\\\",\\\\\\\\\\\\\\\"Thu\\\\\\\\\\\\\\\",\\\\\\\\\\\\\\\"Fri\\\\\\\\\\\\\\\"]\\\\\\\"\\\"\"', '10:00:00', '19:00:00', '12:00:00', '13:00:00', NULL, '2026-08-22 06:43:27', '2026-08-27 09:57:12', 0, 0, 0, 'Park Lane, Walmley Ash, Castle Vale, Minworth, Birmingham, West Midlands, England, B35 6LP, United Kingdom', 'B35 6LP', 'AVAILABLE');

-- --------------------------------------------------------

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
CREATE TABLE `system_settings` (
  `id` int NOT NULL,
  `settings_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ;

--
-- Dumping data for table `system_settings`
--

INSERT INTO `system_settings` (`id`, `settings_json`, `updated_at`) VALUES
(1, '{\"companyName\":\"Nexus FMS Ltd.\",\"tagline\":\"Facilisty Management System • nexusfms.com\",\"supportPhone\":\"0121 769 1767\",\"supportEmail\":\"Info@nexusfms.com\",\"businessHoursStart\":\"08:00\",\"businessHoursEnd\":\"18:00\",\"defaultDuration\":\"1.5\",\"autoExpiryDays\":\"7\",\"smsEnabled\":true,\"emailEnabled\":true,\"autoAssignStaff\":false,\"requirePhotoUpload\":true,\"reminderHoursBefore\":\"24\"}', '2026-08-15 11:51:33');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` bigint NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('OFFICE_ADMIN','OFFICE_TEAM','MAINTENANCE_STAFF') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MAINTENANCE_STAFF',
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `role`, `phone`, `avatar_url`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'admin@nexusfms.com', '$2a$10$qSfK49lehjyKTtQtKbNTqOx0WOFq65z8T1DJ7N2IG.RjuEs00MFtu', 'Office Admin', 'OFFICE_ADMIN', NULL, NULL, 1, '2026-08-08 09:01:42', '2026-08-08 09:06:05'),
(75, 'test_office_team@nexus.com', '$2a$10$3bpBG0.9bDQiRa6cQtzqd.QWGKG7.7KV9BENbzq1mpWWYeNHFstSG', 'Office Team', 'OFFICE_TEAM', NULL, NULL, 1, '2026-08-15 07:32:36', '2026-08-21 12:47:12'),
(80, 'office@nexusfms.com', '$2a$10$Fd8iFipL7f6Cwripr23aMuGuQZWPbmM66kzy8E9PTOkixWM4maAbu', 'Office Team', 'OFFICE_TEAM', NULL, NULL, 1, '2026-08-19 07:12:28', '2026-08-21 12:47:12'),
(84, 'staff@nexusfms.com', '$2a$10$nfBVSbRWIAc9lRv5ocWlMuS/WCAj8QI3IbP5jvr/uFMvLerawNI7e', 'Robert Smith', 'MAINTENANCE_STAFF', '+44 7700 902222', '/uploads/proof-1787824619159-613133172.jpg', 1, '2026-08-21 08:38:44', '2026-08-27 09:56:59'),
(87, 'david@nexusfms.com', '$2a$10$xGE9Ha/t41s7JoFnejiXgud/zSndMSB7Aes2WWVfPbYWy5WL5Yg5G', 'David Wilson', 'MAINTENANCE_STAFF', '+44 7700 901111', '/uploads/proof-1787824649677-398984098.jpg', 1, '2026-08-22 06:23:43', '2026-08-27 09:57:30'),
(88, 'daniel@nexusfms.com', '$2a$10$7E.cx38YjfcRkhSejXM3deZlhpji8ZCAZ6t61n1Q8yWLgPu237.D2', 'Daniel Brown', 'MAINTENANCE_STAFF', '+44 7700 903333', '/uploads/proof-1787824631610-793975823.jpg', 1, '2026-08-22 06:43:27', '2026-08-27 09:57:11');

-- --------------------------------------------------------

--
-- Table structure for table `job_assignment_logs`
--

DROP TABLE IF EXISTS `job_assignment_logs`;
CREATE TABLE `job_assignment_logs` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `staff_id` bigint NOT NULL,
  `assigned_by` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SYSTEM_AUTO_ASSIGN',
  `assignment_type` enum('AUTO_SKILL_MATCH','MANUAL_ADMIN','REASSIGNMENT') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'AUTO_SKILL_MATCH',
  `trade_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `match_score` int NOT NULL DEFAULT '0',
  `selection_reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `assigned_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `work_orders`
--

DROP TABLE IF EXISTS `work_orders`;
CREATE TABLE `work_orders` (
  `id` bigint NOT NULL,
  `job_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resident_id` bigint DEFAULT NULL,
  `resident_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_phone` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `property_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `duration_hours` decimal(4,2) NOT NULL DEFAULT '1.50',
  `pipeline_stage` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Quotes',
  `assigned_staff_id` bigint DEFAULT NULL,
  `manager_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quote_amount` decimal(10,2) DEFAULT NULL,
  `scheduled_date` date DEFAULT NULL,
  `scheduled_time_slot` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `secure_token` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `external_reference_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `priority` enum('URGENT','HIGH','NORMAL','LOW') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NORMAL',
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `assigned_staff_ids` json DEFAULT NULL,
  `cancellation_type` enum('TENANT_CANCELLED','TECHNICIAN_CANCELLED') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cancellation_reason` text COLLATE utf8mb4_unicode_ci,
  `cancelled_by` bigint DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `previous_appointment_date` date DEFAULT NULL,
  `previous_appointment_time` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `manager_email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detected_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `original_sender_email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `manager_approval_status` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `manager_approval_notes` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `work_order_reference` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `work_orders`
--

INSERT INTO `work_orders` (`id`, `job_number`, `title`, `resident_id`, `resident_name`, `contact_phone`, `contact_email`, `property_address`, `description`, `duration_hours`, `pipeline_stage`, `assigned_staff_id`, `manager_name`, `quote_amount`, `scheduled_date`, `scheduled_time_slot`, `secure_token`, `external_reference_id`, `created_by`, `created_at`, `updated_at`, `priority`, `latitude`, `longitude`, `assigned_staff_ids`, `cancellation_type`, `cancellation_reason`, `cancelled_by`, `cancelled_at`, `previous_appointment_date`, `previous_appointment_time`, `manager_email`) VALUES
(211, 'JOB-2026-4983', 'Emergency Boiler Repair', 46, 'James Anderson', '+44 7700 900321', 'james@email.com', '24 Victoria Road, Flat 3B, London', 'Tenant reported boiler not heating properly. Technician required to inspect boiler system, identify fault and complete repair if possible.', 2.00, 'Jobs Waiting Booking', NULL, 'James Anderson', NULL, NULL, NULL, 'tok_33762a0b27c1b0868c0926088f2403bed9d1abd4c33402a7200c811a875f6e94', NULL, 1, '2026-08-22 07:00:42', '2026-08-22 09:26:58', 'HIGH', 51.47030366, -0.10428639, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'admin@nexusfms.com'),
(212, 'JOB-2026-6044', 'Bathroom Leak Inspection & Repair', 47, 'Michael Thompson', '+44 7700 900789', 'michael@email.com', '52 Greenfield Avenue, Unit 12, Birmingham', 'Water leakage reported under bathroom sink. Inspect pipe connections and replace damaged fittings.\n\n[Resident Upload Notes]: checking water leakaging kichen', 1.00, 'Completed Jobs', 78, 'Michael Thompson', NULL, NULL, NULL, 'tok_510b4c072da8963e69112b082c5fe612072b41cadd74ac99b1b2c1acc4253608', NULL, 1, '2026-08-22 07:02:39', '2026-09-05 11:24:38', 'NORMAL', 51.48986113, -0.16106429, '[78]', NULL, NULL, NULL, NULL, NULL, NULL, 'admin@nexusfms.com'),
(213, 'JOB-2026-5235', 'Air Conditioning Service', 48, 'Emily Carter', '+44 7700 900654', 'emily@email.com', '7 Riverside Court, Flat 8, Leeds', 'Annual HVAC maintenance required. Check filters, cooling performance and system efficiency.\n\n[Resident Upload Notes]: Check system filters ac', 3.00, 'Quotes', 78, 'Emily Carter', 1000.00, NULL, NULL, 'tok_a13be4fda644aa7b9cadcc5514546412f178cff700bf19f75dd3ea41524248ab', NULL, 1, '2026-08-22 07:12:56', '2026-08-27 10:23:22', 'NORMAL', 51.47771124, -0.12618009, '[78]', NULL, NULL, NULL, NULL, NULL, NULL, 'admin@nexusfms.com'),
(214, 'JOB-2026-8343', 'wqnjjsebqnmwbd', 46, 'James Anderson', '+44 7700 900321', 'james@email.com', '24 Victoria Road, Flat 3B, London', 'wqnjjsebqnmwbd\n\n[Resident Upload Notes]: Resident uploaded photos/videos for review.', 1.50, 'Completed Quotes', NULL, NULL, NULL, NULL, NULL, 'tok_17b35d52cae0e21607ae12681f48cdb2', NULL, 1, '2026-08-27 10:04:00', '2026-08-27 10:04:21', 'NORMAL', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `work_order_attachments`
--

DROP TABLE IF EXISTS `work_order_attachments`;
CREATE TABLE `work_order_attachments` (
  `id` bigint NOT NULL,
  `work_order_id` bigint NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size_bytes` bigint DEFAULT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `appointment_history`
--
ALTER TABLE `appointment_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_work_order_id` (`work_order_id`);

--
-- Indexes for table `booking_requests`
--
ALTER TABLE `booking_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `work_order_id` (`work_order_id`),
  ADD UNIQUE KEY `secure_token` (`secure_token`),
  ADD KEY `idx_booking_requests_status` (`status`),
  ADD KEY `fk_booking_requests_staff_pref` (`assignment_preference_staff_id`);

--
-- Indexes for table `cancellation_history`
--
ALTER TABLE `cancellation_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_cancel_work_order` (`work_order_id`);

--
-- Indexes for table `cancellation_media_uploads`
--
ALTER TABLE `cancellation_media_uploads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `work_order_id` (`work_order_id`),
  ADD KEY `appointment_history_id` (`appointment_history_id`);

--
-- Indexes for table `customer_media_uploads`
--
ALTER TABLE `customer_media_uploads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_customer_media_quote_req` (`quote_request_id`),
  ADD KEY `fk_customer_media_work_order` (`work_order_id`);

--
-- Indexes for table `inventory_items`
--
ALTER TABLE `inventory_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD KEY `idx_inventory_items_status` (`status`),
  ADD KEY `idx_inventory_items_category` (`category`);

--
-- Indexes for table `inventory_transactions`
--
ALTER TABLE `inventory_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_inv_trans_user` (`user_id`),
  ADD KEY `idx_inv_trans_item_id` (`inventory_item_id`);

--
-- Indexes for table `job_material_costs`
--
ALTER TABLE `job_material_costs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `work_order_id` (`work_order_id`),
  ADD KEY `technician_id` (`technician_id`),
  ADD KEY `idx_jmc_inv_item` (`inventory_item_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notifications_user_id` (`user_id`),
  ADD KEY `idx_notifications_user_unread` (`user_id`,`is_read`),
  ADD KEY `idx_notifications_created_at` (`created_at`),
  ADD KEY `idx_notifications_type` (`notification_type`),
  ADD KEY `idx_notifications_entity` (`related_entity_type`,`related_entity_id`);

--
-- Indexes for table `notification_delivery`
--
ALTER TABLE `notification_delivery`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_delivery_status` (`status`),
  ADD KEY `idx_delivery_channel` (`channel`),
  ADD KEY `idx_delivery_attempts` (`attempts`),
  ADD KEY `fk_delivery_notification` (`notification_id`);

--
-- Indexes for table `quote_requests`
--
ALTER TABLE `quote_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `work_order_id` (`work_order_id`),
  ADD UNIQUE KEY `secure_token` (`secure_token`),
  ADD KEY `idx_quote_requests_status` (`status`);

--
-- Indexes for table `residents`
--
ALTER TABLE `residents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_residents_phone` (`phone`),
  ADD KEY `idx_residents_email` (`email`);

--
-- Indexes for table `staff_completion_media`
--
ALTER TABLE `staff_completion_media`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_completion_media_completion` (`completion_id`),
  ADD KEY `fk_completion_media_work_order` (`work_order_id`);

--
-- Indexes for table `staff_job_completions`
--
ALTER TABLE `staff_job_completions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_staff_completions_work_order` (`work_order_id`),
  ADD KEY `fk_staff_completions_staff` (`staff_id`);

--
-- Indexes for table `staff_profiles`
--
ALTER TABLE `staff_profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `staff_code` (`staff_code`);

--
-- Indexes for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_role` (`role`);

--
-- Indexes for table `work_orders`
--
ALTER TABLE `job_assignment_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_jal_wo` (`work_order_id`),
  ADD KEY `idx_jal_staff` (`staff_id`);

ALTER TABLE `work_orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `job_number` (`job_number`),
  ADD UNIQUE KEY `secure_token` (`secure_token`),
  ADD UNIQUE KEY `external_reference_id` (`external_reference_id`),
  ADD KEY `idx_work_orders_stage` (`pipeline_stage`),
  ADD KEY `idx_work_orders_scheduled_date` (`scheduled_date`),
  ADD KEY `fk_work_orders_resident` (`resident_id`),
  ADD KEY `fk_work_orders_staff` (`assigned_staff_id`),
  ADD KEY `fk_work_orders_creator` (`created_by`);

--
-- Indexes for table `work_order_attachments`
--
ALTER TABLE `work_order_attachments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_wo_attachments_wo` (`work_order_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `appointment_history`
--
ALTER TABLE `appointment_history`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `booking_requests`
--
ALTER TABLE `booking_requests`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=108;

--
-- AUTO_INCREMENT for table `cancellation_history`
--
ALTER TABLE `cancellation_history`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `cancellation_media_uploads`
--
ALTER TABLE `cancellation_media_uploads`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `customer_media_uploads`
--
ALTER TABLE `customer_media_uploads`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `inventory_items`
--
ALTER TABLE `inventory_items`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `inventory_transactions`
--
ALTER TABLE `inventory_transactions`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `job_material_costs`
--
ALTER TABLE `job_material_costs`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=826;

--
-- AUTO_INCREMENT for table `notification_delivery`
--
ALTER TABLE `notification_delivery`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=227;

--
-- AUTO_INCREMENT for table `quote_requests`
--
ALTER TABLE `quote_requests`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=96;

--
-- AUTO_INCREMENT for table `residents`
--
ALTER TABLE `residents`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=49;

--
-- AUTO_INCREMENT for table `staff_completion_media`
--
ALTER TABLE `staff_completion_media`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

--
-- AUTO_INCREMENT for table `staff_job_completions`
--
ALTER TABLE `staff_job_completions`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT for table `staff_profiles`
--
ALTER TABLE `staff_profiles`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `system_settings`
--
ALTER TABLE `system_settings`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=89;

--
-- AUTO_INCREMENT for table `work_orders`
--
ALTER TABLE `job_assignment_logs`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT;

ALTER TABLE `work_orders`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=215;

--
-- AUTO_INCREMENT for table `work_order_attachments`
--
ALTER TABLE `work_order_attachments`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointment_history`
--
ALTER TABLE `appointment_history`
  ADD CONSTRAINT `appointment_history_ibfk_1` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `booking_requests`
--
ALTER TABLE `booking_requests`
  ADD CONSTRAINT `fk_booking_requests_staff_pref` FOREIGN KEY (`assignment_preference_staff_id`) REFERENCES `staff_profiles` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_booking_requests_work_order` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `cancellation_history`
--
ALTER TABLE `cancellation_history`
  ADD CONSTRAINT `fk_cancel_work_order` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `cancellation_media_uploads`
--
ALTER TABLE `cancellation_media_uploads`
  ADD CONSTRAINT `cancellation_media_uploads_ibfk_1` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cancellation_media_uploads_ibfk_2` FOREIGN KEY (`appointment_history_id`) REFERENCES `appointment_history` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `customer_media_uploads`
--
ALTER TABLE `customer_media_uploads`
  ADD CONSTRAINT `fk_customer_media_quote_req` FOREIGN KEY (`quote_request_id`) REFERENCES `quote_requests` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_customer_media_work_order` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `inventory_transactions`
--
ALTER TABLE `inventory_transactions`
  ADD CONSTRAINT `fk_inv_trans_item` FOREIGN KEY (`inventory_item_id`) REFERENCES `inventory_items` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_inv_trans_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `job_material_costs`
--
ALTER TABLE `job_material_costs`
  ADD CONSTRAINT `fk_jmc_inventory_item` FOREIGN KEY (`inventory_item_id`) REFERENCES `inventory_items` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `job_material_costs_ibfk_1` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_material_costs_ibfk_2` FOREIGN KEY (`technician_id`) REFERENCES `staff_profiles` (`id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `notification_delivery`
--
ALTER TABLE `notification_delivery`
  ADD CONSTRAINT `fk_delivery_notification` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `quote_requests`
--
ALTER TABLE `quote_requests`
  ADD CONSTRAINT `fk_quote_requests_work_order` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `staff_completion_media`
--
ALTER TABLE `staff_completion_media`
  ADD CONSTRAINT `fk_completion_media_completion` FOREIGN KEY (`completion_id`) REFERENCES `staff_job_completions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_completion_media_work_order` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `staff_job_completions`
--
ALTER TABLE `staff_job_completions`
  ADD CONSTRAINT `fk_staff_completions_staff` FOREIGN KEY (`staff_id`) REFERENCES `staff_profiles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_staff_completions_work_order` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `staff_profiles`
--
ALTER TABLE `staff_profiles`
  ADD CONSTRAINT `fk_staff_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `work_orders`
--
ALTER TABLE `job_assignment_logs`
  ADD CONSTRAINT `fk_jal_staff` FOREIGN KEY (`staff_id`) REFERENCES `staff_profiles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_jal_wo` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;

ALTER TABLE `work_orders`
  ADD CONSTRAINT `fk_work_orders_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_work_orders_resident` FOREIGN KEY (`resident_id`) REFERENCES `residents` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_work_orders_staff` FOREIGN KEY (`assigned_staff_id`) REFERENCES `staff_profiles` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `work_order_attachments`
--
ALTER TABLE `work_order_attachments`
  ADD CONSTRAINT `fk_wo_attachments_wo` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

SET FOREIGN_KEY_CHECKS = 1;
