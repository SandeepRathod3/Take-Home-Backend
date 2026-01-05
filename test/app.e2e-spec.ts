import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('ConversationController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should create a new session', () => {
    const sessionId = `test-session-${Date.now()}`;
    
    return request(app.getHttpServer())
      .post('/sessions')
      .send({
        sessionId,
        language: 'en',
        metadata: { test: true },
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.sessionId).toBe(sessionId);
        expect(res.body.status).toBe('initiated');
      });
  });

  it('should return existing session on duplicate create', async () => {
    const sessionId = `test-session-${Date.now()}`;
    
    // First request
    await request(app.getHttpServer())
      .post('/sessions')
      .send({ sessionId, language: 'fr' })
      .expect(201);

    // Second request with same sessionId
    return request(app.getHttpServer())
      .post('/sessions')
      .send({ sessionId, language: 'es' }) // Different language
      .expect(201)
      .expect((res) => {
        expect(res.body.sessionId).toBe(sessionId);
        expect(res.body.language).toBe('fr'); // Should keep original language
      });
  });

  it('should add event to session', async () => {
    const sessionId = `test-session-${Date.now()}`;
    
    // Create session first
    await request(app.getHttpServer())
      .post('/sessions')
      .send({ sessionId })
      .expect(201);

    // Add event
    return request(app.getHttpServer())
      .post(`/sessions/${sessionId}/events`)
      .send({
        eventId: 'event-1',
        type: 'user_speech',
        payload: { text: 'Hello' },
      })
      .expect(201);
  });

  it('should get session with events', async () => {
    const sessionId = `test-session-${Date.now()}`;
    
    // Create session
    await request(app.getHttpServer())
      .post('/sessions')
      .send({ sessionId })
      .expect(201);

    // Get session
    return request(app.getHttpServer())
      .get(`/sessions/${sessionId}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.sessionId).toBe(sessionId);
        expect(res.body.events).toBeDefined();
      });
  });

  it('should complete session', async () => {
    const sessionId = `test-session-${Date.now()}`;
    
    // Create session
    await request(app.getHttpServer())
      .post('/sessions')
      .send({ sessionId })
      .expect(201);

    // Complete session
    return request(app.getHttpServer())
      .post(`/sessions/${sessionId}/complete`)
      .expect(201)
      .expect((res) => {
        expect(res.body.status).toBe('completed');
        expect(res.body.endedAt).toBeDefined();
      });
  });
});