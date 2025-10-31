import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { PositionService } from '../../Services/position.service';
import { Position } from '../../models/position.model';

import { MatTreeModule, MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { FlatTreeControl } from '@angular/cdk/tree';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { extractBackendErrorMessage } from '../../utils/error.helper'; // Import the helper

interface FlatNode {
  expandable: boolean;
  name: string;
  level: number;
  id: number;
  parentId?: number | null;
  description?: string;
}

@Component({
  selector: 'app-position-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatListModule,
    MatTreeModule,
    MatSnackBarModule
  ],
  templateUrl: "./position-detail.html",
  styleUrls: ["./position-detail.css"],
})
export class PositionDetailsComponent implements OnInit {
  position?: Position;

  private _transformer = (node: Position, level: number) => {
    return {
      expandable: !!node.children && node.children.length > 0,
      name: node.name,
      level: level,
      id: node.id,
      parentId: node.parentId,
      description: node.description
    } as FlatNode;
  };

  childrenTreeControl = new FlatTreeControl<FlatNode>(
    node => node.level,
    node => node.expandable,
  );

  childrenTreeFlattener = new MatTreeFlattener(
    this._transformer,
    node => node.level,
    node => node.expandable,
    node => node.children || [],
  );

  childrenDataSource = new MatTreeFlatDataSource(this.childrenTreeControl, this.childrenTreeFlattener);


  constructor(
    private positionService: PositionService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;
    if (id) {
      this.loadPosition(id);
    }
  }

  loadPosition(id: number) {
    this.positionService.getPosition(id).subscribe({
      next: (pos) => {
        this.position = pos;
        if (this.position && this.position.children) {
          this.childrenDataSource.data = this.position.children;
          this.childrenTreeControl.expandAll();
        } else {
          this.childrenDataSource.data = [];
        }
      },
      error: (err) => {
        const errorMessage = extractBackendErrorMessage(err);
        console.error('Error loading position:', err);
        this.snackBar.open(`Failed to load position details: ${errorMessage}`, 'Close', { duration: 5000 });
        this.router.navigate(['/positions']); // Redirect if position cannot be loaded
      }
    });
  }

  hasChild = (_: number, node: FlatNode) => node.expandable;

}
