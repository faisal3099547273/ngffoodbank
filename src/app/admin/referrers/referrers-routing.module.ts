import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListReferrerComponent } from './list-referrer/list-referrer.component';
import { AddReferrerComponent  } from './add-referrer/add-referrer.component';
import { EditReferrerComponent  } from './edit-referrer/edit-referrer.component';

const routes: Routes = [
	{ path: 'admin/referrers', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListReferrerComponent },
            { path: 'add', component: AddReferrerComponent },
			{ path: ':page', component: ListReferrerComponent },
            { path: 'edit/:id', component: EditReferrerComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReferrersRoutingModule { }
