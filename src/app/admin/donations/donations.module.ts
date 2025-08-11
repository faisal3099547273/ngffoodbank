import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';
import { DonationsRoutingModule } from './donations-routing.module';
import { ListDonationComponent } from './list-donation/list-donation.component';
import { AddDonationComponent } from './add-donation/add-donation.component';
import { EditDonationComponent } from './edit-donation/edit-donation.component';
import { ItemsModule } from '../shared/items/items.module';

@NgModule({
  declarations: [ListDonationComponent, AddDonationComponent, EditDonationComponent],
  imports: [
    CommonModule,
    DonationsRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
	ItemsModule
  ]
})
export class DonationsModule { }
