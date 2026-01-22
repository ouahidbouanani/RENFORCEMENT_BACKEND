-- CreateTable
CREATE TABLE `Submission` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fullName` VARCHAR(200) NOT NULL,
    `email` VARCHAR(320) NOT NULL,
    `department` VARCHAR(120) NOT NULL,
    `message` TEXT NULL,
    `acceptedConfidentiality` BOOLEAN NOT NULL,
    `acceptedTerms` BOOLEAN NOT NULL,
    `wantsNewsletter` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
