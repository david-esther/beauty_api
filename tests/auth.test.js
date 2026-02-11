const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/utils/prismaClient');

const testUser = {
    email: 'test@example.com',
    password: 'password123',
    role: 'CLIENT'
};

describe('API Authentification', () => {
    beforeAll(async () => {
        await prisma.user.deleteMany({ where: { email: testUser.email } });
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    afterEach(async () => {
        await prisma.user.deleteMany({ where: { email: testUser.email } });
    });

    it('devrait inscrire un nouvel utilisateur avec succès', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('message', 'Utilisateur inscrit avec succès');
        expect(res.body.user).toHaveProperty('email', testUser.email);
        expect(res.body.user).not.toHaveProperty('password');
    });

    it("ne devrait pas inscrire un utilisateur avec un email déjà existant", async () => {
        await request(app).post('/api/auth/register').send(testUser);

        const res = await request(app).post('/api/auth/register').send(testUser);

        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('message', "Cet utilisateur existe déjà");
    });

    it("devrait connecter un utilisateur existant avec succès", async () => {
        await request(app).post('/api/auth/register').send(testUser);

        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: testUser.email, password: testUser.password });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('message', "Connexion réussie");
        expect(res.body).toHaveProperty('token');
        expect(res.body.user).toHaveProperty('email', testUser.email);
    });

    it("ne devrait pas connecter avec des identifiants invalides", async () => {
        await request(app).post('/api/auth/register').send(testUser);

        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: testUser.email, password: 'wrongpassword' });

        expect(res.statusCode).toEqual(401);
        expect(res.body).toHaveProperty('message', "Identifiants invalides");
    });

    it("ne devrait pas connecter avec un email inexistant", async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'nonexistent@example.com', password: 'anypassword' });

        expect(res.statusCode).toEqual(401);
        expect(res.body).toHaveProperty('message', "Identifiants invalides");
    });
});