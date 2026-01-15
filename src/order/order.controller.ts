import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { ENDPOINTS } from '../common/constants/endpoints';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller(ENDPOINTS.ORDER.BASE)
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrderController {
    constructor(private readonly orderService: OrderService) { }

    @Post()
    @Roles(Role.CUSTOMER) // Only customers place orders usually, or both
    create(@CurrentUser() user: User, @Body() createOrderDto: CreateOrderDto) {
        return this.orderService.create(user, createOrderDto);
    }

    @Get()
    @Roles(Role.ADMIN)
    findAll() {
        return this.orderService.findAll();
    }

    @Get(ENDPOINTS.ORDER.ID)
    findOne(@Param('id') id: string) {
        // TODO: Check if user owns order or is admin
        return this.orderService.findOne(id);
    }

    @Patch(ENDPOINTS.ORDER.STATUS)
    @Roles(Role.ADMIN)
    updateStatus(@Param('id') id: string, @Body() updateOrderStatusDto: UpdateOrderStatusDto) {
        return this.orderService.updateStatus(id, updateOrderStatusDto.status);
    }
}
