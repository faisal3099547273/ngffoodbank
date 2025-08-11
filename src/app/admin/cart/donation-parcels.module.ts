import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { DonationParcelsRoutingModule } from './donation-parcels-routing.module';
import { CartAddItemComponent} from './add-item.component';
import { ItemsModule } from '../shared/items/items.module';

@NgModule({
  declarations: [CartAddItemComponent],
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
export class DonationParcelsModule { }
