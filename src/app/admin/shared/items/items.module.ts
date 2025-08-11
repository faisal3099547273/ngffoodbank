import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Select2Module } from 'ng2-select2';
import { AddItemComponent } from './add-item/add-item.component';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

@NgModule({
  declarations: [AddItemComponent],
  imports: [
    CommonModule,
    Select2Module,
	BsDatepickerModule.forRoot(),
	FormsModule,
	ReactiveFormsModule,
  ],
  exports: [
    AddItemComponent
  ]
})
export class ItemsModule { }
