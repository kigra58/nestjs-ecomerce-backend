import { Controller } from '@nestjs/common';
import { ENDPOINTS } from '../common/constants/endpoints';

@Controller(ENDPOINTS.USER.BASE)
export class UserController { }
