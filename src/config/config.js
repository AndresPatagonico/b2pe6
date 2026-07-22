import dotenv from 'dotenv';
dotenv.config();

if (!process.env.MONGO_URL || !process.env.JWT_SECRET) {
    console.error("FATAL ERROR: Faltan variables de entorno obligatorias (MONGO_URL o JWT_SECRET).");
    process.exit(1);
}

export const config = {
    port: process.env.PORT || 8080,
    nodeEnv: process.env.NODE_ENV || 'development',
    dbUrl: process.env.MONGO_URL,
    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    }
};