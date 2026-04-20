#!/bin/bash

# BlockEngine Database Migration Script
# Manages and runs SQL migrations

set -e

MIGRATION_DIR="db/migrations"
MIGRATIONS_TABLE="schema_migrations"
DB_USER=${DB_USER:-blockengine}
DB_NAME=${DB_NAME:-blockengine}
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Determine if running in Docker or locally
if docker-compose ps db 2>/dev/null | grep -q "db"; then
    IN_DOCKER=true
else
    IN_DOCKER=false
fi

# Database connection command
run_sql() {
    if [ "$IN_DOCKER" = true ]; then
        docker-compose exec -T db psql -U "$DB_USER" -d "$DB_NAME" -c "$1"
    else
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "$1"
    fi
}

run_sql_file() {
    if [ "$IN_DOCKER" = true ]; then
        docker-compose exec -T db psql -U "$DB_USER" -d "$DB_NAME" -f "$1"
    else
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$1"
    fi
}

# Initialize migrations tracking table
init_migrations_table() {
    run_sql "CREATE TABLE IF NOT EXISTS $MIGRATIONS_TABLE (
        id SERIAL PRIMARY KEY,
        migration VARCHAR(255) UNIQUE NOT NULL,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );"
}

# Get list of applied migrations
get_applied_migrations() {
    if [ "$IN_DOCKER" = true ]; then
        docker-compose exec -T db psql -U "$DB_USER" -d "$DB_NAME" -tc \
            "SELECT migration FROM $MIGRATIONS_TABLE ORDER BY id;" 2>/dev/null || echo ""
    else
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -tc \
            "SELECT migration FROM $MIGRATIONS_TABLE ORDER BY id;" 2>/dev/null || echo ""
    fi
}

# Record migration
record_migration() {
    run_sql "INSERT INTO $MIGRATIONS_TABLE (migration) VALUES ('$1');"
}

# Get list of migration files
get_migration_files() {
    find "$MIGRATION_DIR" -name "*.sql" -type f | sort
}

# Check if migration was applied
is_migration_applied() {
    applied=$(get_applied_migrations)
    filename=$(basename "$1")
    echo "$applied" | grep -q "$filename" && echo "true" || echo "false"
}

# Main commands
case "${1:-status}" in
    status)
        echo -e "${YELLOW}📋 Migration Status${NC}"
        echo ""

        # Check if we can connect
        if ! run_sql "SELECT 1" > /dev/null 2>&1; then
            echo -e "${RED}❌ Cannot connect to database${NC}"
            echo "   Check DATABASE_URL and that database is running"
            exit 1
        fi

        # Initialize table if needed
        init_migrations_table

        echo "Applied migrations:"
        applied=$(get_applied_migrations)
        if [ -z "$applied" ]; then
            echo "  (none)"
        else
            echo "$applied" | while read migration; do
                [ -n "$migration" ] && echo -e "  ${GREEN}✓${NC} $migration"
            done
        fi

        echo ""
        echo "Pending migrations:"
        pending_count=0
        while IFS= read -r file; do
            [ -z "$file" ] && continue
            filename=$(basename "$file")
            if [ "$(is_migration_applied "$file")" = "false" ]; then
                echo -e "  ${YELLOW}○${NC} $filename"
                pending_count=$((pending_count + 1))
            fi
        done < <(get_migration_files)

        if [ $pending_count -eq 0 ]; then
            echo "  (none)"
        fi
        ;;

    up|migrate)
        echo -e "${YELLOW}🚀 Running Migrations${NC}"
        echo ""

        init_migrations_table

        migration_count=0
        while IFS= read -r file; do
            [ -z "$file" ] && continue
            filename=$(basename "$file")

            if [ "$(is_migration_applied "$file")" = "false" ]; then
                echo -e "${YELLOW}Running:${NC} $filename..."
                if run_sql_file "$file"; then
                    record_migration "$filename"
                    echo -e "  ${GREEN}✓${NC} Applied successfully"
                    migration_count=$((migration_count + 1))
                else
                    echo -e "  ${RED}✗${NC} Failed"
                    exit 1
                fi
            fi
        done < <(get_migration_files)

        echo ""
        if [ $migration_count -eq 0 ]; then
            echo -e "${GREEN}✓${NC} Database is up to date"
        else
            echo -e "${GREEN}✓${NC} Applied $migration_count migration(s)"
        fi
        ;;

    down)
        echo -e "${RED}⚠️  Warning: Rollback is not supported in this setup${NC}"
        echo ""
        echo "To rollback, you need to:"
        echo "1. Restore from a backup"
        echo "2. Manually delete records from $MIGRATIONS_TABLE"
        echo "3. Manually undo the SQL changes"
        echo ""
        echo "Consider creating rollback SQL files (e.g., 001_*.down.sql)"
        exit 1
        ;;

    reset)
        echo -e "${RED}⚠️  Warning: This will DELETE ALL DATA${NC}"
        read -p "Type 'yes' to confirm: " confirm

        if [ "$confirm" != "yes" ]; then
            echo "Cancelled"
            exit 1
        fi

        echo "Dropping all tables and resetting migrations..."

        # Drop all tables
        run_sql "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

        # Reinitialize
        init_migrations_table

        # Run all migrations
        echo "Re-running all migrations..."
        ./scripts/migrate.sh up

        echo -e "${GREEN}✓${NC} Database reset complete"
        ;;

    fresh)
        echo -e "${YELLOW}🔄 Fresh Database${NC}"
        ./scripts/migrate.sh reset
        ;;

    *)
        echo "BlockEngine Database Migration Tool"
        echo ""
        echo "Usage: ./scripts/migrate.sh [command]"
        echo ""
        echo "Commands:"
        echo "  status          Show migration status (default)"
        echo "  up, migrate     Run pending migrations"
        echo "  down            Rollback migrations (not supported)"
        echo "  reset           Reset database and re-run all migrations"
        echo "  fresh           Alias for reset"
        echo ""
        echo "Environment Variables:"
        echo "  DB_USER         Database user (default: blockengine)"
        echo "  DB_NAME         Database name (default: blockengine)"
        echo "  DB_HOST         Database host (default: localhost)"
        echo "  DB_PORT         Database port (default: 5432)"
        echo ""
        echo "Example:"
        echo "  ./scripts/migrate.sh status"
        echo "  ./scripts/migrate.sh up"
        echo "  DB_HOST=staging.db.com ./scripts/migrate.sh up"
        ;;
esac
