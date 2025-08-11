import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { ParcelsRoutingModule } from './parcels-routing.module';
import { ListParcelComponent } from './list-parcel/list-parcel.component';
import { AddParcelComponent } from './add-parcel/add-parcel.component';
import { EditParcelComponent } from './edit-parcel/edit-parcel.component';
import { ItemsModule } from '../shared/items/items.module';

@NgModule({
  declarations: [ListParcelComponent, AddParcelComponent, EditParcelComponent],
  imports: [
    CommonModule,
    ParcelsRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
	ItemsModule
  ]
})
export class ParcelsModule { }
