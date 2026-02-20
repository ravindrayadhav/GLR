import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HlrConfigurationComponent } from './hlr-configuration.component';

describe('HlrConfigurationComponent', () => {
  let component: HlrConfigurationComponent;
  let fixture: ComponentFixture<HlrConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HlrConfigurationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HlrConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
