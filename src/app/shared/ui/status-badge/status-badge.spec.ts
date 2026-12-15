import { TestBed } from '@angular/core/testing';
import { HealthStatus, StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  it.each<[HealthStatus, string]>([
    ['saine', 'Saine'],
    ['a-surveiller', 'À surveiller'],
    ['risque-eleve', 'Risque élevé'],
    ['critique', 'Critique'],
    ['hors-ligne', 'Hors ligne'],
  ])('shows an icon and the label for %s, never colour alone', (status, label) => {
    const fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent?.trim()).toBe(label);
    expect(element.querySelector('svg path')?.getAttribute('d')).toBeTruthy();
    expect(element.classList).toContain(`qb-status--${status}`);
  });
});
