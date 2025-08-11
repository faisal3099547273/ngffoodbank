import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListParcelComponent } from './list-parcel/list-parcel.component';
import { AddParcelComponent  } from './add-parcel/add-parcel.component';
import { EditParcelComponent  } from './edit-parcel/edit-parcel.component';

const routes: Routes = [
	{ path: 'admin/parcels', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListParcelComponent },
            { path: '', component: ListParcelComponent },
            { path: 'add', component: AddParcelComponent },
            { path: 'edit/:id', component: EditParcelComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ParcelsRoutingModule { }
