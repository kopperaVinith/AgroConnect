process.env.NODE_ENV = 'test';
process.env.USE_MEMORY_DB = 'true';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');

describe('AgroConnect MERN API Integration Tests', () => {
  let farmerToken = '';
  let buyerToken = '';
  let produceId = '';
  let orderId = '';

  before(async () => {
    await connectDB();
  });

  after(async () => {
    await disconnectDB();
  });

  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.service, 'AgroConnect API');
  });

  it('registers a farmer and a buyer, and rejects duplicate emails', async () => {
    const farmerRes = await request(app).post('/api/auth/register').send({
      name: 'Ramesh Patel',
      email: 'ramesh@test.com',
      password: 'password123',
      role: 'farmer',
      farmName: 'Green Valley Farm',
      location: 'Nashik, Maharashtra',
      phone: '9876543210',
    });
    assert.equal(farmerRes.status, 201);
    assert.ok(farmerRes.body.token);
    assert.equal(farmerRes.body.user.role, 'farmer');
    farmerToken = farmerRes.body.token;

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Duplicate',
      email: 'ramesh@test.com',
      password: 'password123',
      role: 'farmer',
      location: 'Nashik',
    });
    assert.equal(dupRes.status, 409);

    const buyerRes = await request(app).post('/api/auth/register').send({
      name: 'Anita Sharma',
      email: 'anita@test.com',
      password: 'password123',
      role: 'buyer',
      location: 'Pune, Maharashtra',
    });
    assert.equal(buyerRes.status, 201);
    buyerToken = buyerRes.body.token;
  });

  it('enforces role-based access and validates produce creation', async () => {
    // Buyer cannot create produce
    const forbidden = await request(app)
      .post('/api/produce')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        cropName: 'Tomatoes',
        category: 'Vegetables',
        quantity: 50,
        pricePerUnit: 30,
        harvestDate: '2026-12-01',
        location: 'Pune',
      });
    assert.equal(forbidden.status, 403);

    // Invalid payload returns 400
    const badReq = await request(app)
      .post('/api/produce')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ cropName: 'A' });
    assert.equal(badReq.status, 400);

    // Farmer creates produce
    const created = await request(app)
      .post('/api/produce')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Organic Red Onions',
        category: 'Vegetables',
        quantity: 30,
        unit: 'kg',
        pricePerUnit: 40,
        harvestDate: '2026-12-05',
        location: 'Nashik, Maharashtra',
        isOrganic: true,
        description: 'Freshly harvested onions.',
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.status, 'available');
    produceId = created.body.data._id;
  });

  it('filters produce listings and rejects invalid IDs', async () => {
    const listRes = await request(app).get('/api/produce?category=Vegetables&organic=true');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].cropName, 'Organic Red Onions');

    const invalidId = await request(app).get('/api/produce/not-an-id');
    assert.equal(invalidId.status, 400);
  });

  it('places an order, decrements stock, and prevents over-ordering', async () => {
    // Over-order fails
    const overOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        produceId,
        quantity: 99,
        deliveryAddress: '14 Market Yard, Pune',
      });
    assert.equal(overOrder.status, 400);

    // Valid order for 22 kg leaves 8 kg -> status becomes low_stock
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        produceId,
        quantity: 22,
        deliveryAddress: '14 Market Yard, Pune',
        notes: 'Deliver before noon',
      });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.data.totalPrice, 22 * 40);
    assert.equal(orderRes.body.data.status, 'Pending');
    orderId = orderRes.body.data._id;

    const produceAfter = await request(app).get(`/api/produce/${produceId}`);
    assert.equal(produceAfter.body.data.quantity, 8);
    assert.equal(produceAfter.body.data.status, 'low_stock');
  });

  it('prevents deleting produce with active orders and restores stock on cancel', async () => {
    const blockedDelete = await request(app)
      .delete(`/api/produce/${produceId}`)
      .set('Authorization', `Bearer ${farmerToken}`);
    assert.equal(blockedDelete.status, 400);

    const cancelRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'Cancelled' });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.status, 'Cancelled');

    const produceRestored = await request(app).get(`/api/produce/${produceId}`);
    assert.equal(produceRestored.body.data.quantity, 30);
    assert.equal(produceRestored.body.data.status, 'available');

    // Now deletion succeeds
    const deleted = await request(app)
      .delete(`/api/produce/${produceId}`)
      .set('Authorization', `Bearer ${farmerToken}`);
    assert.equal(deleted.status, 200);
  });
});
