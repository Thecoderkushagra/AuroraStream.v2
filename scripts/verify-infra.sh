#!/usr/bin/env bash
# ==============================================================================
# AURORASTREAM V2 - INFRASTRUCTURE VERIFICATION & SMOKE TEST SUITE
# ==============================================================================
# Validates container health, database schemas, Redis cache, Kafka broker,
# MinIO bucket provisioning, and Elasticsearch cluster status.
# ==============================================================================

set -eo pipefail

# Visual Colors & Glyphs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

CHECK_MARK="✔"
CROSS_MARK="✖"
INFO_MARK="ℹ"

FAILED_CHECKS=0
TOTAL_CHECKS=0

print_header() {
    echo -e "\n${BOLD}${CYAN}==============================================================================${NC}"
    echo -e "${BOLD}${CYAN} $1 ${NC}"
    echo -e "${BOLD}${CYAN}==============================================================================${NC}"
}

report_result() {
    local check_name="$1"
    local status="$2"
    local details="$3"

    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    if [ "$status" -eq 0 ]; then
        echo -e "  [${GREEN}${CHECK_MARK}${NC}] ${BOLD}${check_name}${NC}: ${GREEN}PASSED${NC} ${details:+(${details})}"
    else
        echo -e "  [${RED}${CROSS_MARK}${NC}] ${BOLD}${check_name}${NC}: ${RED}FAILED${NC} ${details:+(${details})}"
        FAILED_CHECKS=$((FAILED_CHECKS + 1))
    fi
}

# ------------------------------------------------------------------------------
# 1. Container Status & Health Validation
# ------------------------------------------------------------------------------
print_header "1. Validating Core Container Health"

CORE_CONTAINERS=("aurora-postgres" "aurora-redis" "aurora-kafka" "aurora-minio" "aurora-elasticsearch")

for container in "${CORE_CONTAINERS[@]}"; do
    if ! docker ps -a --format '{{.Names}}' | grep -q "^${container}$"; then
        report_result "Container Existence: ${container}" 1 "Container not found"
        continue
    fi

    STATUS=$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "${container}" 2>/dev/null || echo "unknown")
    
    if [[ "$STATUS" == "healthy" || "$STATUS" == "running" ]]; then
        report_result "Container Health: ${container}" 0 "State: ${STATUS}"
    else
        report_result "Container Health: ${container}" 1 "State: ${STATUS}"
    fi
done

# ------------------------------------------------------------------------------
# 2. PostgreSQL Multi-Database & Extension Verification
# ------------------------------------------------------------------------------
print_header "2. Verifying PostgreSQL Service Databases & Extensions"

PG_USER="${DB_USERNAME:-aurora_admin}"
PG_DATABASES=("aurora_auth_db" "aurora_catalog_db" "aurora_engagement_db")

for db in "${PG_DATABASES[@]}"; do
    # Check database connectivity
    if docker exec aurora-postgres psql -U "${PG_USER}" -d "${db}" -c '\q' >/dev/null 2>&1; then
        # Check uuid-ossp extension
        HAS_EXT=$(docker exec aurora-postgres psql -U "${PG_USER}" -d "${db}" -tAc "SELECT count(*) FROM pg_extension WHERE extname = 'uuid-ossp';" 2>/dev/null || echo "0")
        if [ "$HAS_EXT" -ge 1 ]; then
            report_result "PostgreSQL Database: ${db}" 0 "Connected, uuid-ossp enabled"
        else
            report_result "PostgreSQL Database: ${db}" 1 "Connected, but uuid-ossp NOT found"
        fi
    else
        report_result "PostgreSQL Database: ${db}" 1 "Failed to connect"
    fi
done

# ------------------------------------------------------------------------------
# 3. Redis In-Memory Operations Verification
# ------------------------------------------------------------------------------
print_header "3. Verifying Redis In-Memory Key-Value Operations"

# PING Test
REDIS_PING=$(docker exec aurora-redis redis-cli ping 2>/dev/null || echo "FAIL")
if [ "$REDIS_PING" == "PONG" ]; then
    report_result "Redis PING Probe" 0 "Received PONG"
else
    report_result "Redis PING Probe" 1 "Expected PONG, got ${REDIS_PING}"
fi

# SET & GET Test
TEST_KEY="aurora:smoke:test:$(date +%s)"
TEST_VAL="infra_online_verified"
docker exec aurora-redis redis-cli SET "${TEST_KEY}" "${TEST_VAL}" EX 60 >/dev/null 2>&1 || true
RETRIEVED_VAL=$(docker exec aurora-redis redis-cli GET "${TEST_KEY}" 2>/dev/null || echo "")

if [ "$RETRIEVED_VAL" == "$TEST_VAL" ]; then
    docker exec aurora-redis redis-cli DEL "${TEST_KEY}" >/dev/null 2>&1 || true
    report_result "Redis SET/GET/DEL Lifecycle" 0 "Key roundtrip verified with TTL"
