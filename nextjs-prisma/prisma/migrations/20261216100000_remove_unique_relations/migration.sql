-- DropForeignKey
ALTER TABLE `PinPoints` DROP FOREIGN KEY `PinPoints_accountId_fkey`;

-- DropForeignKey
ALTER TABLE `PinPoints` DROP FOREIGN KEY `PinPoints_courseId_fkey`;

-- DropForeignKey
ALTER TABLE `PinPoints` DROP FOREIGN KEY `PinPoints_labelId_fkey`;

-- DropIndex
DROP INDEX `PinPoints_accountId_key` ON `PinPoints`;

-- DropIndex
DROP INDEX `PinPoints_courseId_key` ON `PinPoints`;

-- DropIndex
DROP INDEX `PinPoints_labelId_key` ON `PinPoints`;

-- DropIndex
DROP INDEX `Course_accountId_key` ON `Course`;

-- DropIndex
DROP INDEX `Label_accountId_key` ON `Label`;

-- AddForeignKey
ALTER TABLE `PinPoints` ADD CONSTRAINT `PinPoints_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `Account`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PinPoints` ADD CONSTRAINT `PinPoints_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `Course`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PinPoints` ADD CONSTRAINT `PinPoints_labelId_fkey` FOREIGN KEY (`labelId`) REFERENCES `Label`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
