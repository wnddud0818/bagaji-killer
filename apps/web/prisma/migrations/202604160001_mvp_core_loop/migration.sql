-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "postgis";

-- CreateEnum
CREATE TYPE "Category" AS ENUM ('TAXI', 'SEAFOOD', 'STREET_FOOD', 'LODGING');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'VERIFIED', 'DISPUTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "FairnessFlag" AS ENUM ('FAIR', 'SUSPICIOUS', 'RIPOFF');

-- CreateEnum
CREATE TYPE "VoteKind" AS ENUM ('TRUST', 'DISTRUST', 'DUPLICATE');

-- CreateEnum
CREATE TYPE "TrustBadgeKind" AS ENUM ('HONEST_SCALE', 'HONEST_STORE', 'FAIR_PRICE', 'VERIFIED_LODGING');

-- CreateEnum
CREATE TYPE "EvidenceKind" AS ENUM ('PHOTO', 'RECEIPT', 'MENU_BOARD', 'METER');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "supabaseId" TEXT,
    "nickname" TEXT NOT NULL,
    "trustScore" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Venue" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "Category" NOT NULL,
    "address" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "area" TEXT,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "location" geography(Point,4326),
    "kakaoPlaceId" TEXT,
    "phone" TEXT,
    "openingHours" JSONB,
    "trustBadge" "TrustBadgeKind",
    "officialSource" TEXT,
    "officialContentId" TEXT,
    "officialContentTypeId" INTEGER,
    "officialTitle" TEXT,
    "officialImage" TEXT,
    "officialThumbnail" TEXT,
    "officialOverview" TEXT,
    "officialHomepage" TEXT,
    "officialTel" TEXT,
    "officialRaw" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "venueId" TEXT,
    "category" "Category" NOT NULL,
    "itemName" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "expectedPrice" INTEGER,
    "fairness" "FairnessFlag" NOT NULL DEFAULT 'SUSPICIOUS',
    "comment" TEXT,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "locationLabel" TEXT,
    "location" geography(Point,4326),
    "payload" JSONB NOT NULL DEFAULT '{}',
    "status" "ReportStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evidence" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "kind" "EvidenceKind" NOT NULL,
    "url" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "capturedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vote" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "kind" "VoteKind" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxiFareTable" (
    "id" TEXT NOT NULL,
    "region" TEXT NOT NULL DEFAULT '부산',
    "baseFare" INTEGER NOT NULL,
    "baseDistanceM" INTEGER NOT NULL,
    "perMeterFare" DOUBLE PRECISION NOT NULL,
    "perTimeFare" DOUBLE PRECISION NOT NULL,
    "nightMultiplier" DOUBLE PRECISION NOT NULL DEFAULT 1.2,
    "nightStartHour" INTEGER NOT NULL DEFAULT 23,
    "nightEndHour" INTEGER NOT NULL DEFAULT 4,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "effectiveTo" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaxiFareTable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeafoodDailyPrice" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "marketArea" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'kg',
    "lowPrice" INTEGER NOT NULL,
    "highPrice" INTEGER NOT NULL,
    "medianPrice" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "source" TEXT NOT NULL DEFAULT '사용자 평균',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SeafoodDailyPrice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LodgingFairPrice" (
    "id" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "roomType" TEXT NOT NULL,
    "fairMin" INTEGER NOT NULL,
    "fairMax" INTEGER NOT NULL,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "effectiveTo" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LodgingFairPrice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourOfficialPlace" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'VISIT_KOREA',
    "contentId" TEXT NOT NULL,
    "contentTypeId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "district" TEXT,
    "areaCode" TEXT,
    "signguCode" TEXT,
    "addr1" TEXT,
    "addr2" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "tel" TEXT,
    "homepage" TEXT,
    "image" TEXT,
    "thumbnail" TEXT,
    "overview" TEXT,
    "raw" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TourOfficialPlace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourCrowdForecast" (
    "id" TEXT NOT NULL,
    "sourcePlaceName" TEXT NOT NULL,
    "areaCode" TEXT NOT NULL,
    "signguCode" TEXT,
    "forecastDate" DATE NOT NULL,
    "crowdRate" DOUBLE PRECISION NOT NULL,
    "raw" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TourCrowdForecast_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourVisitorStat" (
    "id" TEXT NOT NULL,
    "scopeType" TEXT NOT NULL,
    "areaCode" TEXT NOT NULL,
    "signguCode" TEXT,
    "statDate" DATE NOT NULL,
    "visitorCount" DOUBLE PRECISION NOT NULL,
    "raw" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TourVisitorStat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_supabaseId_key" ON "User"("supabaseId");

