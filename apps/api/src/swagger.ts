import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Dot Logs API')
    .setDescription(
      'Log monitoring SaaS — API contract, generated from NestJS DTOs.',
    )
    .setVersion('0.1.0')
    .build();

  return SwaggerModule.createDocument(app, config);
}
