
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Graph } from './pages/graph/graph';
import { NewProject } from './pages/new-project/new-project';
import { ProjectDetails } from './pages/project-details/project-details';

const routes: Routes = [
  {
    path: 'new-project',
    component: NewProject
  },

   {
    path: 'project-details/:id',
    component: ProjectDetails
  },
  {
    path: '',
    component: Graph,
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GraphRoutingModule {}
