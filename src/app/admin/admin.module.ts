import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminComponent } from './admin/admin.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AdminFooterComponent } from './admin-footer/admin-footer.component';
import { AdminNavigationComponent } from './admin-navigation/admin-navigation.component';
import { AdminHeaderComponent } from './admin-header/admin-header.component';
import { LayoutComponent } from './layout/layout.component';
import { RoleCapabilitiesComponent } from './role-capabilities/role-capabilities.component';
import { NoRecordsComponent } from './no-record-found/no-record-found.component';
import { DeliveryScheduleComponent } from './delivery-schedule/delivery-schedule.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ReceiverCheckin } from './receiver-check-in/list-receiver/list-receiver.component';
import { CaseManagement } from './case-management/list-case-receiver.component';
import { CaseManagementAction } from './case-management-action/list-case-receiver.component';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { Select2Module } from 'ng2-select2';
import { CartAddItemComponent} from './cart/add-item.component';


@NgModule({
  declarations: [DashboardComponent, AdminFooterComponent, AdminNavigationComponent, AdminComponent, AdminHeaderComponent, LayoutComponent, RoleCapabilitiesComponent, NoRecordsComponent, NotificationsComponent, DeliveryScheduleComponent,ReceiverCheckin,CaseManagement,CaseManagementAction,CartAddItemComponent],
  imports: [
    CommonModule,
    HttpClientModule,
    AdminRoutingModule,
    FormsModule,
	ReactiveFormsModule,
	BsDatepickerModule.forRoot(),
	PaginationModule.forRoot(),
	Select2Module,
	
  ]
})
export class AdminModule { }
