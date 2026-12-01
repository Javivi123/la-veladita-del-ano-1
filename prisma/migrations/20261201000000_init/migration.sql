-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'FIGHTER', 'JUDGE', 'ADMIN');

-- CreateEnum
CREATE TYPE "FightStatus" AS ENUM ('PROXIMAMENTE', 'APUESTAS_ABIERTAS', 'EN_DIRECTO', 'FINALIZADO');

-- CreateEnum
CREATE TYPE "FightOutcome" AS ENUM ('RED', 'BLUE', 'DRAW');

-- CreateEnum
CREATE TYPE "FinishMethod" AS ENUM ('DECISION_UNANIME', 'DECISION_DIVIDIDA', 'DECISION_MAYORITARIA', 'KO_TKO', 'ABANDONO', 'EMPATE');

-- CreateEnum
CREATE TYPE "BetMethodPick" AS ENUM ('KO_TKO', 'DECISION');

-- CreateEnum
CREATE TYPE "BetStatus" AS ENUM ('PENDIENTE', 'GANADA', 'PERDIDA', 'REEMBOLSADA');

-- CreateTable
CREATE TABLE "EventConfig" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "eventName" TEXT NOT NULL DEFAULT 'La Veladita del Año 1',
    "subtitle" TEXT NOT NULL DEFAULT 'Noche Oficial de Boxeo Amateur entre Amigos',
    "eventDate" TIMESTAMP(3) NOT NULL DEFAULT '2026-12-12 17:00:00 +00:00',
    "location" TEXT NOT NULL DEFAULT 'Casa de Guille',
    "roundsPerFight" INTEGER NOT NULL DEFAULT 4,
    "restSeconds" INTEGER NOT NULL DEFAULT 45,
    "roundDurationSeconds" INTEGER NOT NULL DEFAULT 120,
    "rulesText" TEXT NOT NULL DEFAULT '4 asaltos por combate · 45 segundos de descanso entre asaltos · Casco, bucal y guantes obligatorios · Respeto máximo dentro y fuera del ring.',
    "announcementBanner" TEXT NOT NULL DEFAULT '¡APUESTAS ABIERTAS CON V-COINS GRATUITAS! Regístrate en 10 segundos y recibe 1.000 V-Coins iniciales.',
    "streamUrl" TEXT,
    "allowFighterSelfBet" BOOLEAN NOT NULL DEFAULT false,
    "initialVCoins" INTEGER NOT NULL DEFAULT 1000,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "isVip" BOOLEAN NOT NULL DEFAULT false,
    "balance" INTEGER NOT NULL DEFAULT 1000,
    "fighterId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fighter" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "photoUrl" TEXT NOT NULL DEFAULT '/fighters/default-red.svg',
    "weightKg" DOUBLE PRECISION NOT NULL,
    "heightCm" INTEGER NOT NULL,
    "reachCm" INTEGER NOT NULL,
    "age" INTEGER NOT NULL DEFAULT 16,
    "stance" TEXT NOT NULL DEFAULT 'Diestro',
    "style" TEXT NOT NULL DEFAULT 'Pegador',
    "cornerCoach" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fighter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fight" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Peso Amateur',
    "isMainEvent" BOOLEAN NOT NULL DEFAULT false,
    "rounds" INTEGER NOT NULL DEFAULT 4,
    "status" "FightStatus" NOT NULL DEFAULT 'APUESTAS_ABIERTAS',
    "redFighterId" TEXT NOT NULL,
    "blueFighterId" TEXT NOT NULL,
    "winnerCorner" "FightOutcome",
    "winnerId" TEXT,
    "winMethod" "FinishMethod",
    "officialSummary" TEXT,
    "isSettled" BOOLEAN NOT NULL DEFAULT false,
    "settledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bet" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fightId" TEXT NOT NULL,
    "pickedCorner" "FightOutcome" NOT NULL,
    "pickedFighterId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "methodPick" "BetMethodPick",
    "oddsAtPlacement" DOUBLE PRECISION NOT NULL,
    "finalOdds" DOUBLE PRECISION,
    "methodHit" BOOLEAN NOT NULL DEFAULT false,
    "payout" INTEGER,
    "status" "BetStatus" NOT NULL DEFAULT 'PENDIENTE',
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Bet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JudgeScorecard" (
    "id" TEXT NOT NULL,
    "fightId" TEXT NOT NULL,
    "judgeId" TEXT NOT NULL,
    "r1Red" INTEGER NOT NULL DEFAULT 10,
    "r1Blue" INTEGER NOT NULL DEFAULT 9,
    "r2Red" INTEGER NOT NULL DEFAULT 10,
    "r2Blue" INTEGER NOT NULL DEFAULT 9,
    "r3Red" INTEGER NOT NULL DEFAULT 10,
    "r3Blue" INTEGER NOT NULL DEFAULT 9,
    "r4Red" INTEGER NOT NULL DEFAULT 10,
    "r4Blue" INTEGER NOT NULL DEFAULT 9,
    "totalRed" INTEGER NOT NULL DEFAULT 40,
    "totalBlue" INTEGER NOT NULL DEFAULT 36,
    "winnerPick" "FightOutcome" NOT NULL DEFAULT 'RED',
    "methodPick" "FinishMethod" NOT NULL DEFAULT 'DECISION_UNANIME',
    "verdictText" TEXT NOT NULL DEFAULT '',
    "bestMoment" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JudgeScorecard_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_fighterId_key" ON "User"("fighterId");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_balance_idx" ON "User"("balance");

-- CreateIndex
CREATE UNIQUE INDEX "Fighter_slug_key" ON "Fighter"("slug");

-- CreateIndex
CREATE INDEX "Fighter_name_idx" ON "Fighter"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Fight_slug_key" ON "Fight"("slug");

-- CreateIndex
CREATE INDEX "Fight_orderIndex_idx" ON "Fight"("orderIndex");

-- CreateIndex
CREATE INDEX "Fight_status_idx" ON "Fight"("status");

-- CreateIndex
CREATE INDEX "Bet_fightId_createdAt_idx" ON "Bet"("fightId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Bet_userId_createdAt_idx" ON "Bet"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Bet_createdAt_idx" ON "Bet"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "JudgeScorecard_fightId_idx" ON "JudgeScorecard"("fightId");

-- CreateIndex
CREATE UNIQUE INDEX "JudgeScorecard_fightId_judgeId_key" ON "JudgeScorecard"("fightId", "judgeId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_fighterId_fkey" FOREIGN KEY ("fighterId") REFERENCES "Fighter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fight" ADD CONSTRAINT "Fight_redFighterId_fkey" FOREIGN KEY ("redFighterId") REFERENCES "Fighter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fight" ADD CONSTRAINT "Fight_blueFighterId_fkey" FOREIGN KEY ("blueFighterId") REFERENCES "Fighter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fight" ADD CONSTRAINT "Fight_winnerId_fkey" FOREIGN KEY ("winnerId") REFERENCES "Fighter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bet" ADD CONSTRAINT "Bet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bet" ADD CONSTRAINT "Bet_fightId_fkey" FOREIGN KEY ("fightId") REFERENCES "Fight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bet" ADD CONSTRAINT "Bet_pickedFighterId_fkey" FOREIGN KEY ("pickedFighterId") REFERENCES "Fighter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JudgeScorecard" ADD CONSTRAINT "JudgeScorecard_fightId_fkey" FOREIGN KEY ("fightId") REFERENCES "Fight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JudgeScorecard" ADD CONSTRAINT "JudgeScorecard_judgeId_fkey" FOREIGN KEY ("judgeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

