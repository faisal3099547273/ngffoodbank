import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListLocationComponent } from './list-locations/list-locations.component';
import { AddLocationComponent } from './add-location/add-location.component';
import { EditLocationComponent } from './edit-location/edit-location.component';
import { ViewLocationComponent } from './view-location/view-location.component';

const routes: Routes = [
  {
    path: 'admin/locations',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', component: ListLocationComponent },
      { path: 'add', component: AddLocationComponent },
      { path: ':id', component: ViewLocationComponent },
      { path: 'edit/:id', component: EditLocationComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LocationsRoutingModule {}
