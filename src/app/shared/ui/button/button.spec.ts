import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button qb-button type="button">Enregistrer</button>
    <button qb-button variant="confirm" type="button">Valider</button>
  `,
})
class Host {}

describe('Button', () => {
  it('keeps the native button and applies the variant', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [primary, confirm] = (fixture.nativeElement as HTMLElement).querySelectorAll('button');

    expect(primary.className).toContain('qb-button--primary');
    expect(primary.textContent).toBe('Enregistrer');
    expect(confirm.className).toContain('qb-button--confirm');
  });
});
