-- AlterTable
ALTER TABLE `FavoriteRecipe` ADD COLUMN `legacyId` VARCHAR(191) NULL,
    MODIFY `recipeId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `DoneRecipe` ADD COLUMN `legacyId` VARCHAR(191) NULL,
    MODIFY `recipeId` VARCHAR(191) NULL;

-- A receita antiga pertence a outro catálogo, mesmo se os números coincidirem.
UPDATE `FavoriteRecipe` SET `legacyId` = `recipeId`, `recipeId` = NULL;
UPDATE `DoneRecipe` SET `legacyId` = `recipeId`, `recipeId` = NULL;

-- CreateTable
CREATE TABLE `Category` (
    `name` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Recipe` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `categoryName` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `instructions` TEXT NOT NULL,
    `image` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Recipe_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Ingredient` (
    `recipeId` VARCHAR(191) NOT NULL,
    `position` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `measure` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`recipeId`, `position`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `FavoriteRecipe_recipeId_idx` ON `FavoriteRecipe`(`recipeId`);

-- CreateIndex
CREATE UNIQUE INDEX `FavoriteRecipe_userId_legacyId_key` ON `FavoriteRecipe`(`userId`, `legacyId`);

-- CreateIndex
CREATE INDEX `DoneRecipe_recipeId_idx` ON `DoneRecipe`(`recipeId`);

-- AddForeignKey
ALTER TABLE `FavoriteRecipe` ADD CONSTRAINT `FavoriteRecipe_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `Recipe`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `DoneRecipe` ADD CONSTRAINT `DoneRecipe_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `Recipe`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Recipe` ADD CONSTRAINT `Recipe_categoryName_fkey` FOREIGN KEY (`categoryName`) REFERENCES `Category`(`name`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ingredient` ADD CONSTRAINT `Ingredient_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `Recipe`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
