import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
    @ApiProperty({ example: 'Smartphone', description: 'Product name' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'A great phone', description: 'Product description' })
    @IsString()
    @IsOptional()
    description: string;

    @ApiProperty({ example: 499.99, description: 'Price', minimum: 0 })
    @IsNumber()
    @Min(0)
    price: number;

    @ApiProperty({ example: 100, description: 'Stock quantity', minimum: 0 })
    @IsInt()
    @Min(0)
    stock: number;
}
