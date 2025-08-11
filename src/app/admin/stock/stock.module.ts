import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';
import { StockRoutingModule } from './stock-routing.module';
import { ListStockComponent } from './list-stock/list-stock.component';
import { AddStockComponent } from './add-stock/add-stock.component';
import { EditStockComponent } from './edit-stock/edit-stock.component';
import { ItemsModule } from '../shared/items/items.module';

@NgModule({
  declarations: [ListStockComponent, AddStockComponent, EditStockComponent],
  imports: [
    CommonModule,
    StockRoutingModule,
    FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
	ItemsModule
  ]
})
export class StockModule { }
