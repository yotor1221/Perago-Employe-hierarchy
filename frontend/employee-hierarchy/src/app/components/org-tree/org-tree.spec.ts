import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrgTreeComponent } from './org-tree';
import { PositionService } from '../../Services/position.service';
import { of } from 'rxjs';

describe('OrgTreeComponent', () => {
  let component: OrgTreeComponent;
  let fixture: ComponentFixture<OrgTreeComponent>;
  let mockService: jasmine.SpyObj<PositionService>;

  beforeEach(async () => {
    mockService = jasmine.createSpyObj(['getOrgTree']);
    await TestBed.configureTestingModule({
      imports: [OrgTreeComponent],
      providers: [{ provide: PositionService, useValue: mockService }]
    }).compileComponents();
    fixture = TestBed.createComponent(OrgTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tree on init', () => {
    mockService.getOrgTree.and.returnValue(of([{ id: 1, name: 'CEO', description: '', children: [] }]));
    component.ngOnInit();
    expect(mockService.getOrgTree).toHaveBeenCalled();
  });
});