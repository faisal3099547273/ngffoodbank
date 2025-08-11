import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { Select2Module } from 'ng2-select2';

import { SettingsRoutingModule } from './settings-routing.module';
import { AllSettingsComponent } from './all-setting/all-setting.component';
import { GeneralSettingsComponent } from './general-setting/general-setting.component';


@NgModule({
  declarations: [AllSettingsComponent, GeneralSettingsComponent],
  imports: [
    CommonModule,
    SettingsRoutingModule,
	FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	Select2Module,
  ]
})
export class SettingsModule { }
