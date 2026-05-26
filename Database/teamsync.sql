SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+08:00";

CREATE DATABASE IF NOT EXISTS `teamsync_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `teamsync_db`;

-- --------------------------------------------------------
-- Users (1 Instructor + 2 Leaders + 8 Members)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Users` (
  `user_id` varchar(20) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `role_type` enum('Instructor','Team Leader','Team Member') NOT NULL,
  `password` varchar(255) NOT NULL DEFAULT 'password123',
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Users` (`user_id`, `full_name`, `role_type`, `password`) VALUES
('T001', 'Prof. Smith', 'Instructor', 'prof123'),
('L001', 'David (Leader G1)', 'Team Leader', 'leader123'),
('M001', 'Alice (G1)', 'Team Member', 'member123'),
('M002', 'Bob (G1)', 'Team Member', 'member123'),
('M003', 'Eve (G1)', 'Team Member', 'member123'),
('M004', 'Frank (G1)', 'Team Member', 'member123'),
('L002', 'Charlie (Leader G2)', 'Team Leader', 'leader123'),
('M005', 'Grace (G2)', 'Team Member', 'member123'),
('M006', 'Hank (G2)', 'Team Member', 'member123'),
('M007', 'Ivy (G2)', 'Team Member', 'member123'),
('M008', 'Jack (G2)', 'Team Member', 'member123');

-- --------------------------------------------------------
-- Groups
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Groups` (
  `group_id` int(11) NOT NULL AUTO_INCREMENT,
  `group_name` varchar(100) NOT NULL,
  `leader_id` varchar(20) NOT NULL,
  `status` varchar(50) DEFAULT 'Active',
  PRIMARY KEY (`group_id`),
  FOREIGN KEY (`leader_id`) REFERENCES `Users`(`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Groups` (`group_id`, `group_name`, `leader_id`, `status`) VALUES
(1, 'Group 1 - Frontend API', 'L001', 'Healthy Team'),
(2, 'Group 2 - Database Architecture', 'L002', 'Alert: Silent Members');

-- --------------------------------------------------------
-- Group_Members (5 per group)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Group_Members` (
  `group_id` int(11) NOT NULL,
  `user_id` varchar(20) NOT NULL,
  PRIMARY KEY (`group_id`,`user_id`),
  FOREIGN KEY (`group_id`) REFERENCES `Groups`(`group_id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `Users`(`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Group_Members` (`group_id`, `user_id`) VALUES
(1, 'L001'), (1, 'M001'), (1, 'M002'), (1, 'M003'), (1, 'M004'),
(2, 'L002'), (2, 'M005'), (2, 'M006'), (2, 'M007'), (2, 'M008');

-- --------------------------------------------------------
-- Tasks
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Tasks` (
  `task_id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `assignee_id` varchar(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `status` enum('Pending','Waiting for Approval','Completed') DEFAULT 'Pending',
  PRIMARY KEY (`task_id`),
  FOREIGN KEY (`group_id`) REFERENCES `Groups`(`group_id`) ON DELETE CASCADE,
  FOREIGN KEY (`assignee_id`) REFERENCES `Users`(`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Tasks` (`task_id`, `group_id`, `assignee_id`, `title`, `status`) VALUES
(1, 1, 'M001', 'UI Design System', 'Waiting for Approval'),
(2, 1, 'M002', 'React Components', 'Completed'),
(3, 2, 'M005', 'Entity Relationship Diagram', 'Completed'),
(4, 2, 'L002', 'Optimize SQL Queries', 'Pending');

-- --------------------------------------------------------
-- Interaction_Logs (Simulating 7-day data)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Interaction_Logs` (
  `log_id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `sender_id` varchar(20) NOT NULL,
  `message_content` text NOT NULL,
  `char_count` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`log_id`),
  FOREIGN KEY (`group_id`) REFERENCES `Groups`(`group_id`) ON DELETE CASCADE,
  FOREIGN KEY (`sender_id`) REFERENCES `Users`(`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Group 1 (Healthy)
INSERT INTO `Interaction_Logs` (`group_id`, `sender_id`, `message_content`, `char_count`, `created_at`) VALUES
(1, 'L001', 'Hello team, let us start our frontend discussion today.', 55, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(1, 'M001', 'I have prepared the initial UI drafts on Figma.', 47, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, 'M002', 'Looks good, I will start setting up React environment.', 54, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, 'M003', 'I am working on the CSS framework integration now.', 50, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(1, 'L001', 'Great progress! Let me know if you face blockers.', 49, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(1, 'M004', 'API endpoints are ready for integration. Let me know when you need them.', 72, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, 'M001', 'Thanks Frank! I will connect the API by tomorrow.', 48, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 'L001', 'Excellent progress. Let us sync up tomorrow morning.', 52, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 'M001', 'Sure, I will demonstrate the components tomorrow.', 49, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(1, 'M002', 'I encountered a bug in the routing, fixing it now.', 50, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(1, 'M003', 'I can help you with the routing bug if you need.', 48, NOW()),
(1, 'M004', 'Just pushed the final API update.', 33, NOW());

-- Group 2 (Alert - M008 Silent)
INSERT INTO `Interaction_Logs` (`group_id`, `sender_id`, `message_content`, `char_count`, `created_at`) VALUES
(2, 'L002', 'Database architecture meeting starting in 5 mins.', 49, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2, 'L002', 'Guys, we need to finalize the ERD diagram.', 42, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 'M005', 'I will review it today.', 23, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 'L002', 'Why is nobody else participating in the discussion?', 51, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 'M006', 'Sorry, I was working on another assignment.', 43, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 'L002', 'We are falling behind. Please start contributing.', 49, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 'L002', 'M007 and M008, I have not heard from you at all.', 48, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(2, 'M007', 'I am here, just reviewing the code.', 35, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(2, 'L002', 'This is unacceptable. We need everyone to participate.', 54, NOW());

COMMIT;