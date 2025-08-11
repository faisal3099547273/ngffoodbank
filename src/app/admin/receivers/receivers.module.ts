import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { ReceiversRoutingModule } from './receivers-routing.module';
import { ListReceiverComponent } from './list-receiver/list-receiver.component';
import { AddReceiverComponent } from './add-receiver/add-receiver.component';
import { EditReceiverComponent } from './edit-receiver/edit-receiver.component';


@NgModule({
  declarations: [ListReceiverComponent, AddReceiverComponent, EditReceiverComponent],
  imports: [
    CommonModule,
    ReceiversRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
  ]
})
export class ReceiversModule { }
