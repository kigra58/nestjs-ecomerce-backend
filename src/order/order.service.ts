import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { Repository } from 'typeorm';
import { Product } from '../product/entities/product.entity';
import { OrderItem } from './entities/order-item.entity';
import { User } from '../user/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrderService {
    constructor(
        @InjectRepository(Order)
        private orderRepository: Repository<Order>,
        @InjectRepository(OrderItem)
        private orderItemRepository: Repository<OrderItem>,
        @InjectRepository(Product)
        private productRepository: Repository<Product>,
    ) { }

    async create(user: User, createOrderDto: CreateOrderDto) {
        // createOrderDto: { items: [{ productId: string, quantity: number }] }
        let totalAmount = 0;
        const orderItems: OrderItem[] = [];

        const order = this.orderRepository.create({
            user,
            status: OrderStatus.PENDING,
            totalAmount: 0 // Will update later
        });
        const savedOrder = await this.orderRepository.save(order);

        for (const itemDto of createOrderDto.items) {
            const product = await this.productRepository.findOne({ where: { id: itemDto.productId } });
            if (!product) throw new NotFoundException(`Product ${itemDto.productId} not found`);
            if (product.stock < itemDto.quantity) throw new Error(`Insufficient stock for product ${product.name}`);

            const orderItem = this.orderItemRepository.create({
                order: savedOrder,
                product,
                quantity: itemDto.quantity,
                price: product.price * itemDto.quantity
            });
            await this.orderItemRepository.save(orderItem);

            product.stock -= itemDto.quantity;
            await this.productRepository.save(product);

            totalAmount += Number(product.price) * itemDto.quantity;
            orderItems.push(orderItem);
        }

        savedOrder.totalAmount = totalAmount;
        return this.orderRepository.save(savedOrder);
    }

    findAll() {
        return this.orderRepository.find({ relations: ['user', 'items', 'items.product'] });
    }

    async findOne(id: string) {
        const order = await this.orderRepository.findOne({ where: { id }, relations: ['user', 'items', 'items.product'] });
        if (!order) throw new NotFoundException('Order not found');
        return order;
    }

    async updateStatus(id: string, status: OrderStatus) {
        await this.orderRepository.update(id, { status });
        return this.findOne(id);
    }
}
