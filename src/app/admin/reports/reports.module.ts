import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';

import { ReportsRoutingModule } from './reports-routing.module';
import { DonorComponent } from './donor/donor.component';
import { ItemComponent } from './item/item.component';
import { ReceiverComponent } from './receiver/receiver.component';
import { ReferrerComponent } from './referrer/referrer.component';
import { UserComponent } from './user/user.component';
import { DonationComponent } from './donation/donation.component';
import { DonatedParcelComponent } from './donated-parcel/donated-parcel.component';
import { AllReportsComponent } from './all-reports/all-reports.component';


@NgModule({
  declarations: [DonorComponent, ItemComponent, ReceiverComponent, ReferrerComponent, UserComponent, DonationComponent, DonatedParcelComponent, AllReportsComponent],
  imports: [
    CommonModule,
    ReportsRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
  ]
})
export class ReportsModule { }
