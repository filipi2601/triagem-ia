/*
  Warnings:

  - You are about to drop the column `status` on the `analise` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `analise` DROP COLUMN `status`;

-- AlterTable
ALTER TABLE `curriculo` ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'Pendente';
