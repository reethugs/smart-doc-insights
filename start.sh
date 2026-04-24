#!/bin/sh
# Start Node.js backend
node /app/server.js &

# Start nginx
nginx -g 'daemon off;'