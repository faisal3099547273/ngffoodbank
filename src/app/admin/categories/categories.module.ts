import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { CategoriesRoutingModule } from './categories-routing.module';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { ListCategoryComponent } from './list-category/list-category.component';
import { AddCategoryComponent } from './add-category/add-category.component';
import { EditCategoryComponent } from './edit-category/edit-category.component';


@NgModule({
  declarations: [ListCategoryComponent, AddCategoryComponent, EditCategoryComponent],
  imports: [
    CommonModule,
    CategoriesRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
  ]
})
export class CategoriesModule { }
