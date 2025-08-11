import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ListStaffComponent } from './list-staff/list-staff.component';
import { AddStaffComponent  } from './add-staff/add-staff.component';
import { EditStaffComponent  } from './edit-staff/edit-staff.component';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';

const routes: Routes = [{
	path: 'admin/staff', component:LayoutComponent, canActivate:[AuthGuard], 
	children: [
			{ path: '', component: ListStaffComponent },
			{ path: 'add', component: AddStaffComponent },
			{ path: ':page', component: ListStaffComponent },
			{ path: 'edit/:id', component: EditStaffComponent },
	 ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StaffRoutingModule { }
