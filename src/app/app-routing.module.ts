import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './authentication/login/login.component';
import { LayoutComponent } from './admin/layout/layout.component';
import { AdminComponent } from './admin/admin/admin.component';
import { DashboardComponent } from './admin/dashboard/dashboard.component';
import { RoleCapabilitiesComponent } from './admin/role-capabilities/role-capabilities.component';
import { NoRecordsComponent } from './admin/no-record-found/no-record-found.component';
import { DeliveryScheduleComponent } from './admin/delivery-schedule/delivery-schedule.component';
import { NotificationsComponent } from './admin/notifications/notifications.component';
import { AuthGuard } from './authentication/auth.guard';
import { ReceiverCheckin } from './admin/receiver-check-in/list-receiver/list-receiver.component';
import { WardListComponent } from './admin/wards/ward-list/ward-list.component';
import { CaseManagement } from './admin/case-management/list-case-receiver.component';
import { CaseManagementAction } from './admin/case-management-action/list-case-receiver.component';
import { CartAddItemComponent} from './admin/cart/add-item.component';

const routes: Routes = [
	{path: '', component: LoginComponent},
	{ path: 'admin', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: AdminComponent },
            { path: 'dashboard', component: DashboardComponent },
            { path: 'role-capabilities', component: RoleCapabilitiesComponent },
            { path: 'role-capabilities/:id', component: RoleCapabilitiesComponent },
            { path: 'delivery-schedule', component: DeliveryScheduleComponent },
            { path: 'notifications', component: NotificationsComponent },
            { path: 'no-record-found', component: NoRecordsComponent },
            { path: 'receiver-check-in/:page', component: ReceiverCheckin },
            { path: 'case-management', component: CaseManagement },
            { path: 'ward', component: WardListComponent },
            { path: 'case-management-action/:id', component: CaseManagementAction },
            { path: 'add-item/:id/:checkin_id', component: CartAddItemComponent },
            //{ path: '**', component: NoRecordsComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
