import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatisticheComponent } from './statistiche.component';

describe('StatisticheComponent', () => {
  let component: StatisticheComponent;
  let fixture: ComponentFixture<StatisticheComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatisticheComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StatisticheComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