-- CreateIndex
CREATE UNIQUE INDEX "Venue_kakaoPlaceId_key" ON "Venue"("kakaoPlaceId");

-- CreateIndex
CREATE UNIQUE INDEX "Venue_officialContentId_key" ON "Venue"("officialContentId");

-- CreateIndex
CREATE INDEX "Venue_category_idx" ON "Venue"("category");

-- CreateIndex
CREATE INDEX "Venue_district_idx" ON "Venue"("district");

-- CreateIndex
CREATE INDEX "Venue_area_idx" ON "Venue"("area");

-- CreateIndex
CREATE INDEX "Venue_location_gist_idx" ON "Venue" USING GIST ("location");

-- CreateIndex
CREATE INDEX "Report_category_createdAt_idx" ON "Report"("category", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Report_venueId_idx" ON "Report"("venueId");

-- CreateIndex
CREATE INDEX "Report_status_idx" ON "Report"("status");

-- CreateIndex
CREATE INDEX "Report_fairness_idx" ON "Report"("fairness");

-- CreateIndex
CREATE INDEX "Report_location_gist_idx" ON "Report" USING GIST ("location");

-- CreateIndex
CREATE INDEX "Vote_reportId_idx" ON "Vote"("reportId");

-- CreateIndex
CREATE UNIQUE INDEX "Vote_userId_reportId_kind_key" ON "Vote"("userId", "reportId", "kind");

-- CreateIndex
CREATE INDEX "TaxiFareTable_region_effectiveFrom_idx" ON "TaxiFareTable"("region", "effectiveFrom");

-- CreateIndex
CREATE INDEX "SeafoodDailyPrice_date_idx" ON "SeafoodDailyPrice"("date");

-- CreateIndex
CREATE INDEX "SeafoodDailyPrice_marketArea_idx" ON "SeafoodDailyPrice"("marketArea");

-- CreateIndex
CREATE UNIQUE INDEX "SeafoodDailyPrice_itemName_marketArea_date_key" ON "SeafoodDailyPrice"("itemName", "marketArea", "date");

-- CreateIndex
CREATE INDEX "LodgingFairPrice_area_season_idx" ON "LodgingFairPrice"("area", "season");

-- CreateIndex
CREATE UNIQUE INDEX "TourOfficialPlace_contentId_key" ON "TourOfficialPlace"("contentId");

-- CreateIndex
CREATE INDEX "TourOfficialPlace_contentTypeId_idx" ON "TourOfficialPlace"("contentTypeId");

-- CreateIndex
CREATE INDEX "TourOfficialPlace_areaCode_signguCode_idx" ON "TourOfficialPlace"("areaCode", "signguCode");

-- CreateIndex
CREATE INDEX "TourOfficialPlace_district_idx" ON "TourOfficialPlace"("district");

-- CreateIndex
CREATE INDEX "TourCrowdForecast_areaCode_signguCode_forecastDate_idx" ON "TourCrowdForecast"("areaCode", "signguCode", "forecastDate");

-- CreateIndex
CREATE UNIQUE INDEX "TourCrowdForecast_sourcePlaceName_areaCode_signguCode_forec_key" ON "TourCrowdForecast"("sourcePlaceName", "areaCode", "signguCode", "forecastDate");

-- CreateIndex
CREATE INDEX "TourVisitorStat_scopeType_areaCode_signguCode_statDate_idx" ON "TourVisitorStat"("scopeType", "areaCode", "signguCode", "statDate");

-- CreateIndex
CREATE UNIQUE INDEX "TourVisitorStat_scopeType_areaCode_signguCode_statDate_key" ON "TourVisitorStat"("scopeType", "areaCode", "signguCode", "statDate");

-- BackfillLocation
UPDATE "Venue"
SET "location" = ST_SetSRID(ST_MakePoint("lng", "lat"), 4326)::geography
WHERE "lat" IS NOT NULL
  AND "lng" IS NOT NULL
  AND "location" IS NULL;

-- BackfillLocation
UPDATE "Report"
SET "location" = ST_SetSRID(ST_MakePoint("lng", "lat"), 4326)::geography
WHERE "lat" IS NOT NULL
  AND "lng" IS NOT NULL
  AND "location" IS NULL;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;
