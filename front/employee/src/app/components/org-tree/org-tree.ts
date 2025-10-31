import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PositionService } from '../../../service/position';
import { Position } from '../../../model/position';
import { OrgNodeComponent } from '../orgnode/org-node';

@Component({
  selector: 'app-org-tree',
  standalone: true,
  imports: [CommonModule, OrgNodeComponent],
  templateUrl: './org-tree.html',
  styleUrls: ['./org-tree.css']
})
export class OrgTreeComponent implements OnInit {
  @Output() positionSelected = new EventEmitter<Position>();

  rootPositions: Position[] = [];
  loading: boolean = false;

  constructor(private positionService: PositionService) { }

  ngOnInit(): void {
    this.loadOrganizationTree();
  }

  loadOrganizationTree(): void {
    this.loading = true;
    this.positionService.getOrganizationTree().subscribe({
      next: (positions) => {
        this.rootPositions = positions;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading organization tree:', error);
        this.loading = false;
      }
    });
  }

  onPositionSelect(position: Position): void {
    this.positionSelected.emit(position);
  }

  refreshTree(): void {
    this.loadOrganizationTree();
  }
}