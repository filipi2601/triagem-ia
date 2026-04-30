-- CreateTable
CREATE TABLE `Usuario` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NULL,

    UNIQUE INDEX `Usuario_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Curriculo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `caminho_arquivo` VARCHAR(191) NOT NULL,
    `texto_extraido` VARCHAR(191) NULL,
    `usuario_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Curriculo_usuario_id_key`(`usuario_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Analise` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `pontuacao` DOUBLE NOT NULL,
    `resumo` VARCHAR(191) NOT NULL,
    `pontos_fortes` VARCHAR(191) NOT NULL,
    `pontos_fracos` VARCHAR(191) NOT NULL,
    `curriculo_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Analise_curriculo_id_key`(`curriculo_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Curriculo` ADD CONSTRAINT `Curriculo_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `Usuario`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Analise` ADD CONSTRAINT `Analise_curriculo_id_fkey` FOREIGN KEY (`curriculo_id`) REFERENCES `Curriculo`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
