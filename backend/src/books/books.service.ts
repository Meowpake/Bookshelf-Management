import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,
  ) {}

  findAll(): Promise<Book[]> {
    return this.booksRepository.find(); // REMOVED relations
  }

  create(bookData: Partial<Book>): Promise<Book> {
    const book = this.booksRepository.create(bookData);
    return this.booksRepository.save(book);
  }

  findOne(id: string): Promise<Book | null> {
    return this.booksRepository.findOne({
      where: { id }, // REMOVED relations
    });
  }

  async update(id: string, updateData: Partial<Book>): Promise<Book | null> {
    await this.booksRepository.update(id, updateData);
    return this.booksRepository.findOne({
      where: { id }, // REMOVED relations
    });
  }

  async remove(id: string): Promise<void> {
    await this.booksRepository.delete(id);
  }
}
