import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '../../authentication/auth.guard';
import { LayoutComponent } from '../layout/layout.component';
import { DonorComponent } from './donor/donor.component';
import { ItemComponent } from './item/item.component';
import { ReceiverComponent } from './receiver/receiver.component';
import { ReferrerComponent } from './referrer/referrer.component';
import { UserComponent } from './user/user.component';
import { DonationComponent } from './donation/donation.component';
import { DonatedParcelComponent } from './donated-parcel/donated-parcel.component';
import { AllReportsComponent } from './all-reports/all-reports.component';

const routes: Routes = [
    { 
        path: 'admin/reports', component:LayoutComponent, canActivate:[AuthGuard],
        children: [
            { path: '', component: AllReportsComponent },
            { path: 'donor', component: DonorComponent },
            { path: 'item', component: ItemComponent },
            { path: 'receiver', component: ReceiverComponent },
            { path: 'referrer', component: ReferrerComponent },
            { path: 'user', component: UserComponent },
            { path: 'donation', component: DonationComponent },
            { path: 'donated-parcel', component: DonatedParcelComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }
