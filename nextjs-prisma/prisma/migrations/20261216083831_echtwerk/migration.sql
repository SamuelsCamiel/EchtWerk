/*
  Warnings:

  - You are about to drop the column `Course` on the `PinPoints` table. All the data in the column will be lost.
  - You are about to drop the column `FilterKleur` on the `PinPoints` table. All the data in the column will be lost.
  - You are about to drop the column `FilterNaam` on the `PinPoints` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[courseId]` on the table `PinPoints` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[labelId]` on the table `PinPoints` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `courseId` to the `PinPoints` table without a default value. This is not possible if the table is not empty.
  - Added the required column `labelId` to the `PinPoints` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `PinPoints` DROP COLUMN `Course`,
    DROP COLUMN `FilterKleur`,
    DROP COLUMN `FilterNaam`,
    ADD COLUMN `courseId` INTEGER NOT NULL,
    ADD COLUMN `labelId` INTEGER NOT NULL;

-- CreateTable
CREATE TABLE `Course` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `FilterColor` VARCHAR(191) NOT NULL,
    `FilterName` VARCHAR(191) NOT NULL,
    `accountId` INTEGER NOT NULL,

    UNIQUE INDEX `Course_accountId_key`(`accountId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Label` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `LabelColor` VARCHAR(191) NOT NULL,
    `LabelName` VARCHAR(191) NOT NULL,
    `accountId` INTEGER NOT NULL,

    UNIQUE INDEX `Label_accountId_key`(`accountId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `PinPoints_courseId_key` ON `PinPoints`(`courseId`);

-- CreateIndex
CREATE UNIQUE INDEX `PinPoints_labelId_key` ON `PinPoints`(`labelId`);

-- AddForeignKey
ALTER TABLE `PinPoints` ADD CONSTRAINT `PinPoints_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `Course`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PinPoints` ADD CONSTRAINT `PinPoints_labelId_fkey` FOREIGN KEY (`labelId`) REFERENCES `Label`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
