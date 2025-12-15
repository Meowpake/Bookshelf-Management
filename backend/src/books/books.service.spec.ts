import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private booksRepository: Repository<Book>,
  ) {}

  findAll(): Promise<Book[]> {
    return this.booksRepository.find({
      relations: ['author', 'category'],
    });
  }

  create(bookData: Partial<Book>): Promise<Book> {
    const book = this.booksRepository.create(bookData);
    return this.booksRepository.save(book);
  }

  findOne(id: string): Promise<Book | null> {
    return this.booksRepository.findOne({
      where: { id },
      relations: ['author', 'category'],
    });
  }

  async update(id: string, updateData: Partial<Book>): Promise<Book | null> {
    await this.booksRepository.update(id, updateData);
    return this.booksRepository.findOne({
      where: { id },
      relations: ['author', 'category'],
    });
  }

  async remove(id: string): Promise<void> {
    await this.booksRepository.delete(id);
  }
}
