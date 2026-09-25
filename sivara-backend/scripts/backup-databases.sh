#!/usr/bin/env bash
# ==============================================================================
# SIVARA LMS v2 — Automated Multi-Tenant PostgreSQL Backup Script
#
# Dumps:
#   1. sivara_central (Central database: tenants, superadmins, audit logs)
#   2. All tenant databases (pattern: sivara_tenant_*)
#
# Features:
#   - gzip compression
#   - MD5 integrity checksums
#   - Cloudflare R2 / S3-compatible offsite upload (optional)
#   - Automatic local retention cleanup (default: 14 days)
#   - Error notification logging
# ==============================================================================

set -euo pipefail

# Configuration
BACKUP_DIR="${BACKUP_DIR:-/var/backups/sivara}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DATE_DAY=$(date +"%Y%m%d")
RETENTION_DAYS="${RETENTION_DAYS:-14}"

# Database connection credentials
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
export PGPASSWORD="${DB_PASSWORD:-root}"

CENTRAL_DB_NAME="${CENTRAL_DB_NAME:-sivara_central}"
TENANT_PREFIX="${DEFAULT_TENANT_DB_PREFIX:-sivara_tenant_}"

# R2 / S3 Offsite Configuration (Optional)
ENABLE_R2_UPLOAD="${ENABLE_R2_UPLOAD:-false}"
R2_ENDPOINT="${R2_ENDPOINT:-}"
R2_BACKUP_BUCKET="${R2_BACKUP_BUCKET:-sivara-backups}"

# Ensure backup directories exist
TODAY_DIR="${BACKUP_DIR}/${DATE_DAY}"
mkdir -p "${TODAY_DIR}"
LOG_FILE="${BACKUP_DIR}/backup_${DATE_DAY}.log"

log() {
  local msg="[$(date +'%Y-%m-%d %H:%M:%S')] $1"
  echo "$msg"
  echo "$msg" >> "${LOG_FILE}"
}

error_exit() {
  log "ERROR: $1"
  exit 1
}

log "=== Starting SIVARA LMS Database Backup: ${TIMESTAMP} ==="

# ------------------------------------------------------------------------------
# 1. Backup Central Database
# ------------------------------------------------------------------------------
CENTRAL_FILE="${TODAY_DIR}/${CENTRAL_DB_NAME}_${TIMESTAMP}.sql.gz"
log "Backing up Central Database: ${CENTRAL_DB_NAME} -> ${CENTRAL_FILE}"

if pg_dump -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${CENTRAL_DB_NAME}" --clean --if-exists | gzip > "${CENTRAL_FILE}"; then
  md5sum "${CENTRAL_FILE}" > "${CENTRAL_FILE}.md5"
  CENTRAL_SIZE=$(du -h "${CENTRAL_FILE}" | cut -f1)
  log "Central DB backup SUCCESS (${CENTRAL_SIZE})"
else
  error_exit "Failed to dump central database: ${CENTRAL_DB_NAME}"
fi

# ------------------------------------------------------------------------------
# 2. Discover and Backup All Tenant Databases
# ------------------------------------------------------------------------------
log "Discovering tenant databases matching '${TENANT_PREFIX}%'..."
TENANT_DBS=$(psql -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${CENTRAL_DB_NAME}" -t -A -c \
  "SELECT datname FROM pg_database WHERE datname LIKE '${TENANT_PREFIX}%' ORDER BY datname;")

if [ -z "${TENANT_DBS}" ]; then
  log "WARNING: No tenant databases found matching prefix '${TENANT_PREFIX}'."
else
  TENANT_COUNT=$(echo "${TENANT_DBS}" | wc -l)
  log "Found ${TENANT_COUNT} tenant database(s). Starting backups..."

  for T_DB in ${TENANT_DBS}; do
    T_FILE="${TODAY_DIR}/${T_DB}_${TIMESTAMP}.sql.gz"
    log "Dumping tenant: ${T_DB}..."

    if pg_dump -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${T_DB}" --clean --if-exists | gzip > "${T_FILE}"; then
      md5sum "${T_FILE}" > "${T_FILE}.md5"
      T_SIZE=$(du -h "${T_FILE}" | cut -f1)
      log "  [OK] ${T_DB} (${T_SIZE})"
    else
      log "  [FAIL] Failed to dump ${T_DB} — continuing with other tenants..."
    fi
  done
fi

# ------------------------------------------------------------------------------
# 3. Offsite Upload to Cloudflare R2 (Optional)
# ------------------------------------------------------------------------------
if [ "${ENABLE_R2_UPLOAD}" = "true" ] && [ -n "${R2_ENDPOINT}" ]; then
  log "Uploading backups to Cloudflare R2 (${R2_BACKUP_BUCKET})..."
  if command -v aws &> /dev/null; then
    aws s3 cp "${TODAY_DIR}" "s3://${R2_BACKUP_BUCKET}/${DATE_DAY}/" \
      --recursive \
      --endpoint-url "${R2_ENDPOINT}" && log "R2 upload complete." || log "WARNING: R2 upload failed."
  else
    log "WARNING: AWS CLI not installed. Skipping R2 offsite upload."
  fi
fi

# ------------------------------------------------------------------------------
# 4. Retention Policy: Cleanup Local Backups Older Than RETENTION_DAYS
# ------------------------------------------------------------------------------
log "Cleaning up local backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}" -type d -mindepth 1 -maxdepth 1 -mtime "+${RETENTION_DAYS}" -exec rm -rf {} + 2>/dev/null || true
log "Retention cleanup complete."

log "=== SIVARA LMS Backup Completed Successfully ==="

