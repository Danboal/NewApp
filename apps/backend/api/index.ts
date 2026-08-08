import { NestFactory } from '@nestjs/core'
import { ExpressAdapter } from '@nestjs/platform-express'
import express from 'express'
import { AppModule } from '../src/app.module'

let cachedApp: express.Express | null = null

async function createApp(): Promise<express.Express> {
  if (cachedApp) {
    return cachedApp
  }

  const expressApp = express()
  const adapter = new ExpressAdapter(expressApp)
  const app = await NestFactory.create(AppModule, adapter)
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
  })
  await app.init()
  cachedApp = expressApp
  return expressApp
}

export default async function handler(req: express.Request, res: express.Response) {
  const app = await createApp()
  app(req, res)
}
