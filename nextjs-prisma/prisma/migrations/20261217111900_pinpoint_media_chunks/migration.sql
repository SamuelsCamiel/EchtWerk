CREATE TABLE `PinpointMediaChunk` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mediaId` INTEGER NOT NULL,
    `sequence` INTEGER NOT NULL,
    `data` MEDIUMBLOB NOT NULL,

    UNIQUE INDEX `PinpointMediaChunk_mediaId_sequence_key`(`mediaId`, `sequence`),
    INDEX `PinpointMediaChunk_mediaId_idx`(`mediaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `PinpointMediaChunk`
    ADD CONSTRAINT `PinpointMediaChunk_mediaId_fkey`
    FOREIGN KEY (`mediaId`) REFERENCES `PinpointMedia`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;
