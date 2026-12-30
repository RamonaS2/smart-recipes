CREATE TABLE `Progress` (
    `userId` VARCHAR(191) NOT NULL,
    `recipeId` VARCHAR(191) NOT NULL,
    `checked` VARCHAR(64) NOT NULL,
    `revision` CHAR(36) NOT NULL,
    PRIMARY KEY (`userId`, `recipeId`),
    INDEX `Progress_recipeId_idx` (`recipeId`),
    CONSTRAINT `Progress_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `Progress_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `Recipe` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
