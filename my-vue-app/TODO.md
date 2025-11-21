# Database Sync Fix Plan

## Information Gathered
- The app has a Vue.js frontend with Pinia stores and an Express.js backend with MySQL database.
- Server.js provides API endpoints for CRUD operations on users, sales, expenses, inventory, notifications.
- dataStore.js manages frontend state, with fallback to db.json when server is unavailable.
- Only inventory has local override and sync mechanism; other data types (sales, expenses, users, notifications) lack this, causing sync issues.
- Database schema and migration scripts exist but may not be initialized.
- Server is not currently running (no active terminals).

## Plan
1. Initialize database and migrate data from db.json to MySQL.
2. Start the backend server.
3. Implement local override and sync mechanisms for all data types in dataStore.js.
4. Add periodic sync functionality to push local changes to server when available.
5. Update fetch actions to merge server data with local overrides.

## Dependent Files to Edit
- my-vue-app/src/stores/dataStore.js: Add local overrides and sync for all data types.
- my-vue-app/src/main.js: Add sync on app initialization.

## Followup Steps
- Run database initialization and migration scripts.
- Start the server.
- Test bidirectional sync between frontend and database.
- Verify changes in one reflect in the other.

## Progress
- [x] Created .env file with database credentials.
- [ ] Database initialization (failed - MySQL not running).
- [ ] Data migration.
- [ ] Server startup.
- [ ] Implement sync in dataStore.js.
- [ ] Add sync in main.js.
- [ ] Test sync functionality.
