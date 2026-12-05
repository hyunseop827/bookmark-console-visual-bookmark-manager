// Loaded in the gallery's <head>, before the page is drawn, so it never shows in the wrong theme or backdrop.
import { startBackdrop } from './backdrop';
import { startTheme } from './theme';

startTheme();
startBackdrop();
