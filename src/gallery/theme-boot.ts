// Loaded in the gallery's <head>, before the page is drawn, so it never shows in the wrong theme or
// backdrop. (064 to 068 set the folder shape here too; 069 draws each folder in its own.)
import { startBackdrop } from './backdrop';
import { startTheme } from './theme';

startTheme();
startBackdrop();
