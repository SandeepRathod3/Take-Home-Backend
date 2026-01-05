
### 9. DESIGN.md

```markdown
# Design Decisions

## 1. Idempotency Implementation

### Session Creation/Upsert
- Used MongoDB's `findOneAndUpdate` with `upsert: true`
- This ensures that concurrent requests with the same sessionId result in only one document
- The operation is atomic at the database level
- Returns existing session if already exists

### Event Creation
- Created a unique compound index on `(sessionId, eventId)`
- This ensures eventId uniqueness within a session
- MongoDB's duplicate key error (code 11000) is caught and handled by returning the existing event
- This makes the endpoint idempotent for the same (sessionId, eventId) pair

### Session Completion
- Uses `findOneAndUpdate` which is idempotent by nature
- Multiple calls will set the status to "completed" and endedAt to the same values
- Returns the same result on subsequent calls

## 2. Concurrency Handling

### Atomic Operations
- All create/update operations use MongoDB's atomic operations
- `findOneAndUpdate` with upsert prevents race conditions in session creation
- Unique indexes prevent duplicate events

### Optimistic Approach
- Instead of using locks or transactions, we rely on MongoDB's atomicity
- This is suitable for this use case because:
  - The data model is not highly relational
  - Conflicts are rare and can be resolved by returning existing data
  - Performance is better than pessimistic locking

### Error Handling
- Duplicate key errors are handled gracefully
- Concurrent modifications to the same document are handled by MongoDB's document-level atomicity
- Proper HTTP status codes are returned for conflicts

## 3. MongoDB Indexing Strategy

### Conversation Collection Indexes
1. **sessionId (unique)**: Primary lookup key, ensures uniqueness
2. **status**: For querying sessions by status (e.g., find all active sessions)
3. **startedAt**: For time-based queries and sorting
4. **Composite index on (status, startedAt)**: For efficient filtering and sorting by both fields

### Event Collection Indexes
1. **sessionId**: Foreign key to conversation, for JOIN-like operations
2. **sessionId + eventId (unique compound)**: Ensures event uniqueness within session
3. **sessionId + timestamp**: For efficient sorting and pagination of events within a session
4. **timestamp**: For global event queries (optional, added for completeness)

### Index Trade-offs
- Added indexes for common query patterns
- Limited indexes to avoid write performance degradation
- Used compound indexes where multiple fields are frequently queried together

## 4. Scalability for Millions of Sessions

### Database Scaling
1. **Sharding**: 
   - Shard by `sessionId` for even distribution
   - Use hashed sharding to avoid hot spots

2. **Read/Write Separation**:
   - Set up MongoDB replica sets
   - Route read queries to secondaries
   - Keep writes on primary

3. **Index Optimization**:
   - Regularly analyze query patterns
   - Remove unused indexes
   - Consider partial indexes for frequently filtered queries

### Application Scaling
1. **Horizontal Scaling**:
   - Stateless application servers
   - Load balancer distributing traffic
   - Session affinity not required

2. **Caching Strategy**:
   - Redis cache for frequently accessed sessions
   - Cache invalidation on session updates
   - TTL-based expiration for completed sessions

3. **Event Streaming**:
   - For high-volume event ingestion, implement Kafka/RabbitMQ
   - Batch events before writing to MongoDB
   - Consider time-series database for events if query patterns support it

### API Design for Scale
1. **Pagination**: Implemented cursor-based pagination for events
2. **Response Compression**: Enable gzip compression
3. **Rate Limiting**: Implement at API gateway level
4. **Monitoring**: Track API response times, error rates, and database performance

## 5. Out of Scope Decisions

### Authentication & Authorization
- Not implemented as per requirements
- In production, would add JWT tokens, API keys, or OAuth
- Would implement role-based access control

### WebSocket/Real-time Updates
- Not required for the current API
- Would add if real-time event streaming was needed
- Could implement with Socket.IO or WebSockets

### Advanced Search
- Basic filtering is sufficient for MVP
- Could add ElasticSearch for full-text search of event payloads
- Would implement search service as separate microservice

### Analytics & Reporting
- Not part of core functionality
- Would implement with separate analytics pipeline
- Could use MongoDB aggregation or dedicated analytics database

### Background Jobs
- No queues or workers in this implementation
- In production, would add for:
  - Session cleanup (expired sessions)
  - Analytics processing
  - Notification sending

### Monitoring & Logging
- Basic console logging only
- Production would require:
  - Structured logging (Winston/Pino)
  - Distributed tracing (OpenTelemetry)
  - Metrics collection (Prometheus)
  - Alerting system

### Data Retention & Archiving
- No automatic data cleanup
- Production would need:
  - TTL indexes for automatic expiration
  - Archive strategy for old data
  - Compliance with data retention policies

### Rate Limiting
- Not implemented
- Would add at API gateway or application level
- Different limits for different endpoints

## 6. Trade-offs and Considerations

### Simplicity vs. Robustness
- Chose simplicity for the assignment
- Production would need more robust error handling and retry logic

### Immediate Consistency vs. Eventual Consistency
- Using immediate consistency for core operations
- Could consider eventual consistency for scalability in production

### Monolith vs. Microservices
- Single service for simplicity
- Could split into conversation service and event service at scale

### Technology Choices
- NestJS for structure and TypeScript support
- MongoDB for flexible schema and good performance for this use case
- Could consider PostgreSQL with JSONB if strong relational constraints were needed