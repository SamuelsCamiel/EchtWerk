-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Gegenereerd op: 15 dec 2026 om 09:05
-- Serverversie: 10.11.19-MariaDB
-- PHP-versie: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `echtwerk`
--

-- --------------------------------------------------------

--
-- Tabelstructuur voor tabel `account`
--

CREATE TABLE `account` (
  `id` int(11) NOT NULL,
  `Username` varchar(191) NOT NULL,
  `Email` varchar(191) NOT NULL,
  `Password` varchar(191) NOT NULL,
  `permissionsId` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Gegevens worden geëxporteerd voor tabel `account`
--

INSERT INTO `account` (`id`, `Username`, `Email`, `Password`, `permissionsId`) VALUES
(1, 'admin', 'admin@test.nl', '$2b$10$U7Oba5Ye1QsjDelyJXZm9OrNdQMlEKfAr5SF6vWwKJA3jqubWT.96', 1);

-- --------------------------------------------------------

--
-- Tabelstructuur voor tabel `permissions`
--

CREATE TABLE `permissions` (
  `id` int(11) NOT NULL,
  `PermissionsDesc` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Gegevens worden geëxporteerd voor tabel `permissions`
--

INSERT INTO `permissions` (`id`, `PermissionsDesc`) VALUES
(1, 'Admin'),
(2, 'User');

-- --------------------------------------------------------

--
-- Tabelstructuur voor tabel `pinpoints`
--

CREATE TABLE `pinpoints` (
  `id` int(11) NOT NULL,
  `Title` varchar(191) NOT NULL,
  `Description` varchar(191) NOT NULL,
  `ShortDesc` varchar(191) NOT NULL,
  `CompName` varchar(191) NOT NULL,
  `StudentName` varchar(191) NOT NULL,
  `Course` varchar(191) NOT NULL,
  `accountId` int(11) NOT NULL,
  `FilterColor` varchar(191) NOT NULL,
  `FilterName` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Tabelstructuur voor tabel `_prisma_migrations`
--

CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) NOT NULL,
  `logs` text DEFAULT NULL,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `applied_steps_count` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Gegevens worden geëxporteerd voor tabel `_prisma_migrations`
--

INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
('2b83f3dd-7486-4d1b-9716-1ec55cecad3b', '524a6a4c10cfabdb6711031e283aafeee2fa60d5beaf72f6adc7e6ce8bae7b22', '2026-12-01 08:43:38.102', '20261125104113_init', NULL, NULL, '2026-12-01 08:43:38.079', 1),
('cac20fd8-f511-4f2c-ac52-f33cf6a89c32', 'cc6d5124daed1a32df0cd63dc5658d4624b3549102e6d7167e9134126d37daf1', '2026-12-01 08:43:38.076', '20261125092734_init', NULL, NULL, '2026-12-01 08:43:37.971', 1);

--
-- Indexen voor geëxporteerde tabellen
--

--
-- Indexen voor tabel `account`
--
ALTER TABLE `account`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Account_permissionsId_fkey` (`permissionsId`);

--
-- Indexen voor tabel `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`);

--
-- Indexen voor tabel `pinpoints`
--
ALTER TABLE `pinpoints`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `PinPoints_accountId_key` (`accountId`);

--
-- Indexen voor tabel `_prisma_migrations`
--
ALTER TABLE `_prisma_migrations`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT voor geëxporteerde tabellen
--

--
-- AUTO_INCREMENT voor een tabel `account`
--
ALTER TABLE `account`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT voor een tabel `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT voor een tabel `pinpoints`
--
ALTER TABLE `pinpoints`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Beperkingen voor geëxporteerde tabellen
--

--
-- Beperkingen voor tabel `account`
--
ALTER TABLE `account`
  ADD CONSTRAINT `Account_permissionsId_fkey` FOREIGN KEY (`permissionsId`) REFERENCES `permissions` (`id`) ON UPDATE CASCADE;

--
-- Beperkingen voor tabel `pinpoints`
--
ALTER TABLE `pinpoints`
  ADD CONSTRAINT `PinPoints_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `account` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
