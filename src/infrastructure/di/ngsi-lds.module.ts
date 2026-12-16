import { Module } from '@nestjs/common';
import { ManageNgsiLdsUseCase } from '../../application/use-cases/ngsi-lds/manage-ngsi-lds.use-case';
import { NgsiLdsController } from '../../presentation/http/controllers/ngsi-lds.controller';

@Module({
  controllers: [NgsiLdsController],
  providers: [
    {
      provide: ManageNgsiLdsUseCase,
      useFactory: () => new ManageNgsiLdsUseCase(),
    },
  ],
})
export class NgsiLdsModule {}
