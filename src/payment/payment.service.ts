import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './entities/payment.entity';
import { Repository } from 'typeorm';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@Injectable()
export class PaymentService {
    constructor(
        @InjectRepository(Payment)
        private paymentRepository: Repository<Payment>,
    ) { }

    create(createPaymentDto: CreatePaymentDto) {
        const { orderId, ...paymentData } = createPaymentDto;
        const payment = this.paymentRepository.create({
            ...paymentData,
            order: { id: orderId } as any // Simplified for relation
        });
        return this.paymentRepository.save(payment);
    }

    findAll() {
        return this.paymentRepository.find({ relations: ['order'] });
    }

    async findOne(id: string) {
        const payment = await this.paymentRepository.findOne({ where: { id }, relations: ['order'] });
        if (!payment) throw new NotFoundException('Payment not found');
        return payment;
    }

    async update(id: string, updatePaymentDto: UpdatePaymentDto) {
        await this.paymentRepository.update(id, updatePaymentDto);
        return this.findOne(id);
    }

    async remove(id: string) {
        await this.paymentRepository.delete(id);
        return { message: 'Payment deleted' };
    }
}
