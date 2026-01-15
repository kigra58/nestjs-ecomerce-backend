import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToOne, JoinColumn } from 'typeorm';
import { Order } from '../../order/entities/order.entity';

@Entity()
export class Payment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => Order)
    @JoinColumn()
    order: Order;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @Column()
    status: string; // e.g., SUCCESS, FAILURE

    @Column()
    method: string; // e.g., CREDIT_CARD, PAYPAL

    @CreateDateColumn()
    createdAt: Date;
}
