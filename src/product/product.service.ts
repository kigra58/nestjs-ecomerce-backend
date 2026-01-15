import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
    constructor(
        @InjectRepository(Product)
        private productRepository: Repository<Product>,
    ) { }

    create(createProductDto: CreateProductDto) {
        const product = this.productRepository.create(createProductDto);
        return this.productRepository.save(product);
    }

    findAll() {
        return this.productRepository.find();
    }

    async findOne(id: string) {
        const product = await this.productRepository.findOne({ where: { id } });
        if (!product) throw new NotFoundException('Product not found');
        return product;
    }

    async update(id: string, updateProductDto: UpdateProductDto) {
        await this.productRepository.update(id, updateProductDto);
        return this.findOne(id);
    }

    async remove(id: string) {
        await this.productRepository.delete(id);
        return { message: 'Product deleted' };
    }
}
