import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { CartAddItemComponent} from './add-item.component';

const routes: Routes = [
	{ path: 'admin/cart', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
          { path: 'add-item/:id/:checkin_id', component: CartAddItemComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DonationParcelsRoutingModule { }
