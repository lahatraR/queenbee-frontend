import { TestBed } from '@angular/core/testing';
import { CodeInput } from './code-input';

describe('CodeInput', () => {
  function setup() {
    const fixture = TestBed.createComponent(CodeInput);
    fixture.componentRef.setInput('label', 'Code');
    fixture.detectChanges();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
    const type = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    return { fixture, input, type };
  }

  it('keeps digits only and shows them in the boxes', () => {
    const { fixture, type } = setup();

    type('12a3');

    expect(fixture.componentInstance.value()).toBe('123');
    const boxes = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.qb-code__box')];
    expect(boxes.map((box) => box.textContent)).toEqual(['1', '2', '3', '', '', '']);
  });

  it('emits the code once six digits are pasted', () => {
    const { fixture, type } = setup();
    const codes: string[] = [];
    fixture.componentInstance.completed.subscribe((code) => codes.push(code));

    type('123 456 789');

    expect(codes).toEqual(['123456']);
  });

  it('is labelled for screen readers and offers one-time-code autofill', () => {
    const { input } = setup();

    expect(input.labels?.[0]?.textContent).toBe('Code');
    expect(input.autocomplete).toBe('one-time-code');
  });
});
