import { NestFactory } from '@nestjs/core';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AppModule } from './app.module';
import { buildOpenApiDocument } from './swagger';

async function generate(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  const document = buildOpenApiDocument(app);
  const outPath = resolve(__dirname, '../openapi.json');

  writeFileSync(outPath, JSON.stringify(document, null, 2) + '\n');
  await app.close();

  console.log(`Wrote ${outPath}`);
}

void generate();
