import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { ItemsRoutingModule } from './items-routing.module';
import { ListItemComponent } from './list-item/list-item.component';
import { AddItemComponent } from './add-item/add-item.component';
import { EditItemComponent } from './edit-item/edit-item.component';
import { Select2Module } from 'ng2-select2';

@NgModule({
  declarations: [ListItemComponent, AddItemComponent, EditItemComponent],
  imports: [
    CommonModule,
    ItemsRoutingModule,
	Select2Module,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
  ]
})
export class ItemsModule { }
