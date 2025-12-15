import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Controller('categories')
export class CategoriesController {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  @Get()
  findAll(): Promise<Category[]> {
    return this.categoriesRepository.find();
  }

  @Post()
  async create(@Body() categoryData: Partial<Category>): Promise<Category> {
    const category = this.categoriesRepository.create(categoryData);
    return await this.categoriesRepository.save(category);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Category | null> {
    return this.categoriesRepository.findOne({ where: { id } });
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateData: Partial<Category>,
  ): Promise<Category | null> {
    await this.categoriesRepository.update(id, updateData);
    return this.categoriesRepository.findOne({ where: { id } });
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    await this.categoriesRepository.delete(id);
  }
}
