import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WardListComponent } from './ward-list/ward-list.component';
import { WardsRoutingModule } from './wards-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';
@NgModule({
  declarations: [WardListComponent],
  imports: [
    CommonModule,
    WardsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    BsDatepickerModule,
    PaginationModule,
    Select2Module,
  ]
})
export class WardsModule { }
