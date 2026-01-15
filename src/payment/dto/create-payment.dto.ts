import { IsDecimal, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
    @ApiProperty({ description: 'Order ID' })
    @IsUUID()
    @IsNotEmpty()
    orderId: string;

    @ApiProperty({ example: 100.50, description: 'Amount' })
    @IsNotEmpty()
    amount: number;

    @ApiProperty({ example: 'CREDIT_CARD', description: 'Payment method' })
    @IsString()
    @IsNotEmpty()
    method: string;

    @ApiProperty({ example: 'SUCCESS', description: 'Payment status' })
    @IsString()
    @IsNotEmpty()
    status: string;
}
