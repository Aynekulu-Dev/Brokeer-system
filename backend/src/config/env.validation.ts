import * as Joi from 'joi';

// ConfigModule runs every process.env value through this schema on boot.
// A missing DATABASE_URL or JWT_SECRET now throws immediately with a clear
// message instead of failing later with a confusing runtime error.
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(4000),
  CORS_ORIGIN: Joi.string().uri().default('http://localhost:3000'),
  PUBLIC_BASE_URL: Joi.string().uri().default('http://localhost:4000'),
  UPLOAD_DIR: Joi.string().default('./uploads'),

  DATABASE_URL: Joi.string().required(),

  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default('7d'),

  TELEGRAM_BOT_TOKEN: Joi.string().allow('').optional(),
  TELEGRAM_ADMIN_CHAT_ID: Joi.string().allow('').optional(),
});
