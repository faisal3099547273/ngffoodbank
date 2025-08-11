import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { CompaniesRoutingModule } from './companies-routing.module';
import { ListCompanyComponent } from './list-company/list-company.component';
import { AddCompanyComponent } from './add-company/add-company.component';
import { EditCompanyComponent } from './edit-company/edit-company.component';


@NgModule({
  declarations: [ListCompanyComponent, AddCompanyComponent, EditCompanyComponent],
  imports: [
    CommonModule,
    CompaniesRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
  ]
})
export class CompaniesModule { }
