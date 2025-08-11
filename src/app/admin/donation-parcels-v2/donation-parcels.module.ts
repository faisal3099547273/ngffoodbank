import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { DonationParcelsRoutingModule } from './donation-parcels-routing.module';
import { ListDonationParcelComponent } from './list-donation-parcel/list-donation-parcel.component';
import { AddDonationParcelComponent } from './add-donation-parcel/add-donation-parcel.component';
import { EditDonationParcelComponent } from './edit-donation-parcel/edit-donation-parcel.component';
import { ItemsModule } from '../shared/items/items.module';

@NgModule({
  declarations: [ListDonationParcelComponent, AddDonationParcelComponent, EditDonationParcelComponent],
  imports: [
    CommonModule,
    DonationParcelsRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
	ItemsModule
  ]
})
export class DonationParcelsModuleV2 { }
