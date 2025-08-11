import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListItemComponent } from './list-item/list-item.component';
import { AddItemComponent  } from './add-item/add-item.component';
import { EditItemComponent  } from './edit-item/edit-item.component';

const routes: Routes = [
	{ path: 'admin/items', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListItemComponent },
            { path: 'add', component: AddItemComponent },
            { path: ':page', component: ListItemComponent },
            { path: 'edit/:id', component: EditItemComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ItemsRoutingModule { }
