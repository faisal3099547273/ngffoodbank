import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListDonationComponent } from './list-donation/list-donation.component';
import { AddDonationComponent  } from './add-donation/add-donation.component';
import { EditDonationComponent  } from './edit-donation/edit-donation.component';

const routes: Routes = [
	{ path: 'admin/donations', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListDonationComponent },
            { path: ':id', component: ListDonationComponent },
            { path: 'add/:id', component: AddDonationComponent },
            { path: ':page', component: ListDonationComponent },
            { path: 'edit/:id', component: EditDonationComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DonationsRoutingModule { }
