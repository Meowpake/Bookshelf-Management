import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHello() {
    return {
      message: 'Bookshelf API is running',
      version: '1.0.0',
      endpoints: {
        books: '/api/books',
        authors: '/api/authors',
        categories: '/api/categories',
        swagger: '/api',
      },
      status: 'operational',
    };
  }
}
