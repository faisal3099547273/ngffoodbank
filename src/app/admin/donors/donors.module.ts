import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { DonorsRoutingModule } from './donors-routing.module';
import { ListDonorComponent } from './list-donor/list-donor.component';
import { AddDonorComponent } from './add-donor/add-donor.component';
import { EditDonorComponent } from './edit-donor/edit-donor.component';


@NgModule({
  declarations: [ListDonorComponent, AddDonorComponent, EditDonorComponent],
  imports: [
    CommonModule,
    DonorsRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
  ]
})
export class DonorsModule { }
