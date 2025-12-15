import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  findAll(): Promise<Category[]> {
    return this.categoriesRepository.find();
  }

  create(categoryData: Partial<Category>): Promise<Category> {
    const category = this.categoriesRepository.create(categoryData);
    return this.categoriesRepository.save(category);
  }

  findOne(id: string): Promise<Category | null> {
    return this.categoriesRepository.findOne({
      where: { id },
    });
  }

  async update(
    id: string,
    updateData: Partial<Category>,
  ): Promise<Category | null> {
    await this.categoriesRepository.update(id, updateData);
    return this.categoriesRepository.findOne({
      where: { id },
    });
  }

  async remove(id: string): Promise<void> {
    await this.categoriesRepository.delete(id);
  }
}
