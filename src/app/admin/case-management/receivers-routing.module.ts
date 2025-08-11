import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { CaseManagement } from './list-case-receiver.component';
// import { AddReceiverComponent  } from './add-receiver/add-receiver.component';
// import { EditReceiverComponent  } from './edit-receiver/edit-receiver.component';
//
const routes: Routes = [
	{ path: 'admin/case-management', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: CaseManagement },
            // { path: 'add', component: AddReceiverComponent },
            // { path: 'add/:id', component: AddReceiverComponent },
            // { path: ':page', component: ReceiverCheckin },
            // { path: ':stepup/:id/:date', component: ReceiverCheckin },
            // { path: 'edit/:id', component: EditReceiverComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReceiversRoutingModule { }
