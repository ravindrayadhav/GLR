import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClearCacheMessageComponent } from './clear-cache-message.component';

describe('ClearCacheMessageComponent', () => {
  let component: ClearCacheMessageComponent;
  let fixture: ComponentFixture<ClearCacheMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClearCacheMessageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClearCacheMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
