-- ==============================================================================
-- AURORASTREAM V2 - MULTI-DATABASE INITIALIZATION SCRIPT
-- ==============================================================================
-- This script provisions the dedicated microservice databases and required
-- extensions upon initial PostgreSQL container startup.
-- ==============================================================================

-- 1. Provision Auth & User Service Database
SELECT 'CREATE DATABASE aurora_auth_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'aurora_auth_db')\gexec

-- 2. Provision Video Catalog & Studio Service Database
SELECT 'CREATE DATABASE aurora_catalog_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'aurora_catalog_db')\gexec

-- 3. Provision Engagement & Playback Service Database
SELECT 'CREATE DATABASE aurora_engagement_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'aurora_engagement_db')\gexec

-- ------------------------------------------------------------------------------
-- Configure Extensions on aurora_auth_db
-- ------------------------------------------------------------------------------
\c aurora_auth_db
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- Configure Extensions on aurora_catalog_db
-- ------------------------------------------------------------------------------
\c aurora_catalog_db
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- Configure Extensions on aurora_engagement_db
-- ------------------------------------------------------------------------------
\c aurora_engagement_db
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
