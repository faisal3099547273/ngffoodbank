import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { LocationsRoutingModule } from './locations-routing.module';
import { ListLocationComponent } from './list-locations/list-locations.component';
import { AddLocationComponent } from './add-location/add-location.component';
import { EditLocationComponent } from './edit-location/edit-location.component';
import { ViewLocationComponent } from './view-location/view-location.component';

@NgModule({
  declarations: [
    ListLocationComponent,
    AddLocationComponent,
    EditLocationComponent,
    ViewLocationComponent,
  ],
  imports: [
    CommonModule,
    LocationsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    BsDatepickerModule.forRoot(),
    PaginationModule.forRoot(),
  ],
})
export class LocationsModule {}
