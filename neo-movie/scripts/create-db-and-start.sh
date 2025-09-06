#!/usr/bin/env sh
set -e

# Wait for DATABASE_URL to be available and for Postgres to accept connections
echo "Waiting for database (DATABASE_URL=${DATABASE_URL})..."

# Extract host and port from DATABASE_URL (simple parse, assumes postgresql://user:pass@host:port/db)
get_host() {
  echo "$DATABASE_URL" | sed -n 's|.*@\([^:/]*\).*|\1|p'
}
get_port() {
  echo "$DATABASE_URL" | sed -n 's|.*:\([0-9]*\)/.*|\1|p' | awk '{if($0=="$DATABASE_URL") print "5432"; else print $0}'
}
HOST=$(get_host)
PORT=$(get_port)

# Fallbacks
: ${HOST:=postgres}
: ${PORT:=5432}

# wait-for-it loop
max_retries=30
i=0
until nc -z "$HOST" "$PORT"; do
  i=$((i+1))
  if [ "$i" -ge "$max_retries" ]; then
    echo "Timed out waiting for database at $HOST:$PORT"
    exit 1
  fi
  echo "Waiting for $HOST:$PORT... ($i/$max_retries)"
  sleep 2
done

# push prisma schema
echo "Running prisma db push..."
npx prisma db push --force-reset

# push seed
echo "Running prisma db seed..."
npm run db:seed

# start the app
if [ "$1" = "dev" ]; then
  exec npm run dev -- -H 0.0.0.0
else
  exec npm start
fi
