import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ListReceiverComponent } from './receiver/list-receiver/list-receiver.component';
import { AddReceiverComponent } from './receiver/add-receiver/add-receiver.component';
import { EditReceiverComponent } from './receiver/edit-receiver/edit-receiver.component';
import { ChangePasswordUserComponent  } from '../admin/users/change-password-user/change-password-user.component';
import { AuthGuard } from '../authentication/auth.guard';

const routes: Routes = [
    { path: 'referrer', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: DashboardComponent },
            { path: 'profile/change-password', component: ChangePasswordUserComponent },
            { path: 'dashboard', component: DashboardComponent },
            { path: 'receiver', component: ListReceiverComponent },
            { path: 'receiver/add', component: AddReceiverComponent },
            { path: 'receiver/edit/:id', component: EditReceiverComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReferrerRoutingModule { }
