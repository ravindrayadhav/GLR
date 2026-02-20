import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingConfigurationComponent } from './routing-configuration.component';

describe('RoutingConfigurationComponent', () => {
  let component: RoutingConfigurationComponent;
  let fixture: ComponentFixture<RoutingConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutingConfigurationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoutingConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
