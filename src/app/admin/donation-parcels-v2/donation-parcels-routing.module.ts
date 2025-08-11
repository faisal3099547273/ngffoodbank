import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListDonationParcelComponent } from './list-donation-parcel/list-donation-parcel.component';
import { AddDonationParcelComponent  } from './add-donation-parcel/add-donation-parcel.component';
import { EditDonationParcelComponent  } from './edit-donation-parcel/edit-donation-parcel.component';

const routes: Routes = [
	{ path: 'admin/donation-parcels-v2', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: 'add', component: AddDonationParcelComponent },
            { path: 'add/:id', component: AddDonationParcelComponent },
            { path: 'edit/:id', component: EditDonationParcelComponent },
            { path: ':id', component: ListDonationParcelComponent },
            { path: '', component: ListDonationParcelComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DonationParcelsRoutingModule { }
