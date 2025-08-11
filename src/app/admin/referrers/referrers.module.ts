import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { ReferrersRoutingModule } from './referrers-routing.module';
import { ListReferrerComponent } from './list-referrer/list-referrer.component';
import { AddReferrerComponent } from './add-referrer/add-referrer.component';
import { EditReferrerComponent } from './edit-referrer/edit-referrer.component';


@NgModule({
  declarations: [ListReferrerComponent, AddReferrerComponent, EditReferrerComponent],
  imports: [
    CommonModule,
    ReferrersRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
  ]
})
export class ReferrersModule { }
