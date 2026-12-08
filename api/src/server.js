
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config({ path: '../.env' });

// Logger
const logger = require('./config/logger');
const pinoHttp = require('pino-http');

// Middleware de errores
const errorHandler = require('./middlewares/errorHandler');

// Importar rutas
const categoryRoutes = require('./routes/categoryRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Orígenes autorizados para acceder a la API
const allowedOrigins = [
    'https://task-flow-chi-snowy.vercel.app',
    'http://localhost:5173'
];

// Configuración de CORS
app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204
}));

// Middlewares generales
app.use(pinoHttp({ logger }));
app.use(express.json());

// Rutas principales
app.use('/api/categories', categoryRoutes);
app.use('/api/transactions', transactionRoutes);

// Función para comprobar la salud de MongoDB
function checkDatabaseHealth(req, res) {
    const isConnected = mongoose.connection.readyState === 1;

    return res.status(isConnected ? 200 : 503).json({
        status: isConnected ? 'ok' : 'error',
        service: 'TaskFlow API',
        database: isConnected ? 'connected' : 'disconnected'
    });
}

// Health check para Render
app.get('/health', checkDatabaseHealth);

// Se conserva la ruta anterior
app.get('/api/health', checkDatabaseHealth);

// Manejo de rutas inexistentes (404)
app.use((req, res, next) => {
    const error = new Error('Ruta no encontrada');
    error.statusCode = 404;
    next(error);
});

// Middleware centralizado de errores
app.use(errorHandler);

// Conectar MongoDB e iniciar servidor
async function startServer() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('La variable MONGO_URI no está configurada');
        }

        await mongoose.connect(process.env.MONGO_URI);

        logger.info('MongoDB conectado correctamente');

        app.listen(PORT, '0.0.0.0', () => {
            logger.info(`TaskFlow API ejecutándose en el puerto ${PORT}`);
        });

    } catch (error) {
        logger.error({ err: error }, 'Error al iniciar TaskFlow');
        process.exit(1);
    }
}

startServer();
