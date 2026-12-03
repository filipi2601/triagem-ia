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

-- CreateTable
CREATE TABLE `Curriculo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `caminho_arquivo` VARCHAR(191) NOT NULL,
    `candidato_id` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'Pendente',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Curriculo_candidato_id_key`(`candidato_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Analise` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `pontuacao` DOUBLE NOT NULL,
    `resumo` TEXT NOT NULL,
    `pontos_fortes` TEXT NOT NULL,
    `pontos_fracos` TEXT NOT NULL,
    `educacao` VARCHAR(191) NULL,
    `curriculo_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Analise_curriculo_id_key`(`curriculo_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Usuario` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `senha` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `role` ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Usuario_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Curriculo` ADD CONSTRAINT `Curriculo_candidato_id_fkey` FOREIGN KEY (`candidato_id`) REFERENCES `Candidato`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Analise` ADD CONSTRAINT `Analise_curriculo_id_fkey` FOREIGN KEY (`curriculo_id`) REFERENCES `Curriculo`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
