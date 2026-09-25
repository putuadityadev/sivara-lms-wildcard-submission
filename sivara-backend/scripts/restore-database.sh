#!/usr/bin/env bash
# ==============================================================================
# SIVARA LMS v2 — Database Restore Utility Script
#
# Usage:
#   ./restore-database.sh <database_name> <path_to_backup.sql.gz>
#
# Example:
#   ./restore-database.sh sivara_central /var/backups/sivara/20260921/sivara_central_20260921_020000.sql.gz
#   ./restore-database.sh sivara_tenant_spensix /var/backups/sivara/20260921/sivara_tenant_spensix_20260921_020000.sql.gz
# ==============================================================================

set -euo pipefail

if [ "$#" -ne 2 ]; then
  echo "Usage: $0 <target_database_name> <path_to_backup.sql.gz>"
  exit 1
fi

TARGET_DB="$1"
BACKUP_FILE="$2"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "ERROR: Backup file does not exist: ${BACKUP_FILE}"
  exit 1
fi

# Database connection credentials
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
export PGPASSWORD="${DB_PASSWORD:-root}"

echo "======================================================================"
echo "⚠️  WARNING: DATABASE RESTORE OPERATION"
echo "Target Database : ${TARGET_DB}"
echo "Host            : ${DB_HOST}:${DB_PORT} (User: ${DB_USER})"
echo "Backup Archive  : ${BACKUP_FILE}"
echo "======================================================================"
read -p "Are you sure you want to OVERWRITE '${TARGET_DB}'? (yes/N): " CONFIRM

if [ "${CONFIRM}" != "yes" ]; then
  echo "Restore cancelled by user."
  exit 0
fi

# 1. Verify MD5 Checksum if available
MD5_FILE="${BACKUP_FILE}.md5"
if [ -f "${MD5_FILE}" ]; then
  echo "--> Verifying MD5 checksum..."
  if md5sum -c "${MD5_FILE}"; then
    echo "    [OK] MD5 checksum verified successfully."
  else
    echo "ERROR: Checksum mismatch! The backup archive may be corrupted."
    exit 1
  fi
fi

# 2. Terminate existing connections to the target DB
echo "--> Terminating existing connections to ${TARGET_DB}..."
psql -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${TARGET_DB}' AND pid <> pg_backend_pid();" > /dev/null 2>&1 || true

# 3. Create database if it does not exist
echo "--> Ensuring database '${TARGET_DB}' exists..."
psql -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d postgres -c \
  "SELECT 1 FROM pg_database WHERE datname = '${TARGET_DB}';" | grep -q 1 || \
  psql -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d postgres -c "CREATE DATABASE \"${TARGET_DB}\";"

# 4. Stream restore via gunzip and psql
echo "--> Restoring database data..."
if gunzip -c "${BACKUP_FILE}" | psql -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${TARGET_DB}" --quiet --single-transaction; then
  echo "======================================================================"
  echo "✅ RESTORE COMPLETED SUCCESSFULLY for database: ${TARGET_DB}"
  echo "======================================================================"
else
  echo "======================================================================"
  echo "❌ RESTORE FAILED for database: ${TARGET_DB}"
  echo "======================================================================"
  exit 1
fi

