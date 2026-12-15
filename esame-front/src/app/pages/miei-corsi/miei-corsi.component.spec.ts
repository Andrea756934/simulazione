import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MieiCorsiComponent } from './miei-corsi.component';

describe('MieiCorsiComponent', () => {
  let component: MieiCorsiComponent;
  let fixture: ComponentFixture<MieiCorsiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MieiCorsiComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MieiCorsiComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
