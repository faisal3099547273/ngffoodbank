import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListUserComponent } from './list-user/list-user.component';
import { AddUserComponent  } from './add-user/add-user.component';
import { EditUserComponent  } from './edit-user/edit-user.component';
import { ChangePasswordUserComponent  } from './change-password-user/change-password-user.component';

const routes: Routes = [
	{ path: 'admin/users', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListUserComponent },
            { path: 'add', component: AddUserComponent },
            { path: ':page', component: ListUserComponent },
            { path: 'edit/:id', component: EditUserComponent },
            { path: 'profile/change-password', component: ChangePasswordUserComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsersRoutingModule { }
