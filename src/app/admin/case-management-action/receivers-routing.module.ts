import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { CaseManagementAction } from './list-case-receiver.component';
const routes: Routes = [
	{ path: 'admin/case-management-action', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: CaseManagementAction },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReceiversRoutingModule { }
