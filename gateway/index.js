import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

const app = express();
const PORT = 8080;

// Configuration Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Covoiturage Gateway',
      version: '1.0.0',
      description: 'Documentation de la Gateway et des micro-services',
    },
    servers: [{ url: 'http://localhost:8080' }],
  },
  apis: ['./index.js'],
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Proxy vers les services
app.use('/auth', createProxyMiddleware({ 
    target: 'http://auth-service:3000', // Docker utilise le port interne
    changeOrigin: true 
}));

app.use('/trajets', createProxyMiddleware({ 
    target: 'http://trajet-service:3000', 
    changeOrigin: true 
}));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[OK] Gateway active sur le port ${PORT}`);
  console.log(`[OK] Documentation : http://localhost:${PORT}/api-docs`);
});