import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { MatIcon } from "@angular/material/icon";

interface FlatNode {
  expandable: boolean;
  name: string;
  level: number;
  id: number;
  parentId?: string;
}

@Component({
  selector: 'app-org-node',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIcon],
  templateUrl: "./org-node.html",
  styleUrl: "./org-node.css"
})
export class OrgNodeComponent {
  @Input() node!: FlatNode;

  constructor(private router: Router) { }

  onViewChildren() {
    this.router.navigate(['/positions', this.node.id]);
  }

  onDelete() {
    console.log('Delete node:', this.node.id);
  }
}