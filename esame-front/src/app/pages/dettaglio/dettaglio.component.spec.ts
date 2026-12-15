import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DettaglioComponent } from './dettaglio.component';

describe('DettaglioComponent', () => {
  let component: DettaglioComponent;
  let fixture: ComponentFixture<DettaglioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DettaglioComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DettaglioComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
