#!/bin/bash

# Neo4j Schema Browser Startup Script
echo "🚀 Starting Neo4j Schema Browser..."

# Kill any existing processes on port 3000
echo "🔄 Cleaning up existing processes..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
pkill -f "react-scripts" 2>/dev/null || true

# Navigate to project directory
cd "$(dirname "$0")"
echo "📁 Working directory: $(pwd)"

# Check if Neo4j is running
echo "🗄️  Checking Neo4j status..."
if ! brew services list neo4j | grep -q "started"; then
    echo "⚠️  Neo4j not running. Starting Neo4j..."
    brew services start neo4j
    echo "⏳ Waiting for Neo4j to start..."
    sleep 5
else
    echo "✅ Neo4j is already running"
fi

# Start the React development server
echo "🌐 Starting React development server..."
npm start

echo "✅ Neo4j Schema Browser should be available at http://localhost:3000"