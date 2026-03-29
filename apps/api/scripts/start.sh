#!/bin/sh
set -e

node_modules/.bin/prisma db push --schema apps/api/prisma/schema.prisma
node apps/api/dist/db/seed.js
node apps/api/dist/server.js

