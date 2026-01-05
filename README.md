# Conversation Session Service

A backend service for managing conversation sessions and events for a Voice AI platform.

## Features

- Create/Upsert conversation sessions (idempotent)
- Add events to sessions (idempotent per session)
- Get session details with paginated events
- Complete sessions
- MongoDB with proper indexing
- Input validation
- Error handling

## Tech Stack

- Node.js with TypeScript
- NestJS framework
- MongoDB with Mongoose
- Docker (for MongoDB)

## Prerequisites

- Node.js (v18 or higher)
- Docker and Docker Compose
- npm or yarn

## Setup

### 1. Clone and Install Dependencies

```bash
npm install

## MongoDB Atlas Setup (Cloud - Recommended)

1. **Create a free MongoDB Atlas account:**
   - Go to https://www.mongodb.com/cloud/atlas
   - Click "Try Free"
   - Sign up with Google, GitHub, or email

2. **Create a cluster:**
   - Click "Create" on your project
   - Choose FREE tier (M0)
   - Select region closest to you
   - Click "Create Cluster" (takes 1-3 minutes)

3. **Create database user:**
   - Go to "Database Access" → "Add New Database User"
   - Choose "Password" authentication
   - Create username and password
   - Give "Atlas Admin" role
   - Click "Add User"

4. **Get your connection string:**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Select "Node.js" driver
   - Copy the connection string
   - Replace `<password>` with your actual password
   - Replace `myFirstDatabase` with `conversation`

5. **Update your `.env` file:**     

6. **Add your IP address to whitelist (optional but recommended):**
- Go to "Network Access" → "Add IP Address"
- Click "Add Current IP Address"
- Or add `0.0.0.0/0` to allow from anywhere (less secure)