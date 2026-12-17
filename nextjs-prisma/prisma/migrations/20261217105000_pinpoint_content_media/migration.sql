ALTER TABLE `PinPoints`
    MODIFY COLUMN `Description` TEXT NOT NULL,
    ADD COLUMN `HoverText` TEXT NULL,
    ADD COLUMN `Address` VARCHAR(255) NULL,
    MODIFY COLUMN `ShortDesc` VARCHAR(191) NULL,
    MODIFY COLUMN `CompName` VARCHAR(191) NULL,
    MODIFY COLUMN `StudentName` VARCHAR(191) NULL;

UPDATE `PinPoints`
SET `HoverText` = `ShortDesc`
WHERE `HoverText` IS NULL AND `ShortDesc` IS NOT NULL;

CREATE TABLE `PinpointMedia` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `pinpointId` INTEGER NOT NULL,
    `fileName` VARCHAR(255) NOT NULL,
    `mimeType` VARCHAR(100) NOT NULL,
    `fileSize` INTEGER NOT NULL,
    `data` LONGBLOB NOT NULL,
    `isHoverImage` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PinpointMedia_pinpointId_idx`(`pinpointId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `PinpointMedia`
    ADD CONSTRAINT `PinpointMedia_pinpointId_fkey`
    FOREIGN KEY (`pinpointId`) REFERENCES `PinPoints`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;
