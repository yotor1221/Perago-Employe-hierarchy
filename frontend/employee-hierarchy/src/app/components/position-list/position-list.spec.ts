import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PositionListComponent } from './position-list';
import { PositionService } from '../../Services/position.service';
import { of } from 'rxjs';

describe('PositionListComponent', () => {
  let component: PositionListComponent;
  let fixture: ComponentFixture<PositionListComponent>;
  let mockService: jasmine.SpyObj<PositionService>;

  beforeEach(async () => {
    mockService = jasmine.createSpyObj(['getAllPositions']);
    await TestBed.configureTestingModule({
      imports: [PositionListComponent],
      providers: [{ provide: PositionService, useValue: mockService }]
    }).compileComponents();
    fixture = TestBed.createComponent(PositionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load positions', () => {
    mockService.getAllPositions.and.returnValue(of([{ id: 1, name: 'CEO', description: '' }]));
    component.ngOnInit();
    expect(component.dataSource.data.length).toBe(1);
  });
});