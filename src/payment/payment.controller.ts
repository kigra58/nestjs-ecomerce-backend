import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { ENDPOINTS } from '../common/constants/endpoints';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@Controller(ENDPOINTS.PAYMENT.BASE)
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentController {
    constructor(private readonly paymentService: PaymentService) { }

    @Post()
    @Roles(Role.CUSTOMER) // Or ADMIN
    create(@Body() createPaymentDto: CreatePaymentDto) {
        return this.paymentService.create(createPaymentDto);
    }

    @Get()
    @Roles(Role.ADMIN)
    findAll() {
        return this.paymentService.findAll();
    }

    @Get(ENDPOINTS.PAYMENT.ID)
    @Roles(Role.ADMIN, Role.CUSTOMER)
    findOne(@Param('id') id: string) {
        return this.paymentService.findOne(id);
    }

    @Patch(ENDPOINTS.PAYMENT.ID)
    @Roles(Role.ADMIN)
    update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
        return this.paymentService.update(id, updatePaymentDto);
    }

    @Delete(ENDPOINTS.PAYMENT.ID)
    @Roles(Role.ADMIN)
    remove(@Param('id') id: string) {
        return this.paymentService.remove(id);
    }
}
