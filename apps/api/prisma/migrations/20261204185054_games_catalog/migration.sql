-- CreateEnum
CREATE TYPE "Engine" AS ENUM ('godot', 'unity', 'phaser');

-- CreateTable
CREATE TABLE "Game" (
    "slug" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titlePl" TEXT,
    "descriptionEn" TEXT NOT NULL,
    "descriptionPl" TEXT,
    "inDevelopment" BOOLEAN NOT NULL DEFAULT false,
    "aspectWidth" INTEGER NOT NULL DEFAULT 16,
    "aspectHeight" INTEGER NOT NULL DEFAULT 9,
    "thumbnail" TEXT,
    "featuredPosition" INTEGER,
    "controls" TEXT[],
    "languages" TEXT[],
    "currentBuildId" UUID,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "GameBuild" (
    "id" UUID NOT NULL,
    "gameSlug" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "engine" "Engine" NOT NULL,
    "engineVersion" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameBuild_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" SERIAL NOT NULL,
    "nameEn" TEXT NOT NULL,
    "namePl" TEXT,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_GameToTag" (
    "A" TEXT NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_GameToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Game_featuredPosition_key" ON "Game"("featuredPosition");

-- CreateIndex
CREATE UNIQUE INDEX "Game_currentBuildId_key" ON "Game"("currentBuildId");

-- CreateIndex
CREATE UNIQUE INDEX "GameBuild_gameSlug_version_key" ON "GameBuild"("gameSlug", "version");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_nameEn_key" ON "Tag"("nameEn");

-- CreateIndex
CREATE INDEX "_GameToTag_B_index" ON "_GameToTag"("B");

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_currentBuildId_fkey" FOREIGN KEY ("currentBuildId") REFERENCES "GameBuild"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBuild" ADD CONSTRAINT "GameBuild_gameSlug_fkey" FOREIGN KEY ("gameSlug") REFERENCES "Game"("slug") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GameToTag" ADD CONSTRAINT "_GameToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "Game"("slug") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GameToTag" ADD CONSTRAINT "_GameToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
