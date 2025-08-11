import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { ListDonorComponent } from './list-donor/list-donor.component';
import { AddDonorComponent  } from './add-donor/add-donor.component';
import { EditDonorComponent  } from './edit-donor/edit-donor.component';
import { AuthGuard } from '../../authentication/auth.guard';

const routes: Routes = [
	{ path: 'admin/donors', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListDonorComponent },
            { path: 'add', component: AddDonorComponent },
            { path: ':page', component: ListDonorComponent },
            { path: 'edit/:id', component: EditDonorComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DonorsRoutingModule { }
