
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../server');
const db = require('../database');

describe('Recipe Sharing API Tests', () => {

  // Check that the health endpoint works
  test('GET /api/health returns healthy status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('healthy');
    expect(response.body.timestamp).toBeDefined();
  });

  // Check that all recipes can be retrieved
  test('GET /api/recipes returns a list of recipes', async () => {
    const response = await request(app).get('/api/recipes');

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  // Check that a recipe can be created
  test('POST /api/recipes creates a new recipe', async () => {
    const newRecipe = {
      name: 'Test Chocolate Cake',
      ingredients: 'Flour, sugar, cocoa',
      instructions: 'Mix ingredients and bake.',
      cookTime: '30 minutes'
    };

    const response = await request(app)
      .post('/api/recipes')
      .send(newRecipe);

    expect(response.statusCode).toBe(201);
    expect(response.body.name).toBe(newRecipe.name);
    expect(response.body.id).toBeDefined();
  });

  // Check that missing information is rejected
  test('POST /api/recipes rejects incomplete recipe data', async () => {
    const response = await request(app)
      .post('/api/recipes')
      .send({
        name: 'Incomplete Recipe'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('All fields are required');
  });

  // Check that a recipe can be retrieved by ID
  test('GET /api/recipes/:id returns one recipe', async () => {
    const created = await request(app)
      .post('/api/recipes')
      .send({
        name: 'Test Pasta',
        ingredients: 'Pasta and sauce',
        instructions: 'Cook pasta and add sauce.',
        cookTime: '20 minutes'
      });

    const response = await request(app)
      .get(`/api/recipes/${created.body.id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.name).toBe('Test Pasta');
  });

  // Check that missing recipes return a 404 error
  test('GET /api/recipes/:id returns 404 for missing recipe', async () => {
    const response = await request(app).get('/api/recipes/999999');

    expect(response.statusCode).toBe(404);
    expect(response.body.error).toBe('Recipe not found');
  });

  // Check that a recipe can be deleted
  test('DELETE /api/recipes/:id deletes a recipe', async () => {
    const created = await request(app)
      .post('/api/recipes')
      .send({
        name: 'Recipe to Delete',
        ingredients: 'Test ingredients',
        instructions: 'Test instructions',
        cookTime: '10 minutes'
      });

    const response = await request(app)
      .delete(`/api/recipes/${created.body.id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Recipe deleted successfully');
  });

  // Close the database after all tests finish
  afterAll((done) => {
    db.close(done);
  });
});
