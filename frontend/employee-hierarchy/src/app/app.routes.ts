import { Routes } from '@angular/router';
import { HomeComponent } from '../app/components/home/home';
import { OrgTreeComponent } from '../app/components/org-tree/org-tree';
import { PositionListComponent } from '../app/components/position-list/position-list';
import { PositionDetailsComponent } from '../app/components/position-detail/position-detail';
import { PositionFormComponent } from '../app/components/position-form/position-form';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'tree', component: OrgTreeComponent },
    { path: 'positions', component: PositionListComponent },
    { path: 'position/:id', component: PositionDetailsComponent },
    { path: 'add-position', component: PositionFormComponent },
    { path: 'edit-position/:id', component: PositionFormComponent },
    { path: '**', redirectTo: '' }
];