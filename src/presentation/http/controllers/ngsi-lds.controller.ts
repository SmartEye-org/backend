import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ManageNgsiLdsUseCase } from '../../../application/use-cases/ngsi-lds/manage-ngsi-lds.use-case';

@ApiTags('ngsi-ld')
@Controller('ngsi-lds')
export class NgsiLdsController {
  constructor(private readonly manageNgsiLds: ManageNgsiLdsUseCase) {}
}