else
    report_result "Redis SET/GET/DEL Lifecycle" 1 "Failed to retrieve written key"
fi

# ------------------------------------------------------------------------------
# 4. Apache Kafka KRaft Broker & Topic Query
# ------------------------------------------------------------------------------
print_header "4. Verifying Apache Kafka KRaft Cluster & Topics"

# Broker API versions query
if docker exec aurora-kafka /opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 >/dev/null 2>&1; then
    report_result "Kafka KRaft Broker API" 0 "Broker responded to API version queries"
else
    report_result "Kafka KRaft Broker API" 1 "Broker API version check failed"
fi

# Topic list query
TOPIC_LIST=$(docker exec aurora-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list 2>/dev/null || echo "ERROR")
if [ "$TOPIC_LIST" != "ERROR" ]; then
    report_result "Kafka Topic Listing" 0 "Cluster metadata reachable"
else
    report_result "Kafka Topic Listing" 1 "Failed to query cluster topics"
fi

# ------------------------------------------------------------------------------
# 5. MinIO S3 Object Storage & Bucket Provisioning Verification
# ------------------------------------------------------------------------------
print_header "5. Verifying MinIO Object Storage & Provisioned Buckets"

# Health live endpoint check
MINIO_HEALTH=$(docker exec aurora-minio curl -sf http://localhost:9000/minio/health/live 2>/dev/null && echo "OK" || echo "FAIL")
if [ "$MINIO_HEALTH" == "OK" ]; then
    report_result "MinIO S3 Health Check" 0 "Live endpoint responded 200 OK"
else
    report_result "MinIO S3 Health Check" 1 "Live endpoint unreachable"
fi

# Verify Buckets via minio client alias inside minio-provisioner or temporary mc check
REQUIRED_BUCKETS=("aurora-raw-uploads" "aurora-hls-streams")
for bucket in "${REQUIRED_BUCKETS[@]}"; do
    # Probe bucket via S3 API
    BUCKET_CHECK=$(docker run --rm --network aurora-network minio/mc alias set tmp http://minio:9000 minioadmin minioadmin >/dev/null 2>&1 && docker run --rm --network aurora-network minio/mc ls "tmp/${bucket}" >/dev/null 2>&1 && echo "EXISTS" || echo "MISSING")
    if [ "$BUCKET_CHECK" == "EXISTS" ]; then
        report_result "MinIO Bucket: ${bucket}" 0 "Bucket exists and accessible"
    else
        report_result "MinIO Bucket: ${bucket}" 1 "Bucket not found or permission denied"
    fi
done

# ------------------------------------------------------------------------------
# 6. Elasticsearch Cluster Health Verification
# ------------------------------------------------------------------------------
print_header "6. Verifying Elasticsearch 8.x Cluster Health"

ES_HEALTH_JSON=$(docker exec aurora-elasticsearch curl -sf -X GET "http://localhost:9200/_cluster/health" 2>/dev/null || echo "")

if [ -n "$ES_HEALTH_JSON" ]; then
    CLUSTER_STATUS=$(echo "$ES_HEALTH_JSON" | grep -o '"status":"[^"]*"' | cut -d'"' -f4 || echo "unknown")
    CLUSTER_NAME=$(echo "$ES_HEALTH_JSON" | grep -o '"cluster_name":"[^"]*"' | cut -d'"' -f4 || echo "unknown")
    
    if [[ "$CLUSTER_STATUS" == "green" || "$CLUSTER_STATUS" == "yellow" ]]; then
        report_result "Elasticsearch Cluster Status" 0 "Status: ${CLUSTER_STATUS}, Cluster: ${CLUSTER_NAME}"
    else
        report_result "Elasticsearch Cluster Status" 1 "Status: ${CLUSTER_STATUS}"
    fi
else
    report_result "Elasticsearch Cluster Status" 1 "Failed to query http://localhost:9200/_cluster/health"
fi

# ------------------------------------------------------------------------------
# Verification Summary
# ------------------------------------------------------------------------------
print_header "Verification Summary"
echo -e "  Total Checks Executed : ${BOLD}${TOTAL_CHECKS}${NC}"
echo -e "  Passed Checks          : ${BOLD}${GREEN}$((TOTAL_CHECKS - FAILED_CHECKS))${NC}"
echo -e "  Failed Checks          : ${BOLD}${RED}${FAILED_CHECKS}${NC}"

if [ "$FAILED_CHECKS" -eq 0 ]; then
    echo -e "\n  ${GREEN}${BOLD}${CHECK_MARK} ALL INFRASTRUCTURE SERVICES ARE FULLY OPERATIONAL AND VERIFIED!${NC}\n"
    exit 0
else
    echo -e "\n  ${RED}${BOLD}${CROSS_MARK} INFRASTRUCTURE VERIFICATION FAILED WITH ${FAILED_CHECKS} ERRORS!${NC}\n"
    exit 1
fi
