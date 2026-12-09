import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { ProductsModule } from './modules/products/products.module';
import { OrdersModule } from './modules/orders/orders.module';
import { BooksModule } from './modules/books/books.module';
import { MembersModule } from './modules/members/members.module';
import { LoansModule } from './modules/loans/loans.module';

@Module({
  imports: [UsersModule, ProductsModule, OrdersModule, BooksModule, MembersModule, LoansModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
