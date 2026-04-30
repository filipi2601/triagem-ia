/*
  Warnings:

  - You are about to drop the column `usuario_id` on the `curriculo` table. All the data in the column will be lost.
  - You are about to drop the `usuario` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[candidato_id]` on the table `Curriculo` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `candidato_id` to the `Curriculo` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `curriculo` DROP FOREIGN KEY `Curriculo_usuario_id_fkey`;

-- DropIndex
DROP INDEX `Curriculo_usuario_id_key` ON `curriculo`;

-- AlterTable
ALTER TABLE `analise` ADD COLUMN `educacao` VARCHAR(191) NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'Pendente',
    MODIFY `resumo` TEXT NOT NULL,
    MODIFY `pontos_fortes` TEXT NOT NULL,
    MODIFY `pontos_fracos` TEXT NOT NULL;

-- AlterTable
ALTER TABLE `curriculo` DROP COLUMN `usuario_id`,
    ADD COLUMN `candidato_id` INTEGER NOT NULL;

-- DropTable
DROP TABLE `usuario`;

-- CreateTable
CREATE TABLE `Candidato` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NULL,
    `telefone` VARCHAR(191) NULL,
    `cargo_pretendido` VARCHAR(191) NULL,

    UNIQUE INDEX `Candidato_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Curriculo_candidato_id_key` ON `Curriculo`(`candidato_id`);

-- AddForeignKey
ALTER TABLE `Curriculo` ADD CONSTRAINT `Curriculo_candidato_id_fkey` FOREIGN KEY (`candidato_id`) REFERENCES `Candidato`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
