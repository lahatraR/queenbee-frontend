import { Component } from '@angular/core';
import { Routes } from '@angular/router';

@Component({ template: '' })
class Blank {}

/** Routes the auth code navigates to, so tests can follow redirects. */
export const TEST_ROUTES: Routes = [
  { path: 'connexion', component: Blank },
  { path: '**', component: Blank },
];
