import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MatTreeModule, MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { FlatTreeControl } from '@angular/cdk/tree';
import { CommonModule } from '@angular/common';
import { RouterLink, NavigationEnd, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PositionService } from '../../Services/position.service';
import { Position } from '../../models/position.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { extractBackendErrorMessage } from '../../utils/error.helper';
import { Subscription } from 'rxjs';

interface FlatNode {
    expandable: boolean;
    name: string;
    level: number;
    id: number;
    parentId?: number | null;
    expanded?: boolean;
    description?: string;
}

@Component({
    selector: 'app-org-tree',
    standalone: true,
    imports: [CommonModule, MatTreeModule, RouterLink, MatButtonModule, MatIconModule, MatSnackBarModule],
    templateUrl: "./org-tree.html",
    styleUrl: "./org-tree.css"
})
export class OrgTreeComponent implements OnInit {
    @Output() delete = new EventEmitter<number>();

    private expandedNodeIds: Set<number> = new Set<number>();
    private routerSubscription: Subscription = new Subscription(); // For cleanup

    private _transformer = (node: Position, level: number): FlatNode => {
        const isExpandedPreviously = this.expandedNodeIds.has(node.id); // For state persistence

        return {
            id: node.id,
            name: node.name,
            level: level,
            parentId: node.parentId,
            description: node.description,
            expandable: !!node.children && node.children.length > 0,
            expanded: isExpandedPreviously // This is used in loadTree to re-expand previously expanded nodes
        };
    };


    treeControl = new FlatTreeControl<FlatNode>(
        node => node.level,
        node => node.expandable
    );

    treeFlattener = new MatTreeFlattener(
        this._transformer,
        node => node.level,
        node => node.expandable,
        node => node.children || []
    );

    dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

    constructor(
        private positionService: PositionService,
        private snackBar: MatSnackBar,
        private router: Router
    ) { }

    ngOnInit() {
        this.loadTree();

        this.routerSubscription.add(
            this.treeControl.expansionModel.changed.subscribe(change => {
                if (change.added) {
                    change.added.forEach(node => this.expandedNodeIds.add(node.id));
                }
                if (change.removed) {
                    change.removed.forEach(node => this.expandedNodeIds.delete(node.id));
                }
            })
        );
        // Subscribe to router events to react to navigation changes for tree reload
        // this.routerSubscription.add(
        //     this.router.events.pipe(
        //         filter(event => event instanceof NavigationEnd && event.urlAfterRedirects.startsWith('/tree'))
        //     ).subscribe(() => {
        //         this.loadTree(); // Reload tree if navigated to tree view
        //     })
        // );
    }


    loadTree() {
        const currentlyExpandedIds = new Set<number>();
        this.treeControl.expansionModel.selected.forEach(node => currentlyExpandedIds.add(node.id));
        this.expandedNodeIds = currentlyExpandedIds;

        this.positionService.getOrgTree().subscribe({
            next: (rootsData) => {
                this.dataSource.data = rootsData; // Assign the received hierarchical data

                // This section will now expand all nodes, making everything visible
                this.treeControl.dataNodes.forEach(node => {
                    if (node.expandable) { // Only attempt to expand nodes that can be expanded
                        this.treeControl.expand(node);
                    }
                });

                // Also re-expand nodes that were previously expanded (from expandedNodeIds)
                // This part should be applied AFTER the initial "expand all" if you want both.
                // Or you can choose to only restore previous state, not expand all.
                this.expandedNodeIds.forEach(id => {
                    const node = this.treeControl.dataNodes.find(n => n.id === id);
                    if (node) {
                        this.treeControl.expand(node);
                    }
                });
            },
            error: (err) => {
                const errorMessage = extractBackendErrorMessage(err);
                console.error('Error loading tree:', errorMessage, err);
                this.snackBar.open(`Failed to load organization tree: ${errorMessage}`, 'Close', { duration: 5000 });
            }
        });
    }

    hasChild = (_: number, node: FlatNode) => node.expandable;

    onDelete(id: number) {
        if (confirm('Are you sure you want to delete this position? This may affect hierarchy.')) {
            this.positionService.deletePosition(id).subscribe({
                next: () => {
                    this.snackBar.open('Position deleted successfully!', 'Close', { duration: 3000 });
                    this.expandedNodeIds.delete(id);
                    this.loadTree();
                },
                error: (err) => {
                    const errorMessage = extractBackendErrorMessage(err);
                    console.error('Error deleting position:', errorMessage, err);
                    this.snackBar.open(`Failed to delete position: ${errorMessage}`, 'Close', { duration: 5000 });
                }
            });
        }
    }
}
