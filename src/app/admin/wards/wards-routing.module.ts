import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { WardListComponent } from './ward-list/ward-list.component';


// const routes: Routes = [];
const routes: Routes = [
	{ path: 'admin/wards', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: WardListComponent },
            // { path: 'add', component: AddReceiverComponent },
            // { path: 'add/:id', component: AddReceiverComponent },
            // { path: ':page', component: ListReceiverComponent },
            // { path: 'edit/:id', component: EditReceiverComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WardsRoutingModule { }
